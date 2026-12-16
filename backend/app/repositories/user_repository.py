import logging
import time
from sqlalchemy.orm import Session
from app.models.user import User, UserRefreshToken
from app.core import redis as redis_module
from datetime import datetime, timezone

logger = logging.getLogger(__name__)

# Process-wide in-memory fallback for revoked access tokens when Redis is unavailable.
# Maps "bl_<token>" -> monotonic expiration timestamp.
_MEMORY_BLACKLIST: dict[str, float] = {}


def _purge_expired_memory_tokens(now: float) -> None:
    expired = [key for key, expires_at in _MEMORY_BLACKLIST.items() if expires_at <= now]
    for key in expired:
        _MEMORY_BLACKLIST.pop(key, None)


class AuthRepository:
    """Redis-backed access token blacklist repository with in-memory TTL fallback."""

    async def save_access_token(self, token: str, ttl: int) -> None:
        if ttl <= 0:
            return
        key = f"bl_{token}"
        client = redis_module.redis_client
        if client is not None:
            try:
                await client.setex(key, ttl, "revoked")
                return
            except Exception as exc:
                logger.warning("Redis unavailable in save_access_token; using in-memory fallback: %s", exc)

        now = time.monotonic()
        _purge_expired_memory_tokens(now)
        _MEMORY_BLACKLIST[key] = now + ttl

    async def get_access_token(self, token: str) -> bool:
        key = f"bl_{token}"
        now = time.monotonic()
        expires_at = _MEMORY_BLACKLIST.get(key)
        if expires_at is not None:
            if expires_at > now:
                return True
            _MEMORY_BLACKLIST.pop(key, None)

        client = redis_module.redis_client
        if client is not None:
            try:
                return bool(await client.get(key))
            except Exception as exc:
                logger.warning("Redis unavailable in get_access_token; falling back to in-memory store: %s", exc)

        return False


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_user_by_id(self, user_id: str) -> User | None:
        return self.db.query(User).filter(User.id == user_id).first()

    def get_user_by_email(self, email: str) -> User | None:
        return self.db.query(User).filter(User.email == email).first()

    def create_user(self, id: str, email: str, name: str, age: int | None = None, hashed_password: str = None, is_verified: bool = False) -> User:
        db_user = User(id=id, email=email, name=name, age=age, hashed_password=hashed_password, is_verified=is_verified)
        self.db.add(db_user)
        self.db.commit()
        self.db.refresh(db_user)
        return db_user

    def save_refresh_token(self, user_id: str, jti: str, expires_at: datetime) -> UserRefreshToken:
        token_entry = UserRefreshToken(user_id=user_id, token_jti=jti, expires_at=expires_at)
        self.db.add(token_entry)
        self.db.commit()
        self.db.refresh(token_entry)
        return token_entry

    def get_refresh_token(self, jti: str, user_id: str) -> UserRefreshToken | None:
        return self.db.query(UserRefreshToken).filter(
            UserRefreshToken.token_jti == jti,
            UserRefreshToken.user_id == user_id
        ).first()

    def delete_refresh_token(self, jti: str, user_id: str) -> bool:
        token = self.get_refresh_token(jti, user_id)
        if token:
            self.db.delete(token)
            self.db.commit()
            return True
        return False

    def delete_expired_tokens(self) -> int:
        expired_tokens = self.db.query(UserRefreshToken).filter(UserRefreshToken.expires_at < datetime.now(timezone.utc))
        count = expired_tokens.count()
        expired_tokens.delete(synchronize_session=False)
        self.db.commit()
        return count

    def delete_all_refresh_tokens_for_user(self, user_id: str) -> None:
        self.db.query(UserRefreshToken).filter(UserRefreshToken.user_id == user_id).delete(synchronize_session=False)
        self.db.commit()
