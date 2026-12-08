from fastapi import APIRouter
from app.config import get_settings

router = APIRouter(prefix="/api", tags=["Health"])


@router.get("/health")
def health_check():
    settings = get_settings()
    return {
        "status": "ok",
        "app": settings.app_name,
        "environment": settings.environment,
        "supabase_configured": settings.is_supabase_configured,
        "gemini_configured": settings.is_gemini_configured,
    }
