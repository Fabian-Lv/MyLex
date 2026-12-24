import os
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from slowapi.middleware import SlowAPIMiddleware
from fastapi.staticfiles import StaticFiles
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.core.config import settings
from app.api.routes import auth_routes, vocabulary_routes, ai_routes, progress_routes, images_routes, profile_routes, chat_routes, stripe_routes, grammar_routes, game_routes
from app.core.limiter import limiter
from fastapi import Request
from fastapi.responses import JSONResponse
from app.core.exceptions import (
    ResourceNotFoundError, PermissionDeniedError, ValidationError, AuthenticationError, ExternalServiceError
)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
)

if settings.ENVIRONMENT != "production":
    EXAM_AUDIO_DIR = os.path.join(os.path.dirname(__file__), "data", "exam_audio")
    os.makedirs(EXAM_AUDIO_DIR, exist_ok=True)
    app.mount("/static/exam_audio", StaticFiles(directory=EXAM_AUDIO_DIR), name="exam_audio")

    THEORY_AUDIO_DIR = os.path.join(os.path.dirname(__file__), "data", "theory_audio")
    os.makedirs(THEORY_AUDIO_DIR, exist_ok=True)
    app.mount("/static/theory_audio", StaticFiles(directory=THEORY_AUDIO_DIR), name="theory_audio")

    WORD_IMAGES_DIR = os.path.join(os.path.dirname(__file__), "data", "word_images")
    os.makedirs(WORD_IMAGES_DIR, exist_ok=True)
    app.mount("/static/word_images", StaticFiles(directory=WORD_IMAGES_DIR), name="word_images")

raw_origins = getattr(settings, "CORS_ORIGIN", "") or ""
allowed_origins = [
    origin.strip().rstrip("/")
    for origin in raw_origins.split(",")
    if origin.strip()
]

frontend_url = getattr(settings, "FRONTEND_BASE_URL", None)
if frontend_url:
    allowed_origins.append(frontend_url.strip().rstrip("/"))

if settings.EXTENSION_ORIGIN:
    allowed_origins.append(settings.EXTENSION_ORIGIN.strip().rstrip("/"))

allowed_origins = list(dict.fromkeys(allowed_origins))


if settings.EXTENSION_ORIGIN:
    allowed_origins.append(settings.EXTENSION_ORIGIN)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.state.limiter=limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Content-Security-Policy"] = "frame-ancestors 'none'"
    return response


@app.get("/")
@limiter.limit("10/minute")
def root(request: Request):
    return {"message": f"Welcome to {settings.PROJECT_NAME}"}

@app.get("/health")
@limiter.exempt
def health_check(request:Request,response:Response):
    return {"status":"ok"}

@app.exception_handler(ResourceNotFoundError)
async def resource_not_found_handler(request: Request, exc: ResourceNotFoundError):
    return JSONResponse(status_code=404, content={"detail": exc.detail})

@app.exception_handler(PermissionDeniedError)
async def permission_denied_handler(request: Request, exc: PermissionDeniedError):
    return JSONResponse(status_code=403, content={"detail": exc.detail})

@app.exception_handler(ValidationError)
async def validation_error_handler(request: Request, exc: ValidationError):
    return JSONResponse(status_code=400, content={"detail": exc.detail})

@app.exception_handler(AuthenticationError)
async def auth_error_handler(request: Request, exc: AuthenticationError):
    return JSONResponse(status_code=401, content={"detail": exc.detail})

@app.exception_handler(ExternalServiceError)
async def external_service_error_handler(request: Request, exc: ExternalServiceError):
    return JSONResponse(status_code=503, content={"detail": exc.detail})

# Include routers
app.include_router(auth_routes.router, prefix="/auth", tags=["Auth"])
app.include_router(vocabulary_routes.router, prefix="/api/vocabulary", tags=["Vocabulary"])
app.include_router(ai_routes.router, prefix="/api/ai", tags=["AI Tools"])
app.include_router(progress_routes.router, prefix="/api", tags=["Game Progress"])
app.include_router(game_routes.router, prefix="/api", tags=["Game State"])
app.include_router(images_routes.router, prefix="/api", tags=["Images"])
app.include_router(profile_routes.router, prefix="/api", tags=["Profile & Friends"])
app.include_router(chat_routes.router, prefix="/api/chat", tags=["Chat & Gamification"])
app.include_router(stripe_routes.router, prefix="/api/stripe", tags=["Stripe Integration"])
app.include_router(grammar_routes.router, prefix="/api/grammar", tags=["Grammar Practice"])
from app.api.routes import writing_routes, word_stats_routes, roadmap_routes, admin_content_routes, exam_routes
app.include_router(writing_routes.router, prefix="/api/writing", tags=["Writing"])
app.include_router(word_stats_routes.router, prefix="/api/word-stats", tags=["Adaptive Spaced Repetition & Word Stats"])
app.include_router(roadmap_routes.router, prefix="/api/roadmap", tags=["Grammar Roadmap"])
app.include_router(admin_content_routes.router, prefix="/api/admin/content", tags=["Content Ingestion & Administration"])
app.include_router(exam_routes.router, prefix="/api/exam", tags=["FCE Exam Preparation"])