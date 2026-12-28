'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, Globe, MessageCircle, Minus, Plus, Share2, Star } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const PLATFORM_ICONS = [
  { name: 'Facebook', Icon: MessageCircle, bg: 'bg-[#1877f2]' },
  { name: 'Instagram', Icon: Share2, bg: 'bg-[#e1306c]' },
  { name: 'LinkedIn', Icon: Briefcase, bg: 'bg-[#0a66c2]' },
  { name: 'X / Social', Icon: Share2, bg: 'bg-[#121010]' },
  { name: 'Forms', Icon: Globe, bg: 'bg-[#196d5b]' },
];

const TESTIMONIALS = [
  {
    quote:
      "Smart CRM's real-time updates and clean interface make multi-brand lead tracking simple and efficient.",
    name: 'Jack Ray',
    role: 'Social Media',
  },
  {
    quote:
      'Our workflow stays aligned with Smart CRM’s easy-to-use pipeline and follow-up task system.',
    name: 'Sarah M',
    role: 'Code Crafters',
  },
  {
    quote:
      'Smart CRM makes brand management seamless with clear stage tracking and instant exports.',
    name: 'Noah Lee',
    role: 'Optimization Experts',
  },
];

const FAQS = [
  {
    q: 'Is Smart CRM safe to use across all of my brand workspaces?',
    a: 'Yes. Every brand workspace has its own isolated contacts, enquiries, pipeline stages, tasks, and audit log.',
  },
  {
    q: 'How can Smart CRM help me follow up faster?',
    a: 'Every captured lead can automatically schedule a next-business-day follow-up task inside that brand’s working hours.',
  },
  {
    q: 'Do I need a backend or website to start using Smart CRM?',
    a: 'No. Local preview mode runs right in your browser with JSON backup and restore built into Settings.',
  },
  {
    q: 'How does Smart CRM handle duplicate leads?',
    a: 'When an enquiry matches multiple existing contacts by email or phone, it is queued into Duplicate review so you can link or dismiss it safely.',
  },
  {
    q: 'Can I export my contacts and workspace data?',
    a: 'Yes. Contacts export as formula-safe CSV files, and your entire multi-brand workspace exports as a single JSON backup.',
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const VIEWPORT = { once: true, amount: 0.2 } as const;

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#121010]">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-12 pt-12 text-center sm:px-6 sm:pt-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-[-0.04em] text-[#121010] sm:text-6xl sm:leading-[1.06]">
              Smart CRM <span className="font-serif italic font-normal">ideas to action</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#6b6b6b] sm:text-base">
              Capture enquiries, isolate every brand workspace, move deals through clear stages,
              and keep every follow-up searchable in one place.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
            className="mt-7 flex flex-col items-center justify-center gap-4"
          >
            <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/dashboard"
                className="inline-block rounded-full bg-[#121010] px-7 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#2a2727]"
              >
                Open Smart CRM
              </Link>
            </motion.div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs text-[#53686f]">
              <div className="flex -space-x-1.5">
                {PLATFORM_ICONS.map(({ name, Icon, bg }) => (
                  <span
                    key={name}
                    title={name}
                    className={`grid h-7 w-7 place-items-center rounded-full text-white ring-2 ring-white ${bg}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                ))}
              </div>
              <span className="font-medium text-[#121010]">Manage multiple platforms</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.18, ease: EASE }}
            className="mx-auto mt-8 flex max-w-xl justify-center"
          >
            <img
              src="/hero.png"
              alt="Smart CRM workspace illustration"
              className="h-auto w-full max-w-[460px] object-contain"
            />
          </motion.div>

          {/* Stacked-card split showcase */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="mx-auto mt-14 grid max-w-4xl grid-cols-1 items-center gap-8 text-left sm:gap-12 md:grid-cols-[260px_minmax(0,1fr)]"
          >
            <div className="relative mx-auto w-full max-w-[240px] pt-4 md:mx-0">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="mx-3 h-4 rounded-t-2xl bg-[#d6c9ff]"
              />
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="mx-1.5 -mt-1.5 h-4 rounded-t-2xl bg-[#f5d351]"
              />
              <motion.div
                whileHover={{ y: -5, transition: { duration: 0.22, ease: EASE } }}
                className="-mt-1.5 flex h-56 flex-col justify-between rounded-3xl bg-[#a5eb78] p-6 text-[#1f3314] shadow-sm"
              >
                <span className="text-3xl font-light leading-none text-[#2f5e1c]" aria-hidden="true">
                  ∞
                </span>
                <div className="text-2xl font-medium leading-[1.15] tracking-[-0.02em]">
                  Create
                  <br />
                  Clean
                  <br />
                  Pipelines
                </div>
              </motion.div>
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl font-medium tracking-[-0.03em] text-[#1f3314] sm:text-4xl">
                A Smarter Way to
                <br />
                Close Every Lead
              </h2>
              <p className="max-w-md text-xs leading-relaxed text-[#6b6b6b] sm:text-sm">
                Easily track enquiries across brands, stay consistent with next-business-day
                follow-ups, and turn scattered DMs into a calm pipeline.
              </p>
            </div>
          </motion.div>
        </section>

        {/* Features Bento */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="text-center"
          >
            <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
              Everything you need, at one place!
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-xs text-[#6b6b6b] sm:text-sm">
              We understand the importance of keeping multiple brands clean and organized.
              Manage every enquiry, contact, and follow-up from one calm workspace.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2"
          >
            <motion.div
              variants={fadeUp}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="rounded-3xl border border-black/5 bg-[#f7f7f7] p-7 transition-shadow hover:shadow-md sm:p-8"
            >
              <h3 className="text-xl font-bold">Brand Studio: Your Workspace, Your Style</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#6b6b6b] sm:text-sm">
                Take control of every brand’s currency, timezone, working hours, and custom
                pipeline stages without mixing a single record.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {['NGN', 'USD', 'GBP', 'Africa/Lagos', 'Auto follow-up'].map((pill) => (
                  <span key={pill} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#333] shadow-sm">
                    {pill}
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.div
              variants={fadeUp}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="rounded-3xl border border-black/5 bg-[#f7f7f7] p-7 transition-shadow hover:shadow-md sm:p-8"
            >
              <h3 className="text-xl font-bold">Seamlessly connect the platforms you use</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#6b6b6b] sm:text-sm">
                Track UTM-tagged lead form links and save connector mapping plans for
                Facebook, Instagram, TikTok, LinkedIn, and X.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {['Facebook', 'Instagram', 'TikTok', 'LinkedIn', 'X'].map((p) => (
                  <span key={p} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#333] shadow-sm">
                    {p}
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.div
              variants={fadeUp}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="rounded-3xl border border-black/5 bg-[#f7f7f7] p-7 transition-shadow hover:shadow-md sm:p-8"
            >
              <h3 className="text-xl font-bold">Dashboard & Analytics Hub</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#6b6b6b] sm:text-sm">
                Monitor open opportunities, win rates by currency, overdue tasks, and recent
                activity across your active brand.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-2">
                {['New', 'Qualified', 'Won'].map((s, i) => (
                  <div key={s} className="rounded-xl bg-white p-3 text-center shadow-sm">
                    <div className="text-lg font-bold text-[#121010]">{i + 2}</div>
                    <div className="text-[11px] text-[#6b6b6b]">{s}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              variants={fadeUp}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="flex flex-col justify-between rounded-3xl bg-[#121010] p-7 text-white transition-shadow hover:shadow-md sm:p-8"
            >
              <div className="text-5xl font-bold text-[#f5d351]">%</div>
              <div className="mt-6">
                <div className="text-sm font-semibold">Faster follow-up workflow</div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#a6a2a2]">
                  Capture a lead once and automatically queue the contact, pipeline deal,
                  and next-business-day task—with zero clutter.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* 3 Easy Steps */}
        <section id="steps" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="text-center"
          >
            <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
              Run your CRM in just 3 easy steps
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2"
          >
            <motion.div
              variants={fadeUp}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="rounded-3xl bg-[#8d79ff] p-7 text-white transition-shadow hover:shadow-md sm:p-8"
            >
              <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold">Step 1</span>
              <h3 className="mt-4 text-2xl font-bold">Set up & manage your brand workspaces</h3>
              <p className="mt-2 text-xs leading-relaxed text-white/85 sm:text-sm">
                Create isolated brands with their own currency, timezone, working hours, and custom pipeline stages.
              </p>
            </motion.div>

            <motion.div
              variants={fadeUp}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="rounded-3xl bg-[#f5d351] p-7 text-[#121010] transition-shadow hover:shadow-md sm:p-8"
            >
              <span className="rounded-full bg-black/10 px-3 py-1 text-[11px] font-semibold">Step 2</span>
              <h3 className="mt-4 text-2xl font-bold">Capture & deduplicate every enquiry</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#3d3515] sm:text-sm">
                Log leads manually or via UTM forms, review possible duplicates, and keep contacts clean.
              </p>
            </motion.div>

            <motion.div
              variants={fadeUp}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="rounded-3xl bg-[#d6f19b] p-7 text-[#121010] transition-shadow hover:shadow-md sm:p-8 md:col-span-2"
            >
              <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                <div className="max-w-xl">
                  <span className="rounded-full bg-black/10 px-3 py-1 text-[11px] font-semibold">Step 3</span>
                  <h3 className="mt-4 text-2xl font-bold">Share, monitor & close deals</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#2c3b14] sm:text-sm">
                    Move deals across Kanban or list views, complete follow-up tasks, and export CSV or JSON backups anytime.
                  </p>
                </div>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    href="/dashboard"
                    className="inline-block shrink-0 rounded-full bg-[#121010] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#2a2727]"
                  >
                    Get Started Free
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* Testimonials */}
        <section id="testimonials" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="mb-8 flex flex-wrap items-end justify-between gap-4"
          >
            <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
              What our users say
            </h2>
            <div className="flex items-center gap-1 text-xs font-medium text-[#555]">
              <Star className="h-4 w-4 fill-[#f5d351] text-[#f5d351]" />
              Trusted by solo founders & studios
            </div>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="grid grid-cols-1 gap-4 md:grid-cols-3"
          >
            {TESTIMONIALS.map((t) => (
              <motion.article
                key={t.name}
                variants={fadeUp}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="rounded-2xl bg-[#121010] p-6 text-white transition-shadow hover:shadow-lg"
              >
                <div className="mb-4 flex gap-1 text-[#f5d351]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-xs leading-relaxed text-[#dcd9d9] sm:text-sm">“{t.quote}”</p>
                <div className="mt-6 text-xs">
                  <div className="font-semibold text-white">{t.name}</div>
                  <div className="text-[#8a8686]">{t.role}</div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </section>

        {/* Highlight Banner */}
        <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            whileHover={{ y: -3, transition: { duration: 0.2 } }}
            className="rounded-3xl bg-[#8d79ff] p-7 text-white transition-shadow hover:shadow-lg sm:p-10"
          >
            <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
              Built for Multi-Brand Speed
            </h2>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-white/85 sm:text-sm">
              Start immediately in browser storage with mobile-first floating navigation, then
              plug in your live backend auth and social webhooks whenever you are ready.
            </p>
          </motion.div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]"
          >
            <div>
              <h2 className="text-3xl font-bold tracking-[-0.03em] text-[#121010] sm:text-4xl">
                Frequently asked questions
              </h2>
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#6b6b6b] sm:text-sm">
                For any unanswered questions, check the Settings workspace or{' '}
                <Link href="/contact" className="font-semibold text-[#121010] underline">
                  reach out directly
                </Link>
                .
              </p>
            </div>

            <div className="divide-y divide-black/10">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="py-5 first:pt-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 text-left text-sm font-semibold text-[#121010] transition-colors hover:text-[#196d5b]"
                    >
                      <span>{item.q}</span>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="shrink-0"
                      >
                        {isOpen ? (
                          <Minus className="h-4 w-4 text-[#121010]" />
                        ) : (
                          <Plus className="h-4 w-4 text-[#6b6b6b]" />
                        )}
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <p className="mt-2.5 text-xs leading-relaxed text-[#6b6b6b] sm:text-sm">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#f5d351] p-8 text-[#121010] sm:p-12 md:flex-row md:items-center"
          >
            <div className="max-w-xl">
              <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                Build your personal brand CRM which is owned by you!
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#3d3515] sm:text-sm">
                Everything you need to capture leads, track follow-ups, and stay on top of every brand.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Link
                  href="/dashboard"
                  className="inline-block rounded-full bg-[#121010] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#2a2727]"
                >
                  Open Dashboard
                </Link>
              </motion.div>
              <Link href="/contact" className="text-xs font-semibold text-[#121010] hover:underline">
                Contact us
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
