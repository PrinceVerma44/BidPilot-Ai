import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Upload,
  ArrowRight,
  FolderLock,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

interface TenderSummary {
  id: string;
  title: string;
  reference_number: string;
  issuing_authority?: string;
  submission_deadline?: string;
  overall_status: string;
  created_at: string;
}

interface CompanyDoc {
  id: string;
  name: string;
  doc_type: string;
  expiry_date?: string;
}

export const DashboardPage: React.FC = () => {
  const { token, user } = useAuth();
  const [tenders, setTenders] = useState<TenderSummary[]>([]);
  const [docs, setDocs] = useState<CompanyDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [tData, dData] = await Promise.all([
          apiFetch<{ tenders: TenderSummary[] }>('/api/tenders', { token }),
          apiFetch<{ documents: CompanyDoc[] }>('/api/company/documents', { token }),
        ]);
        setTenders(tData.tenders || []);
        setDocs(dData.documents || []);
      } catch {
        // Backend may not be running yet; keep empty state
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const eligibleCount = tenders.filter(
    (t) => t.overall_status === 'Potentially meets'
  ).length;
  const reviewCount = tenders.filter(
    (t) =>
      t.overall_status === 'Requires manual verification' ||
      t.overall_status === 'Missing information'
  ).length;
  const upcomingDeadlines = tenders.filter(
    (t) => t.submission_deadline && t.submission_deadline !== 'not_found'
  );

  const hasGst = docs.some((d) => d.doc_type === 'GST');
  const hasUdyam = docs.some((d) => d.doc_type === 'Udyam');
  const missingVaultAlerts: string[] = [];
  if (!hasGst) missingVaultAlerts.push('GST Certificate not uploaded in Document Vault');
  if (!hasUdyam) missingVaultAlerts.push('Udyam Registration Certificate not uploaded');

  return (
    <Layout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#101827]">Dashboard</h1>
            <p className="text-sm text-[#758195]">
              Welcome back{user?.fullName ? `, ${user.fullName}` : ''}. Track your tender
              analyses and bid readiness.
            </p>
          </div>
          <Link
            to="/upload"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#101827] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#18263A]"
          >
            <Upload className="h-4 w-4 text-[#55E6C1]" />
            Upload Tender PDF
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#758195]">Total Analysed Tenders</span>
              <FileText className="h-4 w-4 text-[#101827]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#101827]">{tenders.length}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#758195]">Potentially Eligible</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#101827]">{eligibleCount}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#758195]">Requiring Review</span>
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#101827]">{reviewCount}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#758195]">Upcoming Deadlines</span>
              <Clock className="h-4 w-4 text-sky-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#101827]">
              {upcomingDeadlines.length}
            </p>
          </div>
        </div>

        {/* Missing Document Alerts */}
        {missingVaultAlerts.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <FolderLock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div>
                  <h2 className="text-sm font-semibold text-amber-900">
                    Missing Document Alerts
                  </h2>
                  <ul className="mt-1 list-disc pl-4 text-xs text-amber-800">
                    {missingVaultAlerts.map((alert) => (
                      <li key={alert}>{alert}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <Link
                to="/vault"
                className="shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                Open Document Vault
              </Link>
            </div>
          </div>
        )}

        {/* Recent Analyses */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-[#101827]">Recent Tender Analyses</h2>
            <Link
              to="/upload"
              className="text-xs font-semibold text-[#0D9488] hover:underline"
            >
              + New Analysis
            </Link>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-[#758195]">Loading tenders...</div>
          ) : tenders.length === 0 ? (
            <div className="p-10 text-center">
              <FileText className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-medium text-[#101827]">No tenders analysed yet</p>
              <p className="mt-1 text-xs text-[#758195]">
                Upload a tender PDF to extract requirements and check your eligibility.
              </p>
              <Link
                to="/upload"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#101827] px-4 py-2 text-xs font-semibold text-white"
              >
                Upload First Tender
                <ArrowRight className="h-3.5 w-3.5 text-[#55E6C1]" />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {tenders.map((t) => (
                <Link
                  key={t.id}
                  to={`/tenders/${t.id}`}
                  className="flex flex-col justify-between gap-3 px-6 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#101827]">{t.title}</p>
                    <p className="mt-0.5 text-xs text-[#758195]">
                      Ref: {t.reference_number || 'N/A'} • Deadline:{' '}
                      {t.submission_deadline || 'Not found'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={t.overall_status} />
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
