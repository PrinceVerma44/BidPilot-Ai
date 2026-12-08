import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Upload,
  Sparkles,
  Building2,
  ClipboardList,
  Download,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Menu,
  X,
} from 'lucide-react';

const FAQS = [
  {
    q: 'Does BidPilot AI guarantee that my company will win or qualify for a tender?',
    a: 'No. BidPilot AI is a tender understanding and bid-preparation assistant. It extracts requirements with page references and compares them against your company profile, flagging potential matches, missing information, or items requiring manual verification. Final eligibility and bid submission decisions always rest with your team.',
  },
  {
    q: 'What types of tender PDFs are supported?',
    a: 'BidPilot AI supports standard digital PDFs as well as scanned tender documents (using OCR fallback). It is designed for Indian government tenders, GeM bids, PSU tenders, and state procurement documents.',
  },
  {
    q: 'Is my company and tender data kept private?',
    a: 'Yes. All uploaded tenders and company documents are isolated per user account using Row Level Security. Your documents are never shared with other companies or used to train AI models.',
  },
  {
    q: 'Does BidPilot AI automatically submit bids on GeM or eProcure?',
    a: 'No. BidPilot AI does not perform automated portal logins, CAPTCHA bypasses, or automated bid submissions. It helps you understand the tender and prepare your complete bid checklist and documentation.',
  },
];

export const LandingPage: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172033]">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#101827] text-[#55E6C1]">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-[#101827]">
                BidPilot <span className="text-[#0D9488]">AI</span>
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#758195] md:flex">
            <a href="#how-it-works" className="transition hover:text-[#101827]">
              How it Works
            </a>
            <a href="#features" className="transition hover:text-[#101827]">
              Features
            </a>
            <a href="#sample-report" className="transition hover:text-[#101827]">
              Sample Report
            </a>
            <a href="#pricing" className="transition hover:text-[#101827]">
              Pricing
            </a>
            <a href="#faq" className="transition hover:text-[#101827]">
              FAQ
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/auth"
              className="rounded-lg px-4 py-2 text-sm font-medium text-[#172033] transition hover:bg-slate-100"
            >
              Login
            </Link>
            <Link
              to="/auth?mode=signup"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#101827] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#18263A]"
            >
              Get Started
              <ArrowRight className="h-4 w-4 text-[#55E6C1]" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-[#172033] md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium text-[#758195]">
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>
                How it Works
              </a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)}>
                Features
              </a>
              <a href="#sample-report" onClick={() => setMobileMenuOpen(false)}>
                Sample Report
              </a>
              <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>
                Pricing
              </a>
              <a href="#faq" onClick={() => setMobileMenuOpen(false)}>
                FAQ
              </a>
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                <Link
                  to="/auth"
                  className="rounded-lg border border-slate-200 px-4 py-2 text-center font-medium text-[#172033]"
                >
                  Login
                </Link>
                <Link
                  to="/auth?mode=signup"
                  className="rounded-lg bg-[#101827] px-4 py-2 text-center font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="bg-[#101827] px-4 py-20 text-white sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#55E6C1]/30 bg-[#18263A] px-3.5 py-1.5 text-xs font-medium text-[#55E6C1]">
            <Sparkles className="h-3.5 w-3.5" />
            Built for Indian MSMEs, Contractors & GeM Sellers
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Turn Complex Tenders Into Clear Bid Opportunities.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Analyse tender documents, understand eligibility requirements and prepare your bid with
            AI-powered intelligence.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link
              to="/auth?mode=signup"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#55E6C1] px-6 py-3 text-sm font-semibold text-[#101827] transition hover:bg-[#43d4af] sm:w-auto"
            >
              Start Analysing Tenders
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#sample-report"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-600 bg-[#18263A] px-6 py-3 text-sm font-semibold text-white transition hover:border-slate-500 sm:w-auto"
            >
              View Sample Analysis
            </a>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
            Workflow
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#101827] sm:text-3xl">
            From 100-Page PDF to Actionable Bid Checklist
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#758195] sm:text-base">
            Stop spending days manually reading dense tender clauses. BidPilot AI structures every
            requirement with exact page references.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              icon: Upload,
              step: '01',
              title: 'Upload Tender PDF',
              desc: 'Upload digital or scanned tender documents with automatic OCR fallback.',
            },
            {
              icon: Sparkles,
              step: '02',
              title: 'AI Extracts Clauses',
              desc: 'Extracts EMD, deadlines, turnover, experience, and technical specs with page numbers.',
            },
            {
              icon: Building2,
              step: '03',
              title: 'Compare Profile',
              desc: 'Matches extracted conditions against your verified company profile and vault.',
            },
            {
              icon: AlertTriangle,
              step: '04',
              title: 'Spot Missing Docs',
              desc: 'Flags missing certificates, unclear clauses, and manual verification items.',
            },
            {
              icon: ClipboardList,
              step: '05',
              title: 'Prepare Checklist',
              desc: 'Generates a trackable bid checklist plus downloadable PDF and Excel reports.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-[#55E6C1]"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#101827] text-[#55E6C1]">
                  <item.icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold text-[#758195]">{item.step}</span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#101827]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#758195]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Key Features */}
      <section id="features" className="border-y border-slate-200 bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
              Capabilities
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#101827] sm:text-3xl">
              Designed for Accuracy, Traceability & Speed
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: FileText,
                title: 'Page-Referenced Extraction',
                desc: 'Every extracted requirement includes the exact supporting quote and source page number so your team can verify in seconds.',
              },
              {
                icon: ShieldCheck,
                title: 'Conservative Eligibility Signals',
                desc: 'Clear status labels: Potentially meets, Missing information, Potentially does not meet, or Requires manual verification.',
              },
              {
                icon: Building2,
                title: 'Company Profile & Document Vault',
                desc: 'Store GST, Udyam, ISO, turnover, and past experience certificates securely in one isolated workspace.',
              },
              {
                icon: ClipboardList,
                title: 'Bid Preparation Workspace',
                desc: 'Auto-generated checklist mapping each tender requirement to required documents, source pages, and completion notes.',
              },
              {
                icon: Download,
                title: 'PDF & Excel Exports',
                desc: 'Download structured Tender Analysis PDFs and Excel requirement sheets to share with partners or management.',
              },
              {
                icon: AlertTriangle,
                title: 'Risk & Corrigendum Alerts',
                desc: 'Highlights disqualification clauses, strict EMD terms, and warns when multi-volume documents may be incomplete.',
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-6"
              >
                <feat.icon className="h-6 w-6 text-[#0D9488]" />
                <h3 className="mt-4 text-base font-semibold text-[#101827]">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#758195]">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Example Analysis Report */}
      <section id="sample-report" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
            Illustrative Example
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#101827] sm:text-3xl">
            What a BidPilot AI Report Looks Like
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#758195]">
            Sample structured output for a typical electrical supply tender. Every field is backed by
            source page references.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-[#101827] px-6 py-4 text-white">
            <div>
              <p className="text-xs text-[#55E6C1]">SAMPLE TENDER ANALYSIS</p>
              <h3 className="text-base font-semibold sm:text-lg">
                Supply & Installation of 11kV Distribution Transformers
              </h3>
            </div>
            <span className="rounded-full bg-[#18263A] px-3 py-1 text-xs font-medium text-slate-200">
              Ref: MSEDCL/T-2026/048
            </span>
          </div>

          <div className="grid gap-4 border-b border-slate-200 bg-slate-50/70 p-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs font-medium text-[#758195]">Submission Deadline</p>
              <p className="mt-1 text-sm font-semibold text-[#101827]">24 Jan 2027, 17:00 IST</p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#758195]">EMD Amount</p>
              <p className="mt-1 text-sm font-semibold text-[#101827]">₹2,50,000 (Page 4)</p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#758195]">Tender Fee</p>
              <p className="mt-1 text-sm font-semibold text-[#101827]">₹5,900 incl. GST (Page 4)</p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#758195]">Min. Annual Turnover</p>
              <p className="mt-1 text-sm font-semibold text-[#101827]">₹1.5 Crore (Last 3 FY)</p>
            </div>
          </div>

          <div className="divide-y divide-slate-200 p-6">
            {[
              {
                req: 'Valid GST Registration & PAN',
                status: 'Potentially meets',
                color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                page: 'Page 6',
              },
              {
                req: 'ISO 9001:2015 Quality Management Certificate',
                status: 'Missing information',
                color: 'bg-amber-50 text-amber-700 border-amber-200',
                page: 'Page 9',
              },
              {
                req: 'Minimum 3 years experience in 11kV transformer supply',
                status: 'Requires manual verification',
                color: 'bg-sky-50 text-sky-700 border-sky-200',
                page: 'Page 11',
              },
            ].map((row) => (
              <div
                key={row.req}
                className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-medium text-[#101827]">{row.req}</p>
                  <p className="text-xs text-[#758195]">Source: {row.page}</p>
                </div>
                <span
                  className={`inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${row.color}`}
                >
                  {row.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-y border-slate-200 bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
              Pricing
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#101827] sm:text-3xl">
              Simple Plans for Growing Indian Businesses
            </h2>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {[
              {
                name: 'Starter',
                price: '₹0',
                period: 'Free MVP Access',
                desc: 'For MSMEs exploring AI tender analysis.',
                features: [
                  'Up to 5 tender analyses / month',
                  'Company profile & document vault',
                  'Bid preparation checklist',
                  'PDF & Excel report export',
                ],
                cta: 'Get Started Free',
                highlighted: false,
              },
              {
                name: 'Growth',
                price: '₹2,499',
                period: 'per month',
                desc: 'For active contractors and GeM sellers.',
                features: [
                  'Up to 30 tender analyses / month',
                  'OCR support for scanned tenders',
                  'Priority AI extraction queue',
                  'Full requirement & risk breakdown',
                ],
                cta: 'Start Growth Plan',
                highlighted: true,
              },
              {
                name: 'Consultant',
                price: '₹6,999',
                period: 'per month',
                desc: 'For tender consultants managing multiple bids.',
                features: [
                  'Up to 100 tender analyses / month',
                  'Multi-volume tender warnings',
                  'Custom Excel & PDF exports',
                  'Dedicated support',
                ],
                cta: 'Contact Sales',
                highlighted: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col justify-between rounded-2xl border p-8 ${
                  plan.highlighted
                    ? 'border-[#101827] bg-[#101827] text-white shadow-lg'
                    : 'border-slate-200 bg-[#F5F7FA] text-[#172033]'
                }`}
              >
                <div>
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  <p
                    className={`mt-1 text-sm ${
                      plan.highlighted ? 'text-slate-300' : 'text-[#758195]'
                    }`}
                  >
                    {plan.desc}
                  </p>
                  <div className="mt-6 flex items-baseline gap-2">
                    <span className="text-3xl font-bold">{plan.price}</span>
                    <span
                      className={`text-xs ${
                        plan.highlighted ? 'text-slate-300' : 'text-[#758195]'
                      }`}
                    >
                      {plan.period}
                    </span>
                  </div>
                  <ul className="mt-6 space-y-3 text-sm">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2.5">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            plan.highlighted ? 'text-[#55E6C1]' : 'text-[#0D9488]'
                          }`}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/auth?mode=signup"
                  className={`mt-8 block rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition ${
                    plan.highlighted
                      ? 'bg-[#55E6C1] text-[#101827] hover:bg-[#43d4af]'
                      : 'bg-[#101827] text-white hover:bg-[#18263A]'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">FAQ</p>
          <h2 className="mt-2 text-2xl font-bold text-[#101827] sm:text-3xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {FAQS.map((faq, idx) => (
            <div key={faq.q} className="rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-[#101827]"
              >
                <span>{faq.q}</span>
                {openFaq === idx ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-[#758195]" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#758195]" />
                )}
              </button>
              {openFaq === idx && (
                <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-[#758195]">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-[#101827] px-4 py-12 text-slate-300 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#55E6C1]" />
              <span className="text-base font-bold text-white">BidPilot AI</span>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Understand Tenders. Prepare Smarter Bids. Built for Indian MSMEs & Contractors.
            </p>
          </div>
          <p className="max-w-md text-xs text-slate-400">
            Disclaimer: BidPilot AI is a tender understanding and preparation assistant. Users must
            review and verify all extracted requirements and bid documents before submission.
          </p>
        </div>
      </footer>
    </div>
  );
};
