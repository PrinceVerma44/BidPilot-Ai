import re
import uuid
from typing import Any, Dict, List, Optional, Tuple
from app.models.schemas import (
    ChecklistItemSchema,
    EligibilityLabel,
    ExtractedRequirement,
    RequirementWithEligibility,
)


def _extract_turnover_lakhs(text: str) -> Optional[float]:
    m = re.search(r"([\d,.]+)\s*(crore|cr|lakh|lakhs|lac)", text, re.IGNORECASE)
    if not m:
        return None
    val = float(m.group(1).replace(",", ""))
    unit = m.group(2).lower()
    if unit.startswith("cr"):
        return val * 100.0
    return val


def compare_requirements_with_company(
    requirements: List[ExtractedRequirement],
    company_profile: Optional[Dict[str, Any]],
    company_docs: List[Dict[str, Any]],
) -> Tuple[List[RequirementWithEligibility], EligibilityLabel, List[ChecklistItemSchema]]:
    """
    Deterministically compare tender requirements against the company's profile and vault.
    Returns (evaluated_requirements, overall_status, generated_checklist).
    """
    evaluated: List[RequirementWithEligibility] = []
    checklist: List[ChecklistItemSchema] = []
    doc_types = {d.get("doc_type", "").lower() for d in company_docs}

    if not company_profile:
        for req in requirements:
            req_id = str(uuid.uuid4())
            evaluated.append(
                RequirementWithEligibility(
                    id=req_id,
                    category=req.category,
                    title=req.title,
                    supporting_text=req.supporting_text,
                    page_number=req.page_number,
                    mandatory_status=req.mandatory_status,
                    eligibility_status="Missing information",
                    reason="Company profile is not filled out yet.",
                )
            )
            checklist.append(
                ChecklistItemSchema(
                    id=str(uuid.uuid4()),
                    required_document=req.title,
                    tender_requirement=req.supporting_text or req.title,
                    source_page=req.page_number,
                    completed=False,
                    notes="",
                )
            )
        return evaluated, "Missing information", checklist

    has_not_meet = False
    has_missing = False

    for req in requirements:
        req_id = str(uuid.uuid4())
        lower_title = req.title.lower()
        status: EligibilityLabel = "Requires manual verification"
        reason = "Please verify this clause against your supporting documents."

        if "gst" in lower_title:
            if company_profile.get("gst_registered") and "gst" in doc_types:
                status = "Potentially meets"
                reason = "Company is GST registered and GST certificate is in Document Vault."
            elif company_profile.get("gst_registered"):
                status = "Missing information"
                reason = "GST registered in profile, but GST certificate not uploaded to Vault."
                has_missing = True
            else:
                status = "Potentially does not meet"
                reason = "Company profile indicates GST is not registered."
                has_not_meet = True

        elif "udyam" in lower_title or "msme" in lower_title:
            if company_profile.get("udyam_registered") and "udyam" in doc_types:
                status = "Potentially meets"
                reason = "Udyam registered and certificate is in Document Vault."
            elif company_profile.get("udyam_registered"):
                status = "Missing information"
                reason = "Udyam registered in profile, but certificate not uploaded to Vault."
                has_missing = True
            else:
                status = "Requires manual verification"
                reason = "Udyam not marked in profile; check if MSME exemption is needed."

        elif "iso" in lower_title:
            iso_text = (company_profile.get("iso_certificates") or "").strip()
            if iso_text and "iso" in doc_types:
                status = "Potentially meets"
                reason = f"Company lists {iso_text} and ISO certificate is in Vault."
            elif iso_text:
                status = "Missing information"
                reason = f"Company lists {iso_text}, but ISO certificate is not in Vault."
                has_missing = True
            else:
                status = "Missing information"
                reason = "No ISO certificates listed in Company Profile."
                has_missing = True

        elif req.category.lower() == "turnover" or "turnover" in lower_title:
            req_lakhs = _extract_turnover_lakhs(req.supporting_text + " " + req.title)
            comp_lakhs = float(company_profile.get("annual_turnover_lakhs") or 0.0)
            if req_lakhs is not None:
                if comp_lakhs >= req_lakhs:
                    status = "Potentially meets"
                    reason = (
                        f"Company turnover (₹{comp_lakhs:.1f}L) meets or exceeds "
                        f"extracted requirement (₹{req_lakhs:.1f}L)."
                    )
                else:
                    status = "Potentially does not meet"
                    reason = (
                        f"Company turnover (₹{comp_lakhs:.1f}L) is below "
                        f"extracted requirement (₹{req_lakhs:.1f}L)."
                    )
                    has_not_meet = True
            else:
                status = "Requires manual verification"
                reason = "Could not parse numeric turnover threshold; verify manually."

        evaluated.append(
            RequirementWithEligibility(
                id=req_id,
                category=req.category,
                title=req.title,
                supporting_text=req.supporting_text,
                page_number=req.page_number,
                mandatory_status=req.mandatory_status,
                eligibility_status=status,
                reason=reason,
            )
        )

        checklist.append(
            ChecklistItemSchema(
                id=str(uuid.uuid4()),
                required_document=req.title,
                tender_requirement=req.supporting_text or req.title,
                source_page=req.page_number,
                completed=False,
                notes="",
            )
        )

    if has_not_meet:
        overall: EligibilityLabel = "Potentially does not meet"
    elif has_missing:
        overall = "Missing information"
    elif evaluated and all(r.eligibility_status == "Potentially meets" for r in evaluated):
        overall = "Potentially meets"
    else:
        overall = "Requires manual verification"

    return evaluated, overall, checklist
