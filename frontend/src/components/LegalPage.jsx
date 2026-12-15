import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowLeft } from 'lucide-react';

const LegalPage = ({ title, updated, children }) => {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} - FlowAI`;
    return () => { document.title = previous; };
  }, [title]);

  return (
    <div className="min-h-screen bg-[var(--paper)] px-4 py-10 text-[var(--ink)]">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link to="/" className="brand-lockup" aria-label="FlowAI home">
            <span className="brand-mark"><Activity size={18} /></span>
            <span className="brand-name">FlowAI</span>
          </Link>
          <Link to="/" className="button-secondary">
            <ArrowLeft size={15} /> Back to app
          </Link>
        </header>

        <main className="panel p-6 md:p-10">
          <p className="eyebrow">Legal</p>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">Last updated: {updated}</p>

          <div className="mt-8 space-y-7 text-sm leading-7 text-[var(--muted)]">
            {children}
          </div>
        </main>

        <nav className="mt-6 flex items-center justify-between gap-4 text-sm text-[var(--muted)]">
          <div className="flex gap-4">
            <Link to="/privacy" className="hover:underline">Privacy Policy</Link>
            <Link to="/terms" className="hover:underline">Terms of Service</Link>
          </div>
          <span>FlowAI</span>
        </nav>
      </div>
    </div>
  );
};

export const LegalSection = ({ title, children }) => (
  <section>
    <h2 className="mb-2 text-base font-semibold text-[var(--ink)]">{title}</h2>
    <div className="space-y-2">{children}</div>
  </section>
);

export default LegalPage;
