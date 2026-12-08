import React from 'react';

export type EligibilityStatus =
  | 'Potentially meets'
  | 'Missing information'
  | 'Potentially does not meet'
  | 'Requires manual verification'
  | string;

const STATUS_STYLES: Record<string, string> = {
  'Potentially meets': 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Missing information': 'border-amber-200 bg-amber-50 text-amber-700',
  'Potentially does not meet': 'border-rose-200 bg-rose-50 text-rose-700',
  'Requires manual verification': 'border-sky-200 bg-sky-50 text-sky-700',
};

export const StatusBadge: React.FC<{ status: EligibilityStatus }> = ({ status }) => {
  const style =
    STATUS_STYLES[status] || 'border-slate-200 bg-slate-100 text-slate-700';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      {status}
    </span>
  );
};
