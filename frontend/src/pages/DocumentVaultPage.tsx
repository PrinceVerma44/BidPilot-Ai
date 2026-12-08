import React, { useEffect, useState } from 'react';
import { Upload, Trash2, FileText } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

interface CompanyDoc {
  id: string;
  name: string;
  doc_type: string;
  expiry_date?: string;
  uploaded_at: string;
}

export const DocumentVaultPage: React.FC = () => {
  const { token } = useAuth();
  const [docs, setDocs] = useState<CompanyDoc[]>([]);
  const [name, setName] = useState('');
  const [docType, setDocType] = useState('GST');
  const [expiryDate, setExpiryDate] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDocs = async () => {
    try {
      const res = await apiFetch<{ documents: CompanyDoc[] }>('/api/company/documents', { token });
      setDocs(res.documents || []);
    } catch {
      // ignore if backend not started
    }
  };

  useEffect(() => {
    loadDocs();
  }, [token]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload.');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', name || file.name);
      formData.append('doc_type', docType);
      if (expiryDate) formData.append('expiry_date', expiryDate);

      await apiFetch('/api/company/documents', {
        method: 'POST',
        token,
        body: formData,
      });
      setName('');
      setExpiryDate('');
      setFile(null);
      await loadDocs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/company/documents/${id}`, {
        method: 'DELETE',
        token,
      });
      setDocs((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101827]">Document Vault</h1>
          <p className="text-sm text-[#758195]">
            Securely store your GST, Udyam, ISO, Turnover, and Experience certificates. Documents
            are isolated to your company account.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleUpload}
          className="grid gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Document Name (e.g. GST Certificate)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm lg:col-span-2"
          />
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="GST">GST Certificate</option>
            <option value="Udyam">Udyam Certificate</option>
            <option value="ISO">ISO Certificate</option>
            <option value="Experience">Experience Certificate</option>
            <option value="Turnover">Turnover / CA Certificate</option>
            <option value="Other">Other Document</option>
          </select>
          <input
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            title="Expiry Date (Optional)"
          />
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-500"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-5">
            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-lg bg-[#101827] px-4 py-2 text-sm font-semibold text-white hover:bg-[#18263A] disabled:opacity-50"
            >
              <Upload className="h-4 w-4 text-[#55E6C1]" />
              {uploading ? 'Uploading...' : 'Upload to Vault'}
            </button>
          </div>
        </form>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-[#758195]">
              <tr>
                <th className="px-6 py-3">Document</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Uploaded</th>
                <th className="px-6 py-3">Expiry</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {docs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-[#758195]">
                    No documents uploaded yet.
                  </td>
                </tr>
              ) : (
                docs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50">
                    <td className="flex items-center gap-2 px-6 py-3.5 font-medium text-[#101827]">
                      <FileText className="h-4 w-4 text-[#0D9488]" />
                      {doc.name}
                    </td>
                    <td className="px-6 py-3.5 text-[#758195]">{doc.doc_type}</td>
                    <td className="px-6 py-3.5 text-[#758195]">
                      {new Date(doc.uploaded_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3.5 text-[#758195]">{doc.expiry_date || 'N/A'}</td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(doc.id)}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete document"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};
