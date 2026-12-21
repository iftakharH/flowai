import React from 'react';
import { Link } from 'react-router-dom';
import LegalPage, { LegalSection } from '../components/LegalPage';

const SUPPORT_URL = 'https://github.com/iftakharH/flowai/issues';

const Terms = () => (
  <LegalPage title="Terms of Service" updated="December 16, 2026">
    <LegalSection title="Acceptance">
      <p>
        By creating an account or using FlowAI, you agree to these terms and to our{' '}
        <Link to="/privacy" className="underline">Privacy Policy</Link>. If you do not agree,
        do not use the service.
      </p>
    </LegalSection>

    <LegalSection title="The service">
      <p>
        FlowAI is a personal finance tracking tool that helps you record income and spending,
        set budgets and goals, and view summaries and signals based on the information you
        enter.
      </p>
      <p>
        <strong className="text-[var(--ink)]">FlowAI is not financial advice.</strong> Insights
        such as safe-to-spend, forecasts, and affordability checks are estimates calculated
        from your entries. They may be incomplete or wrong. You are responsible for your
        financial decisions.
      </p>
    </LegalSection>

    <LegalSection title="Your account">
      <p>
        You must provide accurate sign-up information and keep your password secure. You are
        responsible for activity under your account. Tell us through the support link below if
        you believe your account has been compromised.
      </p>
    </LegalSection>

    <LegalSection title="Acceptable use">
      <ul className="list-disc space-y-2 pl-5">
        <li>Do not use FlowAI for unlawful, fraudulent, or harmful purposes.</li>
        <li>Do not attempt to access another user&apos;s data or probe, overload, or disrupt the service.</li>
        <li>Do not scrape, resell, or automate access to the service without permission.</li>
      </ul>
    </LegalSection>

    <LegalSection title="Your data">
      <p>
        You own the financial entries and other content you submit. You grant FlowAI permission
        to store and process that content solely to provide the service to you. You can export
        your data as JSON or CSV from Settings at any time.
      </p>
    </LegalSection>

    <LegalSection title="Plans and billing">
      <p>
        FlowAI offers a free plan. A paid Pro plan may be offered through Stripe. Where paid
        plans are available, prices and features are shown in the app before you purchase.
        Subscriptions renew until cancelled, and you can manage or cancel through the billing
        portal. Payment card details are handled by Stripe and are never stored by FlowAI.
      </p>
    </LegalSection>

    <LegalSection title="Availability and changes">
      <p>
        The service is provided on an as-is, as-available basis. Features may change, be
        updated, or be unavailable from time to time, including for maintenance or hosting
        limits. We do not promise uninterrupted or error-free operation.
      </p>
    </LegalSection>

    <LegalSection title="Disclaimers and limitation of liability">
      <p>
        To the fullest extent permitted by law, FlowAI is provided without warranties of any
        kind, and we are not liable for indirect, incidental, or consequential losses, lost
        data, or financial decisions made using the app. Keep your own backups of important
        records using the export tools.
      </p>
    </LegalSection>

    <LegalSection title="Termination">
      <p>
        You may stop using FlowAI at any time and delete your account yourself from Settings
        (Delete account), which removes your sign-in and stored data. We may suspend or remove
        accounts that violate these terms or put the service or its users at risk.
      </p>
    </LegalSection>

    <LegalSection title="Changes to these terms">
      <p>
        We may update these terms; the date at the top of this page will change. Continued use
        after an update means you accept the revised terms.
      </p>
    </LegalSection>

    <LegalSection title="Contact">
      <p>
        Questions about these terms:{' '}
        <a href={SUPPORT_URL} className="underline" target="_blank" rel="noreferrer">
          github.com/iftakharH/flowai/issues
        </a>
        .
      </p>
    </LegalSection>
  </LegalPage>
);

export default Terms;
