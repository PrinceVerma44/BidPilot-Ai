import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckSquare, Square, Save } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

interface ChecklistItem {
  id: string;
  required_document: string;
  tender_requirement: string;
  source_page: number | null;
  completed: boolean;
  notes: string;
}

export const BidWorkspacePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    if (!id) return;
    apiFetch<{ items: ChecklistItem[] }>(`/api/tenders/${id}/checklist`, { token })
      .then((res) => setItems(res.items || []))
      .finally(() => setLoading(false));
  }, [id, token]);

  const toggleItem = (itemId: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, completed: !it.completed } : it))
    );
  };

  const updateNote = (itemId: string, notes: string) => {
    setItems((prev) => prev.map((it) => (it.id === itemId ? { ...it, notes } : it)));
  };

  const saveChecklist = async () => {
    if (!id) return;
    await apiFetch(`/api/tenders/${id}/checklist`, {
      method: 'POST',
      token,
      body: JSON.stringify({ items }),
    });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  const completedCount = items.filter((i) => i.completed).length;

  return (
    <Layout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              to={`/tenders/${id}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#758195] hover:text-[#101827]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Tender Analysis
            </Link>
            <h1 className="mt-1 text-2xl font-bold text-[#101827]">
              Bid Preparation Workspace
            </h1>
            <p className="text-sm text-[#758195]">
              {completedCount} of {items.length} checklist items completed
            </p>
          </div>
          <button
            type="button"
            onClick={saveChecklist}
            className="inline-flex items-center gap-2 rounded-lg bg-[#101827] px-4 py-2 text-sm font-semibold text-white hover:bg-[#18263A]"
          >
            <Save className="h-4 w-4 text-[#55E6C1]" />
            Save Progress
          </button>
        </div>

        {savedMsg && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-700">
            Checklist progress saved.
          </div>
        )}

        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-xs">
          {loading ? (
            <div className="p-8 text-center text-sm text-[#758195]">Loading checklist...</div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#758195]">
              No checklist items generated for this tender yet.
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start">
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className="mt-0.5 text-[#101827]"
                  aria-label="Toggle completion"
                >
                  {item.completed ? (
                    <CheckSquare className="h-5 w-5 text-[#0D9488]" />
                  ) : (
                    <Square className="h-5 w-5 text-slate-400" />
                  )}
                </button>
                <div className="flex-1">
                  <p
                    className={`text-sm font-semibold ${
                      item.completed ? 'text-[#758195] line-through' : 'text-[#101827]'
                    }`}
                  >
                    {item.required_document}
                  </p>
                  <p className="mt-0.5 text-xs text-[#758195]">
                    Requirement: {item.tender_requirement} •{' '}
                    {item.source_page ? `Page ${item.source_page}` : 'Page N/A'}
                  </p>
                  <input
                    type="text"
                    value={item.notes}
                    onChange={(e) => updateNote(item.id, e.target.value)}
                    placeholder="Add preparation notes..."
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-[#101827] focus:outline-none"
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};
