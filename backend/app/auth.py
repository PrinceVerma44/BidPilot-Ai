from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel
from app.config import Settings, get_settings

security = HTTPBearer(auto_error=False)

DEMO_USER_ID = "00000000-0000-0000-0000-000000000001"


class CurrentUser(BaseModel):
    id: str
    email: str
    is_demo: bool = False


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    settings: Settings = Depends(get_settings),
) -> CurrentUser:
    # Development demo fallback ONLY when Supabase is not configured and env is development
    if not settings.is_supabase_configured:
        if settings.environment.lower() == "production":
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Authentication service is not configured.",
            )
        if credentials and credentials.credentials == "demo-token":
            return CurrentUser(id=DEMO_USER_ID, email="demo@bidpilot.in", is_demo=True)
        # Allow unauthenticated demo access in local dev if no token provided
        return CurrentUser(id=DEMO_USER_ID, email="demo@bidpilot.in", is_demo=True)

    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token.",
        )

    try:
        from supabase import create_client

        client = create_client(settings.supabase_url, settings.supabase_anon_key)
        user_resp = client.auth.get_user(credentials.credentials)
        if not user_resp or not user_resp.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token.",
            )
        return CurrentUser(
            id=user_resp.user.id,
            email=user_resp.user.email or "",
            is_demo=False,
        )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication verification failed.",
        )
