from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from app.config import get_settings


class InMemoryStore:
    """Development fallback store isolated by user_id."""

    def __init__(self) -> None:
        self.profiles: Dict[str, Dict[str, Any]] = {}
        self.documents: Dict[str, List[Dict[str, Any]]] = {}
        self.tenders: Dict[str, Dict[str, Any]] = {}
        self.checklists: Dict[str, List[Dict[str, Any]]] = {}


_dev_store = InMemoryStore()


def get_dev_store() -> InMemoryStore:
    return _dev_store


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def get_supabase_admin():
    settings = get_settings()
    if not settings.is_supabase_configured:
        return None
    from supabase import create_client

    return create_client(settings.supabase_url, settings.supabase_service_role_key)
