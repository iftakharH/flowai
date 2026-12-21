import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error("CRITICAL: Failed to find #root element. DOM may be empty.");
} else {
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch((error) => console.error('FlowAI: service worker failed', error)));
  }
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <AuthProvider>
        <App />
        <Toaster
          position="top-right"
          gutter={10}
          toastOptions={{
            duration: 3200,
            style: {
              background: 'var(--surface)',
              color: 'var(--ink)',
              border: '1px solid var(--line)',
              borderRadius: '0.9rem',
              boxShadow: '0 14px 34px rgba(23, 32, 29, 0.16)',
              padding: '0.7rem 0.95rem',
              fontSize: '0.875rem',
              fontWeight: 500,
            },
            success: { iconTheme: { primary: '#657b67', secondary: '#ffffff' } },
            error: { iconTheme: { primary: '#c97958', secondary: '#ffffff' } },
          }}
        />
      </AuthProvider>
    </React.StrictMode>,
  );
}
