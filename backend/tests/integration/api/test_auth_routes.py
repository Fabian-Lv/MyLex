import base64
import json
import pytest
from app.models.user import User
from app.core.security import get_password_hash

EMAIL_REGISTER_DISABLED_REASON = "Email registration routes are temporarily disabled (Google-only + allowlisted login)"


@pytest.mark.skip(reason=EMAIL_REGISTER_DISABLED_REASON)
def test_register_route(client):
    payload = {
        "email": "integration@test.com",
        "name": "Int Test",
        "password": "Password123!",
        "age": 25
    }
    response = client.post("/auth/register", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] is True
    assert "registered successfully" in data["detail"]


@pytest.mark.skip(reason=EMAIL_REGISTER_DISABLED_REASON)
def test_register_route_duplicate(client):
    payload = {
        "email": "duplicate@test.com",
        "name": "Int Test",
        "password": "Password123!"
    }
    client.post("/auth/register", json=payload)
    
    # Second attempt
    response = client.post("/auth/register", json=payload)
    assert response.status_code == 400
    assert "Email already registered" in response.json()["detail"]


def test_login_route_success_with_allowlist_json(client, db_session, monkeypatch):
    allowlist = json.dumps([
        {"email": "login@test.com", "password_hash": get_password_hash("SecurePass123!")}
    ])
    monkeypatch.setattr("app.services.core.auth_service.settings.EMAIL_LOGIN_ALLOWLIST", allowlist)

    payload = {
        "email": "LOGIN@test.com",
        "password": "SecurePass123!"
    }
    response = client.post("/auth/login", json=payload)

    assert response.status_code == 200
    data = response.json()
    assert data["status"] is True
    assert "access_token" in data
    assert data["user"]["email"] == "login@test.com"
    assert "access_token" in response.cookies
    assert "refresh_token" in response.cookies


def test_login_route_success_with_allowlist_base64(client, db_session, monkeypatch):
    raw = json.dumps([
        {"email": "b64@test.com", "password_hash": get_password_hash("Base64Pass123!")}
    ]).encode("utf-8")
    monkeypatch.setattr(
        "app.services.core.auth_service.settings.EMAIL_LOGIN_ALLOWLIST",
        base64.b64encode(raw).decode("utf-8"),
    )

    response = client.post("/auth/login", json={"email": "b64@test.com", "password": "Base64Pass123!"})
    assert response.status_code == 200
    assert response.json()["user"]["email"] == "b64@test.com"


def test_login_route_unavailable_for_non_allowlisted_or_wrong_password(client, monkeypatch):
    allowlist = json.dumps([
        {"email": "allowed@test.com", "password_hash": get_password_hash("SecurePass123!")}
    ])
    monkeypatch.setattr("app.services.core.auth_service.settings.EMAIL_LOGIN_ALLOWLIST", allowlist)

    # Non-allowlisted email -> 503
    resp_other = client.post("/auth/login", json={"email": "other@test.com", "password": "SecurePass123!"})
    assert resp_other.status_code == 503
    assert "unavailable" in resp_other.json()["detail"].lower()

    # Allowlisted email with wrong password -> 503 (prevents email enumeration)
    resp_wrong_pw = client.post("/auth/login", json={"email": "allowed@test.com", "password": "WrongPassword!"})
    assert resp_wrong_pw.status_code == 503
    assert "unavailable" in resp_wrong_pw.json()["detail"].lower()


def test_login_route_unavailable_when_allowlist_empty(client, monkeypatch):
    monkeypatch.setattr("app.services.core.auth_service.settings.EMAIL_LOGIN_ALLOWLIST", None)
    response = client.post("/auth/login", json={"email": "any@test.com", "password": "Password123!"})
    assert response.status_code == 503
    assert "unavailable" in response.json()["detail"].lower()


def test_refresh_missing_cookie(client):
    response = client.post("/auth/refresh")
    assert response.status_code == 401
    assert response.json()["detail"] == "Refresh token missing"


def test_sync_unauthenticated(client):
    from app.core.dependencies import get_current_user
    from app.main import app

    prev_override = app.dependency_overrides.pop(get_current_user, None)
    try:
        response = client.get("/auth/sync")
        assert response.status_code == 401
    finally:
        if prev_override is not None:
            app.dependency_overrides[get_current_user] = prev_override


def test_sync_authenticated(client, db_session):
    from unittest.mock import AsyncMock, patch
    from app.core.dependencies import get_current_user
    from app.core.security import create_access_token
    from app.main import app

    user = User(
        id="sync-user-1",
        email="sync@test.com",
        name="Sync User",
        is_verified=True,
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()

    token = create_access_token("sync-user-1")
    prev_override = app.dependency_overrides.pop(get_current_user, None)
    try:
        with patch("app.core.dependencies.auth_repo.get_access_token", new=AsyncMock(return_value=False)):
            response = client.get("/auth/sync", headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 200
        assert response.json()["status"] is True
    finally:
        if prev_override is not None:
            app.dependency_overrides[get_current_user] = prev_override


def test_logout_route(client):
    response = client.post("/auth/logout")
    assert response.status_code == 200
    assert response.json()["detail"] == "Logged out successfully"
