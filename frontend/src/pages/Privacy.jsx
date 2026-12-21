import React from 'react';
import { Link } from 'react-router-dom';
import LegalPage, { LegalSection } from '../components/LegalPage';

const SUPPORT_URL = 'https://github.com/iftakharH/flowai/issues';

const Privacy = () => (
  <LegalPage title="Privacy Policy" updated="December 16, 2026">
    <LegalSection title="Overview">
      <p>
        FlowAI is a personal finance tracker. This policy explains what information the app
        stores, why, and the choices you have. We keep the product deliberately simple:
        no bank connections, no advertising, and no selling of your data.
      </p>
    </LegalSection>

    <LegalSection title="What we collect">
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong className="text-[var(--ink)]">Account details</strong> — your email address,
          and the display name and profile photo (if provided) from email sign-up or Google
          sign-in. Authentication is handled by Google Firebase.
        </li>
        <li>
          <strong className="text-[var(--ink)]">Financial entries you choose to add</strong> —
          transactions, budgets, goals, accounts, tracked subscriptions, and preferences such
          as currency, categories, and theme. This data is stored in a MongoDB Atlas database
          linked to your account.
        </li>
        <li>
          <strong className="text-[var(--ink)]">Technical data</strong> — the browser keeps a
          short-lived sign-in token in session storage; the API processes your IP address
          briefly for abuse prevention and records server errors without your password or
          sign-in token.
        </li>
      </ul>
      <p>
        We do not collect bank credentials, card numbers, or precise location, and we do not
        use third-party advertising or analytics trackers.
      </p>
    </LegalSection>

    <LegalSection title="How we use your information">
      <p>
        Your data is used only to run the service: authenticating you, displaying your
        transactions and budgets, and computing insights such as safe-to-spend, weekly recap,
        recurring-charge detection, and reports. Calculations happen on the server for your
        account only.
      </p>
    </LegalSection>

    <LegalSection title="Service providers">
      <p>FlowAI relies on the following processors to operate:</p>
      <ul className="list-disc space-y-2 pl-5">
        <li>Google Firebase — account authentication</li>
        <li>MongoDB Atlas — database hosting</li>
        <li>Render — API hosting</li>
        <li>Vercel — web app hosting</li>
        <li>Stripe — payment processing, only if you choose a paid plan</li>
      </ul>
      <p>
        We do not share your financial entries with these providers beyond what is needed to
        host and operate the service. Payments, when enabled, are handled by Stripe; card
        details never reach our servers.
      </p>
    </LegalSection>

    <LegalSection title="Retention and deletion">
      <p>
        Your data stays while your account exists. You can download a copy at any time from
        Settings using Export JSON or Export CSV. You can permanently delete your account and
        every stored transaction, budget, goal, account, and setting yourself at any time:
        Settings {'\u2192'} Delete account. You may also open a request at{' '}
        <a href={SUPPORT_URL} className="underline" target="_blank" rel="noreferrer">
          github.com/iftakharH/flowai/issues
        </a>{' '}
        from the email address associated with your account.
      </p>
    </LegalSection>

    <LegalSection title="Security">
      <p>
        Traffic is encrypted in transit (HTTPS). Access to stored data is limited to the
        service infrastructure, and API requests require a verified sign-in token. No system
        is perfectly secure; use a strong, unique password and keep your email account
        protected.
      </p>
    </LegalSection>

    <LegalSection title="Children">
      <p>
        FlowAI is not directed to children under 13 (or the minimum age required in your
        country). Do not create an account if you are below that age.
      </p>
    </LegalSection>

    <LegalSection title="Changes">
      <p>
        If this policy changes, the updated date at the top of this page will change and
        material changes will be noted in the app. Continued use after an update means you
        accept the revised policy.
      </p>
    </LegalSection>

    <LegalSection title="Contact">
      <p>
        Questions or privacy requests:{' '}
        <a href={SUPPORT_URL} className="underline" target="_blank" rel="noreferrer">
          github.com/iftakharH/flowai/issues
        </a>
        . See also our <Link to="/terms" className="underline">Terms of Service</Link>.
      </p>
    </LegalSection>
  </LegalPage>
);

export default Privacy;
