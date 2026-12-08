import json
import re
from typing import List
from app.config import get_settings
from app.models.schemas import ExtractedRequirement, TenderAnalysisResult
from app.prompts.tender_analysis import (
    TENDER_ANALYSIS_SYSTEM_PROMPT,
    build_tender_analysis_prompt,
)
from app.services.pdf_extractor import ExtractedPage


def _format_pages_for_prompt(pages: List[ExtractedPage], max_chars: int = 80000) -> str:
    chunks: List[str] = []
    total = 0
    for p in pages:
        block = f"--- PAGE {p.page_number} ---\n{p.text}\n"
        if total + len(block) > max_chars:
            break
        chunks.append(block)
        total += len(block)
    return "\n".join(chunks)


def _heuristic_fallback_analysis(pages: List[ExtractedPage]) -> TenderAnalysisResult:
    """
    Deterministic fallback when GEMINI_API_KEY is not configured.
    Extracts verifiable patterns from the actual PDF text without inventing data.
    """
    full_text = "\n".join(p.text for p in pages)
    requirements: List[ExtractedRequirement] = []
    warnings = [
        "AI provider (GEMINI_API_KEY) is not configured; ran local pattern extraction. "
        "Configure GEMINI_API_KEY in backend/.env for full AI analysis."
    ]

    def find_first(pattern: str) -> str:
        m = re.search(pattern, full_text, re.IGNORECASE)
        return m.group(1).strip() if m else "not_found"

    emd = find_first(r"(?:EMD|Earnest Money Deposit)[:\s\-]*([₹Rs\.\s]*[\d,]+(?:\.\d+)?)")
    fee = find_first(r"(?:Tender Fee|Document Fee)[:\s\-]*([₹Rs\.\s]*[\d,]+(?:\.\d+)?)")
    deadline = find_first(
        r"(?:Submission Deadline|Bid Submission End Date|Last Date of Submission)[:\s\-]*([^\n]{5,50})"
    )
    turnover = find_first(
        r"(?:Minimum Annual Turnover|Average Annual Turnover|Turnover)[:\s\-]*([^\n]{5,60})"
    )

    for p in pages:
        lower = p.text.lower()
        if "gst" in lower:
            requirements.append(
                ExtractedRequirement(
                    category="Certificate",
                    title="Valid GST Registration Certificate",
                    supporting_text="GST registration referenced on this page.",
                    page_number=p.page_number,
                    mandatory_status="mandatory",
                    confidence="medium",
                    verification_status="requires_manual_verification",
                )
            )
        if "udyam" in lower or "msme" in lower:
            requirements.append(
                ExtractedRequirement(
                    category="Certificate",
                    title="Udyam / MSME Registration Certificate",
                    supporting_text="Udyam / MSME registration referenced on this page.",
                    page_number=p.page_number,
                    mandatory_status="optional",
                    confidence="medium",
                    verification_status="requires_manual_verification",
                )
            )
        if "iso" in lower:
            requirements.append(
                ExtractedRequirement(
                    category="Certificate",
                    title="ISO Certification Requirement",
                    supporting_text="ISO certification referenced on this page.",
                    page_number=p.page_number,
                    mandatory_status="unclear",
                    confidence="medium",
                    verification_status="requires_manual_verification",
                )
            )
        if "turnover" in lower:
            requirements.append(
                ExtractedRequirement(
                    category="Turnover",
                    title="Annual Turnover Requirement",
                    supporting_text=turnover if turnover != "not_found" else "Turnover clause found.",
                    page_number=p.page_number,
                    mandatory_status="mandatory",
                    confidence="medium",
                    verification_status="requires_manual_verification",
                )
            )
        if "experience" in lower or "work order" in lower:
            requirements.append(
                ExtractedRequirement(
                    category="Experience",
                    title="Previous Work Experience / Past Performance",
                    supporting_text="Experience or work order requirement referenced.",
                    page_number=p.page_number,
                    mandatory_status="mandatory",
                    confidence="medium",
                    verification_status="requires_manual_verification",
                )
            )

    return TenderAnalysisResult(
        emd_amount=emd,
        tender_fee=fee,
        submission_deadline=deadline,
        minimum_turnover=turnover,
        warnings=warnings,
        requirements=requirements,
    )


def analyse_tender_pages(pages: List[ExtractedPage]) -> TenderAnalysisResult:
    settings = get_settings()
    if not settings.is_gemini_configured:
        return _heuristic_fallback_analysis(pages)

    from google import genai
    from google.genai import types

    client = genai.Client(api_key=settings.gemini_api_key)
    prompt = build_tender_analysis_prompt(_format_pages_for_prompt(pages))

    response = client.models.generate_content(
        model=settings.gemini_model,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=TENDER_ANALYSIS_SYSTEM_PROMPT,
            response_mime_type="application/json",
            response_schema=TenderAnalysisResult,
            temperature=0.1,
        ),
    )

    raw_text = response.text or "{}"
    try:
        return TenderAnalysisResult.model_validate_json(raw_text)
    except Exception:
        data = json.loads(raw_text)
        return TenderAnalysisResult.model_validate(data)
