import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowLeft, Compass, Home } from 'lucide-react';

const NotFound = () => {
  useEffect(() => {
    const previous = document.title;
    document.title = 'Page not found - FlowAI';
    return () => { document.title = previous; };
  }, []);

  return (
    <div className="notfound-shell">
      <div className="notfound-orbit" aria-hidden="true">
        <span className="notfound-dot notfound-dot-a" />
        <span className="notfound-dot notfound-dot-b" />
        <span className="notfound-dot notfound-dot-c" />
        <span className="notfound-glyph"><Compass size={34} /></span>
      </div>

      <div className="panel notfound-card">
        <span className="brand-mark mx-auto mb-5"><Activity size={18} /></span>
        <p className="eyebrow">Error 404</p>
        <h1 className="page-title">This page went missing.</h1>
        <p className="page-subtitle">
          The link may be old, or the address may have a typo. Your money is safe where you left it.
        </p>
        <div className="notfound-actions">
          <Link to="/" className="button-primary">
            <Home size={15} /> Back to FlowAI
          </Link>
          <Link to="/login" className="button-secondary">
            <ArrowLeft size={15} /> Sign in
          </Link>
        </div>
        <div className="notfound-links">
          <Link to="/privacy">Privacy</Link>
          <span aria-hidden="true">·</span>
          <Link to="/terms">Terms</Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
