import logging
from fastapi import Depends, HTTPException, Request, status
from jose import JOSEError, jwt
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models.user import User
from app.repositories.user_repository import AuthRepository, UserRepository

logger = logging.getLogger(__name__)
auth_repo = AuthRepository()


async def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    # First try from Authorization header
    token = request.headers.get("Authorization")
    if token and token.startswith("Bearer "):
        token = token.split(" ")[1]

    # If not in header, try cookie
    if not token:
        token = request.cookies.get("access_token")

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        is_blacklisted = await auth_repo.get_access_token(token)
    except Exception as exc:
        logger.warning("Redis blacklist check unavailable: %s", exc)
        is_blacklisted = False

    if is_blacklisted:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has been revoked"
        )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token type")
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication credentials")
    except JOSEError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    user_repo = UserRepository(db)
    user = user_repo.get_user_by_id(user_id)

    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user")

    return user


def require_limit(limit_key: str, amount: int = 1):
    """
    Dependency to check if the user has enough limit quota for the action.
    It DOES NOT increment the quota. You must increment it in the route after success.
    """
    def _require_limit(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
        from app.services.core.usage_service import check_limit_only
        check_limit_only(db, user, limit_key, amount)
        return True
    return _require_limit
