from typing import List, Optional, Literal
from pydantic import BaseModel, Field


EligibilityLabel = Literal[
    "Potentially meets",
    "Missing information",
    "Potentially does not meet",
    "Requires manual verification",
]


class ExtractedRequirement(BaseModel):
    category: str = Field(
        ...,
        description="e.g. Eligibility, Turnover, Experience, Technical, Certificate, Document, Risk",
    )
    title: str
    supporting_text: str = ""
    page_number: Optional[int] = None
    mandatory_status: Literal["mandatory", "optional", "unclear"] = "unclear"
    confidence: Literal["high", "medium", "low"] = "medium"
    verification_status: Literal["verified", "requires_manual_verification"] = (
        "requires_manual_verification"
    )


class TenderAnalysisResult(BaseModel):
    tender_title: str = "not_found"
    tender_reference_number: str = "not_found"
    issuing_authority: str = "not_found"
    submission_deadline: str = "not_found"
    emd_amount: str = "not_found"
    tender_fee: str = "not_found"
    minimum_turnover: str = "not_found"
    turnover_period: str = "not_found"
    previous_experience: str = "not_found"
    corrigendum_references: List[str] = Field(default_factory=list)
    warnings: List[str] = Field(default_factory=list)
    risks: List[str] = Field(default_factory=list)
    requirements: List[ExtractedRequirement] = Field(default_factory=list)


class RequirementWithEligibility(BaseModel):
    id: str
    category: str
    title: str
    supporting_text: str
    page_number: Optional[int]
    mandatory_status: str
    eligibility_status: EligibilityLabel
    reason: str


class CompanyProfileInput(BaseModel):
    company_name: str = Field(..., min_length=1, max_length=200)
    business_category: str = "General"
    gst_registered: bool = False
    gst_number: str = ""
    udyam_registered: bool = False
    udyam_number: str = ""
    annual_turnover_lakhs: float = Field(default=0.0, ge=0.0)
    years_experience: int = Field(default=0, ge=0)
    previous_projects: str = ""
    iso_certificates: str = ""
    other_registrations: str = ""


class ChecklistItemSchema(BaseModel):
    id: str
    required_document: str
    tender_requirement: str
    source_page: Optional[int] = None
    completed: bool = False
    notes: str = ""


class ChecklistUpdateRequest(BaseModel):
    items: List[ChecklistItemSchema]
