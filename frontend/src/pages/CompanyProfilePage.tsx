import React, { useEffect, useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

interface CompanyProfile {
  company_name: string;
  business_category: string;
  gst_registered: boolean;
  gst_number: string;
  udyam_registered: boolean;
  udyam_number: string;
  annual_turnover_lakhs: number;
  years_experience: number;
  previous_projects: string;
  iso_certificates: string;
  other_registrations: string;
}

const DEFAULT_PROFILE: CompanyProfile = {
  company_name: '',
  business_category: 'Electrical Equipment Supplier',
  gst_registered: true,
  gst_number: '',
  udyam_registered: true,
  udyam_number: '',
  annual_turnover_lakhs: 150,
  years_experience: 5,
  previous_projects: '',
  iso_certificates: 'ISO 9001:2015',
  other_registrations: '',
};

export const CompanyProfilePage: React.FC = () => {
  const { token } = useAuth();
  const [profile, setProfile] = useState<CompanyProfile>(DEFAULT_PROFILE);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ profile: CompanyProfile | null }>('/api/company/profile', { token })
      .then((res) => {
        if (res.profile) setProfile(res.profile);
      })
      .catch(() => {});
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await apiFetch('/api/company/profile', {
        method: 'POST',
        token,
        body: JSON.stringify(profile),
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101827]">Company Profile</h1>
          <p className="text-sm text-[#758195]">
            Keep your company details accurate so BidPilot AI can compare tender eligibility
            conditions against your verified capabilities.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}
        {saved && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Company profile saved successfully.
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#172033]">Company Name</label>
              <input
                type="text"
                required
                value={profile.company_name}
                onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
                placeholder="Apex Power Systems Pvt Ltd"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#101827] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172033]">
                Business Category
              </label>
              <select
                value={profile.business_category}
                onChange={(e) => setProfile({ ...profile, business_category: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#101827] focus:outline-none"
              >
                <option>Electrical Equipment Supplier</option>
                <option>Civil & Infrastructure Contractor</option>
                <option>Industrial Manufacturer</option>
                <option>IT & Software Services</option>
                <option>GeM Seller / Trader</option>
                <option>Tender Consultant</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172033]">
                Annual Turnover (₹ Lakhs)
              </label>
              <input
                type="number"
                min={0}
                step="0.1"
                value={profile.annual_turnover_lakhs}
                onChange={(e) =>
                  setProfile({ ...profile, annual_turnover_lakhs: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#101827] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172033]">
                Business Experience (Years)
              </label>
              <input
                type="number"
                min={0}
                value={profile.years_experience}
                onChange={(e) =>
                  setProfile({ ...profile, years_experience: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#101827] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-4">
              <label className="flex items-center gap-2 text-sm font-medium text-[#101827]">
                <input
                  type="checkbox"
                  checked={profile.gst_registered}
                  onChange={(e) => setProfile({ ...profile, gst_registered: e.target.checked })}
                />
                GST Registered
              </label>
              {profile.gst_registered && (
                <input
                  type="text"
                  value={profile.gst_number}
                  onChange={(e) => setProfile({ ...profile, gst_number: e.target.value })}
                  placeholder="27AABCU9603R1ZM"
                  className="mt-2.5 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              )}
            </div>

            <div className="rounded-lg border border-slate-200 p-4">
              <label className="flex items-center gap-2 text-sm font-medium text-[#101827]">
                <input
                  type="checkbox"
                  checked={profile.udyam_registered}
                  onChange={(e) => setProfile({ ...profile, udyam_registered: e.target.checked })}
                />
                Udyam (MSME) Registered
              </label>
              {profile.udyam_registered && (
                <input
                  type="text"
                  value={profile.udyam_number}
                  onChange={(e) => setProfile({ ...profile, udyam_number: e.target.value })}
                  placeholder="UDYAM-MH-01-0012345"
                  className="mt-2.5 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172033]">
              ISO Certificates (comma-separated)
            </label>
            <input
              type="text"
              value={profile.iso_certificates}
              onChange={(e) => setProfile({ ...profile, iso_certificates: e.target.value })}
              placeholder="ISO 9001:2015, ISO 14001:2015"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172033]">
              Previous Projects / Work Orders Summary
            </label>
            <textarea
              rows={3}
              value={profile.previous_projects}
              onChange={(e) => setProfile({ ...profile, previous_projects: e.target.value })}
              placeholder="Supplied 11kV transformers to MSEDCL (₹85L, 2024)..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172033]">
              Other Registrations (GeM Seller ID, NSIC, Electrical License, etc.)
            </label>
            <input
              type="text"
              value={profile.other_registrations}
              onChange={(e) => setProfile({ ...profile, other_registrations: e.target.value })}
              placeholder="GeM Seller ID: GEM-12345, Class-A Electrical Contractor"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#101827] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#18263A] disabled:opacity-50"
          >
            <Save className="h-4 w-4 text-[#55E6C1]" />
            {saving ? 'Saving...' : 'Save Company Profile'}
          </button>
        </form>
      </div>
    </Layout>
  );
};
