# BidPilot AI

**Understand Tenders. Prepare Smarter Bids.**

BidPilot AI is a B2B SaaS MVP built for Indian MSMEs, government contractors, electrical equipment suppliers, industrial manufacturers, GeM sellers, and tender consultants. It analyses tender PDFs, extracts structured requirements with source page references, compares them against your company profile, and generates an actionable bid preparation checklist plus PDF/Excel reports.

---

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, React Router, Lucide Icons
- **Backend:** Python, FastAPI, Pydantic, PyMuPDF, pytesseract (OCR fallback), ReportLab (PDF), openpyxl (Excel)
- **Database & Auth:** Supabase (PostgreSQL + Auth + Storage + Row Level Security)
- **AI:** Google Gemini API (`google-genai`) with structured JSON output & separated prompt templates

---

## Local Development Setup

### 1. Environment Variables
Copy `.env.example` to `backend/.env` and `frontend/.env` and fill in your keys:
- `GEMINI_API_KEY` (optional in local dev — falls back to deterministic pattern extraction if unset)
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (optional in local dev — enables clearly labelled **Development Demo Mode** if unset)

### 2. Run the Backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### 4. Run Tests
```bash
cd backend
.venv/bin/python -m pytest -v
```

---

## Database Setup (Supabase)
Run the SQL migration in `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor. It creates all 10 tables (`profiles`, `companies`, `company_documents`, `tenders`, `tender_pages`, `tender_requirements`, `eligibility_results`, `bid_checklists`, `checklist_items`, `analysis_history`) with UUID primary keys, indexes, and Row Level Security (RLS) policies.

---

## Key API Endpoints
- `GET /api/health` — Service & configuration status
- `POST /api/company/profile` & `GET /api/company/profile` — Manage company profile
- `POST /api/company/documents`, `GET /api/company/documents`, `DELETE /api/company/documents/{id}` — Document Vault
- `POST /api/tenders/upload` — Upload & extract tender PDF
- `POST /api/tenders/{id}/analyse` — Run AI extraction & eligibility comparison
- `GET /api/tenders`, `GET /api/tenders/{id}` — List & inspect tender analyses
- `GET /api/tenders/{id}/checklist` & `POST /api/tenders/{id}/checklist` — Bid preparation checklist
- `GET /api/tenders/{id}/report?format=pdf|excel` — Downloadable PDF & Excel reports

---

## Known Limitations & Disclaimer
- BidPilot AI is a **tender understanding and preparation assistant**. It does not provide legal advice or guaranteed eligibility/winning predictions.
- Does not perform automated GeM/eProcure login, CAPTCHA bypass, or automated bid submission.
- OCR fallback requires the `tesseract` system binary (`brew install tesseract` on macOS) for scanned PDFs.

## Estimated Monthly Operating Costs (Early MVP)
- **Frontend (Vercel):** ₹0 (Hobby/Free tier)
- **Backend (Render):** ₹0–₹600/month (Free or Starter instance)
- **Database & Auth (Supabase):** ₹0 (Free tier up to 500MB DB, 1GB Storage)
- **Gemini API (`gemini-2.5-flash`):** ~₹1–₹3 per 50-page tender analysis
