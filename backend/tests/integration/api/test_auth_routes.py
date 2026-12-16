import pytest
from app.models.user import User
from app.core.security import get_password_hash

EMAIL_AUTH_DISABLED_REASON = "Email/password routes are temporarily disabled (Google-only auth)"


@pytest.mark.skip(reason=EMAIL_AUTH_DISABLED_REASON)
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


@pytest.mark.skip(reason=EMAIL_AUTH_DISABLED_REASON)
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


@pytest.mark.skip(reason=EMAIL_AUTH_DISABLED_REASON)
def test_login_route_success(client, db_session):
    # Setup test user directly in DB
    user = User(
        id="auth-test-id",
        email="login@test.com",
        name="Login Test",
        hashed_password=get_password_hash("SecurePass123!"),
        is_verified=True,
        is_active=True
    )
    db_session.add(user)
    db_session.commit()

    payload = {
        "email": "login@test.com",
        "password": "SecurePass123!"
    }
    response = client.post("/auth/login", json=payload)
    
    assert response.status_code == 200
    data = response.json()
    assert data["status"] is True
    assert "access_token" in data
    assert data["user"]["email"] == "login@test.com"
    
    # Check if cookies are set
    assert "access_token" in response.cookies
    assert "refresh_token" in response.cookies


@pytest.mark.skip(reason=EMAIL_AUTH_DISABLED_REASON)
def test_login_route_invalid_password(client, db_session):
    user = User(
        id="auth-test-id-2",
        email="wrongpass@test.com",
        name="Wrong Pass Test",
        hashed_password=get_password_hash("SecurePass123!"),
        is_verified=True,
        is_active=True
    )
    db_session.add(user)
    db_session.commit()

    payload = {
        "email": "wrongpass@test.com",
        "password": "WrongPassword!"
    }
    response = client.post("/auth/login", json=payload)
    
    assert response.status_code == 401
    assert "Invalid credentials" in response.json()["detail"]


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
