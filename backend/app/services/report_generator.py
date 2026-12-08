import io
from typing import Any, Dict
from openpyxl import Workbook
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer


def generate_pdf_report(tender: Dict[str, Any]) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, title=tender.get("title", "Tender Report"))
    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph("BidPilot AI — Tender Analysis Report", styles["Title"]))
    story.append(Spacer(1, 12))
    story.append(Paragraph(f"<b>Tender Title:</b> {tender.get('title', 'N/A')}", styles["Normal"]))
    story.append(
        Paragraph(
            f"<b>Reference Number:</b> {tender.get('reference_number', 'not_found')}",
            styles["Normal"],
        )
    )
    story.append(
        Paragraph(
            f"<b>Issuing Authority:</b> {tender.get('issuing_authority', 'not_found')}",
            styles["Normal"],
        )
    )
    story.append(
        Paragraph(
            f"<b>Submission Deadline:</b> {tender.get('submission_deadline', 'not_found')}",
            styles["Normal"],
        )
    )
    story.append(
        Paragraph(f"<b>EMD Amount:</b> {tender.get('emd_amount', 'not_found')}", styles["Normal"])
    )
    story.append(
        Paragraph(f"<b>Tender Fee:</b> {tender.get('tender_fee', 'not_found')}", styles["Normal"])
    )
    story.append(
        Paragraph(
            f"<b>Overall Assessment:</b> {tender.get('overall_status', 'Requires manual verification')}",
            styles["Normal"],
        )
    )
    story.append(Spacer(1, 16))
    story.append(Paragraph("Extracted Requirements & Eligibility", styles["Heading2"]))
    story.append(Spacer(1, 8))

    for req in tender.get("requirements", []):
        page_str = f"Page {req.get('page_number')}" if req.get("page_number") else "Page N/A"
        story.append(
            Paragraph(
                f"<b>[{req.get('category')}] {req.get('title')}</b> "
                f"({page_str} | {req.get('eligibility_status')})",
                styles["Normal"],
            )
        )
        if req.get("reason"):
            story.append(Paragraph(f"Assessment: {req.get('reason')}", styles["Normal"]))
        story.append(Spacer(1, 6))

    story.append(Spacer(1, 16))
    story.append(
        Paragraph(
            "<i>Disclaimer: BidPilot AI is a tender understanding and preparation assistant. "
            "Users must review and verify all requirements before bid submission.</i>",
            styles["Normal"],
        )
    )

    doc.build(story)
    return buffer.getvalue()


def generate_excel_report(tender: Dict[str, Any]) -> bytes:
    wb = Workbook()
    ws_summary = wb.active
    ws_summary.title = "Tender Summary"
    ws_summary.append(["Field", "Value"])
    ws_summary.append(["Tender Title", tender.get("title", "")])
    ws_summary.append(["Reference Number", tender.get("reference_number", "")])
    ws_summary.append(["Issuing Authority", tender.get("issuing_authority", "")])
    ws_summary.append(["Submission Deadline", tender.get("submission_deadline", "")])
    ws_summary.append(["EMD Amount", tender.get("emd_amount", "")])
    ws_summary.append(["Tender Fee", tender.get("tender_fee", "")])
    ws_summary.append(["Minimum Turnover", tender.get("minimum_turnover", "")])
    ws_summary.append(["Overall Status", tender.get("overall_status", "")])

    ws_req = wb.create_sheet("Requirements")
    ws_req.append(
        ["Category", "Requirement", "Mandatory", "Page", "Eligibility Status", "Assessment"]
    )
    for req in tender.get("requirements", []):
        ws_req.append(
            [
                req.get("category", ""),
                req.get("title", ""),
                req.get("mandatory_status", ""),
                req.get("page_number") or "",
                req.get("eligibility_status", ""),
                req.get("reason", ""),
            ]
        )

    buffer = io.BytesIO()
    wb.save(buffer)
    return buffer.getvalue()
