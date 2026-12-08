import uuid
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from app.auth import CurrentUser, get_current_user
from app.database import get_dev_store, utc_now_iso
from app.models.schemas import CompanyProfileInput

router = APIRouter(prefix="/api/company", tags=["Company"])


@router.get("/profile")
def get_company_profile(user: CurrentUser = Depends(get_current_user)):
    store = get_dev_store()
    return {"profile": store.profiles.get(user.id)}


@router.post("/profile")
def upsert_company_profile(
    payload: CompanyProfileInput,
    user: CurrentUser = Depends(get_current_user),
):
    store = get_dev_store()
    data = payload.model_dump()
    data["user_id"] = user.id
    data["updated_at"] = utc_now_iso()
    store.profiles[user.id] = data
    return {"status": "saved", "profile": data}


@router.get("/documents")
def list_company_documents(user: CurrentUser = Depends(get_current_user)):
    store = get_dev_store()
    return {"documents": store.documents.get(user.id, [])}


@router.post("/documents")
async def upload_company_document(
    file: UploadFile = File(...),
    name: str = Form(""),
    doc_type: str = Form("Other"),
    expiry_date: str = Form(""),
    user: CurrentUser = Depends(get_current_user),
):
    content = await file.read()
    if len(content) > 15 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Document exceeds 15 MB limit.")

    doc_id = str(uuid.uuid4())
    record = {
        "id": doc_id,
        "user_id": user.id,
        "name": name.strip() or file.filename or "Document",
        "doc_type": doc_type,
        "expiry_date": expiry_date or None,
        "uploaded_at": utc_now_iso(),
        "size_bytes": len(content),
    }
    store = get_dev_store()
    store.documents.setdefault(user.id, []).append(record)
    return {"status": "uploaded", "document": record}


@router.delete("/documents/{doc_id}")
def delete_company_document(
    doc_id: str,
    user: CurrentUser = Depends(get_current_user),
):
    store = get_dev_store()
    docs = store.documents.get(user.id, [])
    new_docs = [d for d in docs if d["id"] != doc_id]
    if len(new_docs) == len(docs):
        raise HTTPException(status_code=404, detail="Document not found.")
    store.documents[user.id] = new_docs
    return {"status": "deleted"}
