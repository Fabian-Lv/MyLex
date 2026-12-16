import logging
import time
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi import HTTPException
from jose import jwt
from starlette.requests import Request

from app.core.api_key_manager import APIKeyManager, COOLDOWN_SECONDS
from app.core.config import settings
from app.core.config_limits import FAIR_USE_LIMITS, get_user_limit
from app.core.dependencies import get_current_user
from app.repositories import user_repository as user_repo_module
from app.repositories.user_repository import AuthRepository
from app.core.security import (
    create_access_token,
    create_refresh_token,
    get_password_hash,
    verify_password,
)


def _make_request(headers=None, cookies=None):
    raw_headers = []
    for k, v in (headers or {}).items():
        raw_headers.append((k.lower().encode(), v.encode()))
    if cookies:
        cookie_str = "; ".join(f"{k}={v}" for k, v in cookies.items())
        raw_headers.append((b"cookie", cookie_str.encode()))
    return Request({"type": "http", "headers": raw_headers})


# --- config_limits ---

def test_get_user_limit_tiers():
    assert get_user_limit("free", "max_lists") == 15
    assert get_user_limit("pro", "max_lists") == 50
    assert get_user_limit("premium", "max_lists") == -1
    assert get_user_limit("unknown_tier", "max_lists") == 15


def test_get_user_limit_premium_fair_use():
    assert get_user_limit("premium", "daily_chat_messages") == FAIR_USE_LIMITS["daily_chat_messages"]


# --- security ---

def test_password_hashing():
    hashed = get_password_hash("MySecret123!")
    assert hashed != "MySecret123!"
    assert verify_password("MySecret123!", hashed) is True
    assert verify_password("WrongPass!", hashed) is False


def test_create_access_and_refresh_tokens():
    token = create_access_token("user-42", extra_data={"role": "admin"})
    payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    assert payload["sub"] == "user-42"
    assert payload["type"] == "access"
    assert payload["role"] == "admin"

    refresh, jti, expires_at = create_refresh_token("user-42")
    r_payload = jwt.decode(refresh, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    assert r_payload["sub"] == "user-42"
    assert r_payload["type"] == "refresh"
    assert r_payload["jti"] == jti
    assert expires_at is not None


# --- api_key_manager ---

def test_api_key_manager_rotation_and_masking(tmp_path, caplog):
    status_file = tmp_path / "status.json"
    mgr = APIKeyManager.__new__(APIKeyManager)
    mgr.provider = "openai"
    mgr.keys = ["sk-secret-key-1111", "sk-secret-key-2222"]
    mgr.status_file_path = str(status_file)

    assert mgr.get_active_key() == "sk-secret-key-1111"

    with caplog.at_level(logging.WARNING):
        mgr.mark_key_failed("sk-secret-key-1111")

    assert "sk-secret-key-1111" not in caplog.text
    assert "...1111" in caplog.text
    assert mgr.get_active_key() == "sk-secret-key-2222"

    mgr.mark_key_failed("sk-secret-key-2222")
    with pytest.raises(RuntimeError):
        mgr.get_active_key()

    # Simulate cooldown elapsed for key 1
    mgr._save_status({"sk-secret-key-1111": time.time() - COOLDOWN_SECONDS - 10, "sk-secret-key-2222": time.time()})
    assert mgr.get_active_key() == "sk-secret-key-1111"


# --- dependencies.get_current_user ---

@pytest.mark.asyncio
async def test_get_current_user_missing_token():
    req = _make_request()
    with pytest.raises(HTTPException) as exc:
        await get_current_user(req, db=MagicMock())
    assert exc.value.status_code == 401


@pytest.mark.asyncio
async def test_get_current_user_blacklisted_token():
    token = create_access_token("user-1")
    req = _make_request(headers={"Authorization": f"Bearer {token}"})
    with patch("app.core.dependencies.auth_repo.get_access_token", new=AsyncMock(return_value=True)):
        with pytest.raises(HTTPException) as exc:
            await get_current_user(req, db=MagicMock())
        assert exc.value.status_code == 401
        assert "revoked" in exc.value.detail


@pytest.mark.asyncio
async def test_get_current_user_redis_unavailable_falls_back():
    token = create_access_token("user-1")
    req = _make_request(cookies={"access_token": token})
    mock_user = SimpleNamespace(id="user-1", is_active=True)
    mock_repo = MagicMock()
    mock_repo.get_user_by_id.return_value = mock_user

    with (
        patch("app.core.dependencies.auth_repo.get_access_token", new=AsyncMock(side_effect=ConnectionError("redis down"))),
        patch("app.core.dependencies.UserRepository", return_value=mock_repo),
    ):
        user = await get_current_user(req, db=MagicMock())
        assert user.id == "user-1"


@pytest.mark.asyncio
async def test_get_current_user_inactive_user():
    token = create_access_token("user-2")
    req = _make_request(headers={"Authorization": f"Bearer {token}"})
    mock_user = SimpleNamespace(id="user-2", is_active=False)
    mock_repo = MagicMock()
    mock_repo.get_user_by_id.return_value = mock_user

    with (
        patch("app.core.dependencies.auth_repo.get_access_token", new=AsyncMock(return_value=False)),
        patch("app.core.dependencies.UserRepository", return_value=mock_repo),
    ):
        with pytest.raises(HTTPException) as exc:
            await get_current_user(req, db=MagicMock())
        assert exc.value.status_code == 400


@pytest.mark.asyncio
async def test_auth_repository_redis_error_uses_memory_fallback():
    user_repo_module._MEMORY_BLACKLIST.clear()
    failing_redis = SimpleNamespace(
        setex=AsyncMock(side_effect=ConnectionError("redis down")),
        get=AsyncMock(side_effect=ConnectionError("redis down")),
    )
    repo = AuthRepository()

    with patch.object(user_repo_module.redis_module, "redis_client", failing_redis):
        await repo.save_access_token("tok-1", ttl=60)
        assert await repo.get_access_token("tok-1") is True
        assert await repo.get_access_token("tok-other") is False

    user_repo_module._MEMORY_BLACKLIST.clear()


@pytest.mark.asyncio
async def test_auth_repository_none_client_and_ttl_expiration():
    user_repo_module._MEMORY_BLACKLIST.clear()
    repo = AuthRepository()
    fake_now = [1000.0]

    with (
        patch.object(user_repo_module.redis_module, "redis_client", None),
        patch.object(user_repo_module.time, "monotonic", side_effect=lambda: fake_now[0]),
    ):
        await repo.save_access_token("tok-exp", ttl=10)
        assert await repo.get_access_token("tok-exp") is True

        fake_now[0] = 1011.0
        assert await repo.get_access_token("tok-exp") is False

    user_repo_module._MEMORY_BLACKLIST.clear()


@pytest.mark.asyncio
async def test_auth_repository_uses_redis_when_available():
    user_repo_module._MEMORY_BLACKLIST.clear()
    healthy_redis = SimpleNamespace(
        setex=AsyncMock(return_value=True),
        get=AsyncMock(return_value="revoked"),
    )
    repo = AuthRepository()

    with patch.object(user_repo_module.redis_module, "redis_client", healthy_redis):
        await repo.save_access_token("tok-ok", ttl=30)
        assert await repo.get_access_token("tok-ok") is True

    healthy_redis.setex.assert_awaited_once_with("bl_tok-ok", 30, "revoked")
    healthy_redis.get.assert_awaited_once_with("bl_tok-ok")
    assert user_repo_module._MEMORY_BLACKLIST == {}
