import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#121010]">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-[-0.04em] text-[#121010] sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-xs text-[#6b6b6b] sm:text-sm">
            Last updated: December 30, 2026
          </p>
        </div>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-[#4a4a4a]">
          <section>
            <h2 className="text-lg font-semibold text-[#121010]">1. Information We Collect</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong className="text-[#121010]">Account information:</strong> Name, email address,
                and authentication records managed via Supabase Auth.
              </li>
              <li>
                <strong className="text-[#121010]">Workspace &amp; CRM data:</strong> Brand settings,
                leads, contacts, enquiries, notes, and follow-up tasks you add or import.
              </li>
              <li>
                <strong className="text-[#121010]">Connected social accounts:</strong> When you
                authorize X or TikTok via OAuth 2.0, we store your provider account ID, handle or
                display name, profile URL, and OAuth tokens required to maintain that connection.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#121010]">2. How We Use Information</h2>
            <p className="mt-2">
              We use collected information strictly to authenticate you, isolate your brand workspaces,
              display connected account status, and operate the CRM features you request. We do not sell
              your data, redistribute social platform data, or use connected platform data to train AI models.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#121010]">3. Data Storage &amp; Security</h2>
            <p className="mt-2">
              Application data and OAuth tokens are stored in PostgreSQL (Supabase) protected by Row
              Level Security (RLS) so each user can only access their own records. Connections are
              served over HTTPS/TLS.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#121010]">4. Third-Party Services</h2>
            <p className="mt-2">
              Smart CRM relies on infrastructure providers such as Vercel (hosting), Supabase (database
              and authentication), and Formspree (contact form delivery), as well as any social platforms
              you explicitly connect (such as X and TikTok).
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#121010]">5. Disconnecting &amp; Deletion</h2>
            <p className="mt-2">
              You can disconnect any linked social account from{' '}
              <span className="font-medium text-[#121010]">/dashboard/connections</span> at any time,
              which clears stored access and refresh tokens for that connection. To request deletion of
              your account or workspace data, contact us below.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#121010]">6. Contact</h2>
            <p className="mt-2">
              For privacy inquiries or data deletion requests, email{' '}
              <a
                href="mailto:hello@godfredgodwinconsults.com"
                className="font-semibold text-[#196d5b] hover:underline"
              >
                hello@godfredgodwinconsults.com
              </a>{' '}
              or submit a note on our{' '}
              <Link href="/contact" className="font-semibold text-[#196d5b] hover:underline">
                contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
