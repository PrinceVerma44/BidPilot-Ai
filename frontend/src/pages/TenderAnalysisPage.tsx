import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Download,
  ClipboardList,
  AlertTriangle,
  FileSpreadsheet,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { apiFetch, getApiBaseUrl } from '../lib/api';

interface RequirementItem {
  id: string;
  category: string;
  title: string;
  supporting_text: string;
  page_number: number | null;
  mandatory_status: string;
  eligibility_status: string;
  reason?: string;
}

interface TenderDetail {
  id: string;
  title: string;
  reference_number: string;
  issuing_authority: string;
  submission_deadline: string;
  emd_amount: string;
  tender_fee: string;
  minimum_turnover: string;
  previous_experience: string;
  overall_status: string;
  warnings: string[];
  risks: string[];
  requirements: RequirementItem[];
}

export const TenderAnalysisPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const [tender, setTender] = useState<TenderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    apiFetch<TenderDetail>(`/api/tenders/${id}`, { token })
      .then((data) => setTender(data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load tender'))
      .finally(() => setLoading(false));
  }, [id, token]);

  const downloadReport = (format: 'pdf' | 'excel') => {
    if (!id) return;
    const base = getApiBaseUrl();
    window.open(`${base}/api/tenders/${id}/report?format=${format}`, '_blank');
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-8 text-center text-sm text-[#758195]">Loading tender analysis...</div>
      </Layout>
    );
  }

  if (error || !tender) {
    return (
      <Layout>
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          {error || 'Tender not found.'}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-[#101827]">{tender.title}</h1>
              <StatusBadge status={tender.overall_status} />
            </div>
            <p className="mt-1 text-sm text-[#758195]">
              Ref: {tender.reference_number || 'not_found'} • Issuing Authority:{' '}
              {tender.issuing_authority || 'not_found'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to={`/tenders/${tender.id}/workspace`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#101827] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#18263A]"
            >
              <ClipboardList className="h-4 w-4 text-[#55E6C1]" />
              Bid Checklist
            </Link>
            <button
              type="button"
              onClick={() => downloadReport('pdf')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#172033] hover:bg-slate-50"
            >
              <Download className="h-4 w-4" />
              PDF Report
            </button>
            <button
              type="button"
              onClick={() => downloadReport('excel')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#172033] hover:bg-slate-50"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Excel Export
            </button>
          </div>
        </div>

        {/* Key Metadata */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Submission Deadline', value: tender.submission_deadline },
            { label: 'EMD Amount', value: tender.emd_amount },
            { label: 'Tender Fee', value: tender.tender_fee },
            { label: 'Minimum Turnover', value: tender.minimum_turnover },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-[#758195]">{item.label}</p>
              <p className="mt-1 text-sm font-semibold text-[#101827]">
                {item.value || 'not_found'}
              </p>
            </div>
          ))}
        </div>

        {/* Warnings & Risks */}
        {(tender.warnings?.length > 0 || tender.risks?.length > 0) && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
              <AlertTriangle className="h-4 w-4" />
              Important Risks & Verification Warnings
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-amber-800">
              {tender.warnings?.map((w, i) => (
                <li key={`w-${i}`}>{w}</li>
              ))}
              {tender.risks?.map((r, i) => (
                <li key={`r-${i}`}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Requirements Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-[#101827]">
              Extracted Requirements & Eligibility Comparison
            </h2>
          </div>
          <div className="divide-y divide-slate-200">
            {tender.requirements?.length === 0 ? (
              <div className="p-6 text-sm text-[#758195]">No requirements extracted.</div>
            ) : (
              tender.requirements?.map((req) => (
                <div key={req.id} className="p-5">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-[#101827]">
                        {req.category}
                      </span>
                      <span className="text-xs text-[#758195]">
                        {req.page_number ? `Page ${req.page_number}` : 'Page N/A'} •{' '}
                        {req.mandatory_status}
                      </span>
                    </div>
                    <StatusBadge status={req.eligibility_status} />
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#101827]">{req.title}</p>
                  {req.supporting_text && (
                    <p className="mt-1 text-xs italic text-[#758195]">
                      "{req.supporting_text}"
                    </p>
                  )}
                  {req.reason && (
                    <p className="mt-1.5 text-xs text-[#172033]">Assessment: {req.reason}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};
