import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

export const UploadTenderPage: React.FC = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [file, setFile] = useState<File | null>(null);
  const [tenderName, setTenderName] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [category, setCategory] = useState('Electrical Equipment');
  const [notes, setNotes] = useState('');
  const [stage, setStage] = useState<'idle' | 'uploading' | 'analysing'>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setError(null);
    if (selected) {
      if (!selected.name.toLowerCase().endsWith('.pdf')) {
        setError('Only PDF files are supported.');
        setFile(null);
        return;
      }
      if (selected.size > 25 * 1024 * 1024) {
        setError('File size exceeds the 25 MB limit.');
        setFile(null);
        return;
      }
      setFile(selected);
      if (!tenderName) {
        setTenderName(selected.name.replace(/\.pdf$/i, ''));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a tender PDF file.');
      return;
    }

    setError(null);
    setStage('uploading');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', tenderName);
      formData.append('reference_number', referenceNumber);
      formData.append('category', category);
      formData.append('notes', notes);

      const uploadRes = await apiFetch<{ tender_id: string }>('/api/tenders/upload', {
        method: 'POST',
        token,
        body: formData,
      });

      setStage('analysing');
      await apiFetch(`/api/tenders/${uploadRes.tender_id}/analyse`, {
        method: 'POST',
        token,
      });

      navigate(`/tenders/${uploadRes.tender_id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process tender');
      setStage('idle');
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101827]">Upload Tender PDF</h1>
          <p className="text-sm text-[#758195]">
            Upload a government or GeM tender PDF. BidPilot AI will extract requirements,
            deadlines, and compare them with your company profile.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <FileText className="mx-auto h-8 w-8 text-[#0D9488]" />
            <p className="mt-2 text-sm font-medium text-[#101827]">
              {file ? file.name : 'Select a Tender PDF (Max 25 MB)'}
            </p>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="mt-3 text-xs text-slate-600"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#172033]">Tender Name</label>
              <input
                type="text"
                required
                value={tenderName}
                onChange={(e) => setTenderName(e.target.value)}
                placeholder="11kV Transformer Supply"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172033]">
                Tender Reference Number
              </label>
              <input
                type="text"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="GEM/2026/B/123456"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172033]">Business Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            >
              <option>Electrical Equipment</option>
              <option>Civil & Construction</option>
              <option>Industrial Manufacturing</option>
              <option>IT & Software</option>
              <option>General Supply / GeM</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172033]">
              Optional Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any internal notes or bid focus areas..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={stage !== 'idle'}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#101827] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#18263A] disabled:opacity-60"
          >
            {stage === 'idle' && (
              <>
                <Upload className="h-4 w-4 text-[#55E6C1]" />
                Upload & Start AI Analysis
              </>
            )}
            {stage === 'uploading' && (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#55E6C1]" />
                Uploading & Extracting PDF Pages...
              </>
            )}
            {stage === 'analysing' && (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#55E6C1]" />
                Analysing Requirements with AI...
              </>
            )}
          </button>
        </form>
      </div>
    </Layout>
  );
};
