-- BidPilot AI - Initial PostgreSQL / Supabase Schema
-- Includes UUID primary keys, foreign keys, indexes, and Row Level Security (RLS).

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. profiles
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. companies
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    company_name TEXT NOT NULL,
    business_category TEXT NOT NULL DEFAULT 'General',
    gst_registered BOOLEAN NOT NULL DEFAULT FALSE,
    gst_number TEXT,
    udyam_registered BOOLEAN NOT NULL DEFAULT FALSE,
    udyam_number TEXT,
    annual_turnover_lakhs NUMERIC(12, 2) NOT NULL DEFAULT 0,
    years_experience INTEGER NOT NULL DEFAULT 0,
    previous_projects TEXT,
    iso_certificates TEXT,
    other_registrations TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id)
);

-- 3. company_documents
CREATE TABLE IF NOT EXISTS company_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    doc_type TEXT NOT NULL,
    storage_path TEXT,
    expiry_date DATE,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. tenders
CREATE TABLE IF NOT EXISTS tenders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    file_hash TEXT NOT NULL,
    title TEXT NOT NULL,
    reference_number TEXT DEFAULT 'not_found',
    issuing_authority TEXT DEFAULT 'not_found',
    category TEXT DEFAULT 'General',
    submission_deadline TEXT DEFAULT 'not_found',
    emd_amount TEXT DEFAULT 'not_found',
    tender_fee TEXT DEFAULT 'not_found',
    minimum_turnover TEXT DEFAULT 'not_found',
    overall_status TEXT NOT NULL DEFAULT 'Requires manual verification',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. tender_pages
CREATE TABLE IF NOT EXISTS tender_pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
    page_number INTEGER NOT NULL,
    extracted_text TEXT NOT NULL,
    is_scanned BOOLEAN NOT NULL DEFAULT FALSE,
    ocr_used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. tender_requirements
CREATE TABLE IF NOT EXISTS tender_requirements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    supporting_text TEXT,
    page_number INTEGER,
    mandatory_status TEXT NOT NULL DEFAULT 'unclear',
    confidence TEXT NOT NULL DEFAULT 'medium',
    verification_status TEXT NOT NULL DEFAULT 'requires_manual_verification',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. eligibility_results
CREATE TABLE IF NOT EXISTS eligibility_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
    requirement_id UUID NOT NULL REFERENCES tender_requirements(id) ON DELETE CASCADE,
    eligibility_status TEXT NOT NULL,
    reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. bid_checklists
CREATE TABLE IF NOT EXISTS bid_checklists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. checklist_items
CREATE TABLE IF NOT EXISTS checklist_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    checklist_id UUID NOT NULL REFERENCES bid_checklists(id) ON DELETE CASCADE,
    required_document TEXT NOT NULL,
    tender_requirement TEXT,
    source_page INTEGER,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. analysis_history
CREATE TABLE IF NOT EXISTS analysis_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    summary TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_tenders_user_id ON tenders(user_id);
CREATE INDEX IF NOT EXISTS idx_company_documents_user_id ON company_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_tender_pages_tender_id ON tender_pages(tender_id);
CREATE INDEX IF NOT EXISTS idx_tender_requirements_tender_id ON tender_requirements(tender_id);

-- Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenders ENABLE ROW LEVEL SECURITY;
ALTER TABLE bid_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE analysis_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own profile" ON profiles
    FOR ALL USING (auth.uid() = id);

CREATE POLICY "Users manage own company" ON companies
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users manage own documents" ON company_documents
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users manage own tenders" ON tenders
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users manage own checklists" ON bid_checklists
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users view own analysis history" ON analysis_history
    FOR ALL USING (auth.uid() = user_id);
