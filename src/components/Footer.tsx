import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';

export function Footer() {
  return (
    <footer className="bg-[#0e0b0b] text-[#a6a2a2]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr_1.4fr]">
          <div>
            <Logo size={30} inverted />
            <p className="mt-3 max-w-[220px] text-xs leading-relaxed text-[#7d7979]">
              Streamline your multi-brand workflow, manage leads, and close every follow-up.
            </p>
          </div>

          <div className="text-xs">
            <h3 className="mb-3 font-semibold text-white">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="hover:text-white">Home</Link></li>
              <li><Link href="/dashboard" className="hover:text-white">Dashboard</Link></li>
              <li><Link href="/dashboard/leads" className="hover:text-white">Leads</Link></li>
              <li><Link href="/dashboard/contacts" className="hover:text-white">Contacts</Link></li>
            </ul>
          </div>

          <div className="text-xs">
            <h3 className="mb-3 font-semibold text-white">Workspace</h3>
            <ul className="space-y-2">
              <li><Link href="/dashboard/pipeline" className="hover:text-white">Pipeline</Link></li>
              <li><Link href="/dashboard/tasks" className="hover:text-white">Tasks</Link></li>
              <li><Link href="/dashboard/forms" className="hover:text-white">Lead Forms</Link></li>
              <li><Link href="/dashboard/reports" className="hover:text-white">Reports</Link></li>
            </ul>
          </div>

          <div className="text-xs">
            <h3 className="mb-3 font-semibold text-white">Settings</h3>
            <ul className="space-y-2">
              <li><Link href="/dashboard/connections" className="hover:text-white">Connections</Link></li>
              <li><Link href="/dashboard/automations" className="hover:text-white">Automations</Link></li>
              <li><Link href="/dashboard/profile" className="hover:text-white">Owner Profile</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            </ul>
          </div>

          <div className="text-xs">
            <h3 className="mb-3 font-semibold text-white">
              Stay updated with our latest news and tips!
            </h3>
            <form className="flex items-center gap-2 rounded-full bg-white p-1 pl-4">
              <input
                type="email"
                placeholder="Enter your email"
                aria-label="Email address"
                className="min-w-0 flex-1 bg-transparent text-xs text-[#121010] outline-none placeholder:text-[#999]"
              />
              <button
                type="button"
                className="shrink-0 rounded-full bg-[#8d79ff] px-4 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#7b66f5]"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-6 text-[11px] text-[#6d6969]">
          <span>© 2026 Smart CRM. All rights reserved.</span>
          <span>Multi-brand CRM · Local preview v1.0</span>
        </div>
      </div>
    </footer>
  );
}
