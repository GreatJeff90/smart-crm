import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export default function TermsPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#121010]">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-[-0.04em] text-[#121010] sm:text-5xl">
            Terms of Service
          </h1>
          <p className="mt-3 text-xs text-[#6b6b6b] sm:text-sm">
            Last updated: December 30, 2026
          </p>
        </div>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-[#4a4a4a]">
          <section>
            <h2 className="text-lg font-semibold text-[#121010]">1. Acceptance of Terms</h2>
            <p className="mt-2">
              By accessing or using Smart CRM (&ldquo;the Service&rdquo;) at{' '}
              <span className="font-medium text-[#121010]">smartcrm.godfredgodwinconsults.com</span>,
              you agree to be bound by these Terms of Service. If you do not agree, do not use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#121010]">2. Description of the Service</h2>
            <p className="mt-2">
              Smart CRM is a multi-brand customer relationship management platform that helps workspace
              owners organize leads, contacts, opportunities, follow-up tasks, and authorized social media
              integrations (such as X and TikTok) in one dashboard.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#121010]">3. Accounts &amp; Security</h2>
            <p className="mt-2">
              You are responsible for maintaining the confidentiality of your login credentials and for
              all activity occurring under your account. You must provide accurate information when creating
              your account and notify us promptly if you suspect unauthorized access.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#121010]">4. Connected Third-Party Platforms</h2>
            <p className="mt-2">
              When you choose to connect an external platform (including X or TikTok) through OAuth, you
              authorize Smart CRM to access only the permissions you approve during authorization. Your use
              of connected platforms remains subject to each provider&apos;s own terms and policies. You
              may disconnect an integration at any time from your Connections page.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#121010]">5. Acceptable Use</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>Do not use the Service for unlawful, abusive, or unsolicited bulk messaging.</li>
              <li>Do not attempt to scrape restricted platform data or bypass third-party API limits.</li>
              <li>Do not interfere with, reverse engineer, or disrupt the security or availability of the Service.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#121010]">6. Data Ownership</h2>
            <p className="mt-2">
              You retain ownership of the CRM records, notes, and brand data you enter into your workspace.
              We process that data solely to provide and maintain the Service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#121010]">7. Changes &amp; Contact</h2>
            <p className="mt-2">
              We may update these Terms as the Service evolves. Questions about these Terms can be sent to{' '}
              <a
                href="mailto:hello@godfredgodwinconsults.com"
                className="font-semibold text-[#196d5b] hover:underline"
              >
                hello@godfredgodwinconsults.com
              </a>{' '}
              or via our{' '}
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
