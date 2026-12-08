import hashlib
import uuid
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Response, UploadFile
from app.auth import CurrentUser, get_current_user
from app.config import Settings, get_settings
from app.database import get_dev_store, utc_now_iso
from app.models.schemas import ChecklistUpdateRequest
from app.services.ai_analyzer import analyse_tender_pages
from app.services.eligibility_engine import compare_requirements_with_company
from app.services.pdf_extractor import extract_pdf_pages
from app.services.report_generator import generate_excel_report, generate_pdf_report

router = APIRouter(prefix="/api/tenders", tags=["Tenders"])


def _get_user_tender_or_404(tender_id: str, user_id: str) -> dict:
    store = get_dev_store()
    tender = store.tenders.get(tender_id)
    if not tender or tender.get("user_id") != user_id:
        raise HTTPException(status_code=404, detail="Tender not found.")
    return tender


@router.post("/upload")
async def upload_tender(
    file: UploadFile = File(...),
    title: str = Form(""),
    reference_number: str = Form(""),
    category: str = Form("General"),
    notes: str = Form(""),
    user: CurrentUser = Depends(get_current_user),
    settings: Settings = Depends(get_settings),
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    pdf_bytes = await file.read()
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    if len(pdf_bytes) > max_bytes:
        raise HTTPException(
            status_code=400,
            detail=f"File exceeds maximum size of {settings.max_upload_size_mb} MB.",
        )

    file_hash = hashlib.sha256(pdf_bytes).hexdigest()
    store = get_dev_store()
    for existing in store.tenders.values():
        if existing.get("user_id") == user.id and existing.get("file_hash") == file_hash:
            return {
                "tender_id": existing["id"],
                "status": "duplicate_detected",
                "message": "This exact tender PDF was already uploaded.",
            }

    try:
        pages, extraction_warnings = extract_pdf_pages(
            pdf_bytes, max_pages=settings.max_pdf_pages
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    tender_id = str(uuid.uuid4())
    store.tenders[tender_id] = {
        "id": tender_id,
        "user_id": user.id,
        "file_hash": file_hash,
        "title": title.strip() or file.filename,
        "reference_number": reference_number.strip() or "not_found",
        "category": category,
        "notes": notes,
        "pages": pages,
        "extraction_warnings": extraction_warnings,
        "issuing_authority": "not_found",
        "submission_deadline": "not_found",
        "emd_amount": "not_found",
        "tender_fee": "not_found",
        "minimum_turnover": "not_found",
        "previous_experience": "not_found",
        "overall_status": "Requires manual verification",
        "warnings": extraction_warnings,
        "risks": [],
        "requirements": [],
        "created_at": utc_now_iso(),
    }

    return {"tender_id": tender_id, "pages_extracted": len(pages), "status": "uploaded"}


@router.post("/{tender_id}/analyse")
def analyse_tender(
    tender_id: str,
    user: CurrentUser = Depends(get_current_user),
):
    tender = _get_user_tender_or_404(tender_id, user.id)
    pages = tender.get("pages", [])
    if not pages:
        raise HTTPException(status_code=400, detail="No extracted pages found for this tender.")

    analysis = analyse_tender_pages(pages)
    store = get_dev_store()
    company_profile = store.profiles.get(user.id)
    company_docs = store.documents.get(user.id, [])

    evaluated_reqs, overall_status, checklist = compare_requirements_with_company(
        analysis.requirements, company_profile, company_docs
    )

    if analysis.tender_title != "not_found" and tender["title"] == tender.get("file_name"):
        tender["title"] = analysis.tender_title
    if analysis.tender_reference_number != "not_found" and tender["reference_number"] == "not_found":
        tender["reference_number"] = analysis.tender_reference_number

    tender["issuing_authority"] = analysis.issuing_authority
    tender["submission_deadline"] = analysis.submission_deadline
    tender["emd_amount"] = analysis.emd_amount
    tender["tender_fee"] = analysis.tender_fee
    tender["minimum_turnover"] = analysis.minimum_turnover
    tender["previous_experience"] = analysis.previous_experience
    tender["overall_status"] = overall_status
    tender["warnings"] = list(dict.fromkeys(tender.get("extraction_warnings", []) + analysis.warnings))
    tender["risks"] = analysis.risks
    tender["requirements"] = [r.model_dump() for r in evaluated_reqs]

    store.checklists[tender_id] = [c.model_dump() for c in checklist]
    return {"status": "analysed", "overall_status": overall_status}


@router.get("")
def list_tenders(user: CurrentUser = Depends(get_current_user)):
    store = get_dev_store()
    items = [
        {
            "id": t["id"],
            "title": t["title"],
            "reference_number": t["reference_number"],
            "issuing_authority": t["issuing_authority"],
            "submission_deadline": t["submission_deadline"],
            "overall_status": t["overall_status"],
            "created_at": t["created_at"],
        }
        for t in store.tenders.values()
        if t.get("user_id") == user.id
    ]
    items.sort(key=lambda x: x["created_at"], reverse=True)
    return {"tenders": items}


@router.get("/{tender_id}")
def get_tender_detail(tender_id: str, user: CurrentUser = Depends(get_current_user)):
    tender = _get_user_tender_or_404(tender_id, user.id)
    return {k: v for k, v in tender.items() if k != "pages"}


@router.get("/{tender_id}/requirements")
def get_tender_requirements(tender_id: str, user: CurrentUser = Depends(get_current_user)):
    tender = _get_user_tender_or_404(tender_id, user.id)
    return {"requirements": tender.get("requirements", [])}


@router.get("/{tender_id}/eligibility")
def get_tender_eligibility(tender_id: str, user: CurrentUser = Depends(get_current_user)):
    tender = _get_user_tender_or_404(tender_id, user.id)
    return {
        "overall_status": tender.get("overall_status"),
        "requirements": tender.get("requirements", []),
    }


@router.get("/{tender_id}/checklist")
def get_tender_checklist(tender_id: str, user: CurrentUser = Depends(get_current_user)):
    _get_user_tender_or_404(tender_id, user.id)
    store = get_dev_store()
    return {"items": store.checklists.get(tender_id, [])}


@router.post("/{tender_id}/checklist")
def update_tender_checklist(
    tender_id: str,
    payload: ChecklistUpdateRequest,
    user: CurrentUser = Depends(get_current_user),
):
    _get_user_tender_or_404(tender_id, user.id)
    store = get_dev_store()
    store.checklists[tender_id] = [item.model_dump() for item in payload.items]
    return {"status": "saved"}


@router.get("/{tender_id}/report")
def download_tender_report(
    tender_id: str,
    format: str = Query("pdf", pattern="^(pdf|excel)$"),
    user: CurrentUser = Depends(get_current_user),
):
    tender = _get_user_tender_or_404(tender_id, user.id)
    if format == "excel":
        data = generate_excel_report(tender)
        return Response(
            content=data,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f'attachment; filename="tender-{tender_id}.xlsx"'},
        )
    data = generate_pdf_report(tender)
    return Response(
        content=data,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="tender-{tender_id}.pdf"'},
    )
