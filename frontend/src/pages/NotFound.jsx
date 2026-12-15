import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowLeft, Compass } from 'lucide-react';

const NotFound = () => {
  useEffect(() => {
    const previous = document.title;
    document.title = 'Page not found - FlowAI';
    return () => { document.title = previous; };
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--paper)] px-4 text-center text-[var(--ink)]">
      <div className="panel w-full max-w-md p-8 md:p-10">
        <span className="brand-mark mx-auto mb-5"><Activity size={18} /></span>
        <Compass className="mx-auto mb-3 text-[var(--sage-dark)]" size={28} />
        <p className="eyebrow">404</p>
        <h1 className="page-title">This page went missing.</h1>
        <p className="page-subtitle">
          The link may be old, or the address may have a typo.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/" className="button-primary">
            <ArrowLeft size={15} /> Back to FlowAI
          </Link>
          <Link to="/login" className="button-secondary">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
