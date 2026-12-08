import fitz
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.models.schemas import ExtractedRequirement, TenderAnalysisResult
from app.services.eligibility_engine import compare_requirements_with_company
from app.services.pdf_extractor import extract_pdf_pages
from app.services.report_generator import generate_excel_report, generate_pdf_report


def _make_pdf(pages_text: list[str]) -> bytes:
    doc = fitz.open()
    for text in pages_text:
        page = doc.new_page()
        page.insert_text((72, 72), text)
    return doc.tobytes()


def test_pdf_extraction_and_page_references():
    pdf_bytes = _make_pdf([
        "Tender Title: Supply of 11kV Transformers\nEMD: Rs. 2,50,000",
        "Minimum Annual Turnover: Rs. 1 Crore\nValid GST Registration required.",
    ])
    pages, warnings = extract_pdf_pages(pdf_bytes)
    assert len(pages) == 2
    assert pages[0].page_number == 1
    assert "2,50,000" in pages[0].text
    assert pages[1].page_number == 2
    assert "Turnover" in pages[1].text
    assert warnings == []


def test_invalid_pdf_rejected():
    with pytest.raises(ValueError, match="Invalid PDF"):
        extract_pdf_pages(b"not a pdf file")


def test_ai_json_validation_and_missing_fields():
    raw_json = """
    {
        "tender_title": "Road Repair Works",
        "submission_deadline": "not_found",
        "emd_amount": "not_found",
        "requirements": [
            {
                "category": "Certificate",
                "title": "Valid GST Registration",
                "supporting_text": "Bidder must submit GST certificate",
                "page_number": 3,
                "mandatory_status": "mandatory",
                "confidence": "high",
                "verification_status": "verified"
            }
        ]
    }
    """
    parsed = TenderAnalysisResult.model_validate_json(raw_json)
    assert parsed.tender_title == "Road Repair Works"
    assert parsed.submission_deadline == "not_found"
    assert parsed.emd_amount == "not_found"
    assert parsed.requirements[0].page_number == 3


def test_eligibility_comparison_logic():
    reqs = [
        ExtractedRequirement(
            category="Certificate",
            title="Valid GST Registration",
            supporting_text="GST required",
            page_number=1,
            mandatory_status="mandatory",
        ),
        ExtractedRequirement(
            category="Turnover",
            title="Annual Turnover",
            supporting_text="Minimum Annual Turnover: 2 Crore",
            page_number=2,
            mandatory_status="mandatory",
        ),
    ]
    company = {"gst_registered": True, "annual_turnover_lakhs": 150.0}
    docs = [{"doc_type": "GST"}]

    evaluated, overall, checklist = compare_requirements_with_company(reqs, company, docs)
    assert evaluated[0].eligibility_status == "Potentially meets"
    assert evaluated[1].eligibility_status == "Potentially does not meet"
    assert overall == "Potentially does not meet"
    assert len(checklist) == 2


def test_report_generation_pdf_and_excel():
    tender = {
        "title": "Sample Tender",
        "reference_number": "REF-001",
        "issuing_authority": "MSEDCL",
        "submission_deadline": "not_found",
        "emd_amount": "Rs. 50,000",
        "tender_fee": "Rs. 1,000",
        "minimum_turnover": "Rs. 1 Crore",
        "overall_status": "Requires manual verification",
        "requirements": [
            {
                "category": "Certificate",
                "title": "GST Certificate",
                "mandatory_status": "mandatory",
                "page_number": 2,
                "eligibility_status": "Potentially meets",
                "reason": "Found in vault",
            }
        ],
    }
    pdf_bytes = generate_pdf_report(tender)
    assert pdf_bytes.startswith(b"%PDF")

    xlsx_bytes = generate_excel_report(tender)
    assert xlsx_bytes.startswith(b"PK")


def test_end_to_end_api_flow():
    client = TestClient(app)

    # 1. Health check
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    # 2. Save company profile
    res = client.post(
        "/api/company/profile",
        json={
            "company_name": "Apex Power Pvt Ltd",
            "business_category": "Electrical Equipment",
            "gst_registered": True,
            "annual_turnover_lakhs": 250.0,
            "years_experience": 5,
        },
    )
    assert res.status_code == 200

    # 3. Upload tender PDF
    pdf_bytes = _make_pdf([
        "Tender for 11kV Transformers\nEMD: Rs. 1,00,000\nValid GST registration required.",
        "Minimum Annual Turnover: 1 Crore",
    ])
    res = client.post(
        "/api/tenders/upload",
        files={"file": ("tender.pdf", pdf_bytes, "application/pdf")},
        data={"title": "11kV Transformer Tender", "reference_number": "GEM/2026/001"},
    )
    assert res.status_code == 200
    tender_id = res.json()["tender_id"]

    # 4. Analyse tender
    res = client.post(f"/api/tenders/{tender_id}/analyse")
    assert res.status_code == 200

    # 5. Fetch tender detail & reports
    res = client.get(f"/api/tenders/{tender_id}")
    assert res.status_code == 200
    assert res.json()["title"] == "11kV Transformer Tender"

    pdf_rep = client.get(f"/api/tenders/{tender_id}/report?format=pdf")
    assert pdf_rep.status_code == 200
    assert pdf_rep.content.startswith(b"%PDF")

    xlsx_rep = client.get(f"/api/tenders/{tender_id}/report?format=excel")
    assert xlsx_rep.status_code == 200
    assert xlsx_rep.content.startswith(b"PK")
