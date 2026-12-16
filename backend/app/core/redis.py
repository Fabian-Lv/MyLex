import logging
import redis.asyncio as redis
from app.core.config import settings

logger = logging.getLogger(__name__)

REDIS_URL = settings.REDIS_URL or "redis://localhost:6379/0"

try:
    redis_client = redis.from_url(
        REDIS_URL,
        decode_responses=True,
        socket_connect_timeout=2,
        socket_timeout=2,
    )
except Exception as exc:
    logger.warning("Failed to initialize Redis client (%s); using in-memory fallback.", exc)
    redis_client = None
