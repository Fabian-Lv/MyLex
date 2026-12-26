from unittest.mock import AsyncMock, patch
from app.core.dependencies import get_current_user
from app.main import app
from app.models.user import User


def test_search_images_requires_authentication(client):
    prev_override = app.dependency_overrides.pop(get_current_user, None)
    try:
        response = client.get("/api/images/search", params={"q": "apple"})
        assert response.status_code == 401
    finally:
        if prev_override is not None:
            app.dependency_overrides[get_current_user] = prev_override


def test_search_images_success(client):
    mock_user = User(id="user-1", name="tester", email="tester@example.com", is_active=True)
    prev_override = app.dependency_overrides.get(get_current_user)
    app.dependency_overrides[get_current_user] = lambda: mock_user

    mock_result = {
        "items": [
            {
                "pixabay_id": 123,
                "page_url": "https://pixabay.com/photos/apple-123/",
                "link": "https://pixabay.com/get/apple_640.jpg",
                "thumbnail": "https://cdn.pixabay.com/photo/apple_150.jpg",
                "title": "apple, fruit",
            }
        ],
        "total": 1,
    }

    try:
        with patch(
            "app.api.routes.images_routes.PixabayService.search_images",
            new=AsyncMock(return_value=mock_result),
        ) as mock_search:
            response = client.get("/api/images/search", params={"q": "apple", "page": 2, "per_page": 10})

        assert response.status_code == 200
        assert response.json() == mock_result
        mock_search.assert_awaited_once_with("apple", page=2, per_page=10)
    finally:
        if prev_override is not None:
            app.dependency_overrides[get_current_user] = prev_override
        else:
            app.dependency_overrides.pop(get_current_user, None)
