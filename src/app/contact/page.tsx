'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Mail, MapPin, Send } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const EASE = [0.22, 1, 0.36, 1] as const;
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xeaknbzy';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General enquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          message: message.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        const msg =
          data?.errors?.map((item: { message?: string }) => item.message).join(', ') ||
          'Could not send your message. Please try again.';
        setError(msg);
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
    } catch {
      setError('Network error while sending your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#121010]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="max-w-2xl"
        >
          <h1 className="text-4xl font-bold tracking-[-0.04em] text-[#121010] sm:text-5xl">
            Let&apos;s talk about your workflow.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#6b6b6b] sm:text-base">
            Questions about setting up multiple brands, connecting social lead forms, or moving
            from local preview to a live backend? Send a note and we&apos;ll get back to you.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.85fr)]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: EASE }}
            className="rounded-3xl border border-black/5 bg-[#f7f7f7] p-6 sm:p-8"
          >
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="flex flex-col items-start py-8"
              >
                <CheckCircle2 className="h-10 w-10 text-[#196d5b]" />
                <h2 className="mt-4 text-2xl font-bold tracking-[-0.02em]">Message received</h2>
                <p className="mt-2 max-w-md text-sm text-[#6b6b6b]">
                  Thanks, <strong className="text-[#121010]">{name}</strong>. We received your{' '}
                  {topic.toLowerCase()} note and will reply to{' '}
                  <strong className="text-[#121010]">{email}</strong>.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setName('');
                      setEmail('');
                      setMessage('');
                      setError(null);
                      setSubmitted(false);
                    }}
                    className="rounded-full bg-[#121010] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2a2727]"
                  >
                    Send another message
                  </button>
                  <Link
                    href="/dashboard"
                    className="rounded-full border border-black/10 bg-white px-5 py-2.5 text-xs font-semibold text-[#121010] transition-colors hover:bg-[#f0f0f0]"
                  >
                    Open Dashboard
                  </Link>
                </div>
              </motion.div>
            ) : (
              <form
                action={FORMSPREE_ENDPOINT}
                method="POST"
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-xs font-medium text-[#4a4a4a]">
                    Full name
                    <input
                      type="text"
                      name="name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="min-h-11 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-[#121010] outline-none transition-colors focus:border-[#8d79ff]"
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-medium text-[#4a4a4a]">
                    Email address
                    <input
                      type="email"
                      name="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="min-h-11 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-[#121010] outline-none transition-colors focus:border-[#8d79ff]"
                    />
                  </label>
                </div>

                <label className="grid gap-1.5 text-xs font-medium text-[#4a4a4a]">
                  Topic
                  <select
                    name="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="min-h-11 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-[#121010] outline-none transition-colors focus:border-[#8d79ff]"
                  >
                    <option>General enquiry</option>
                    <option>Multi-brand setup</option>
                    <option>Social & form integrations</option>
                    <option>Backend API handoff</option>
                  </select>
                </label>

                <label className="grid gap-1.5 text-xs font-medium text-[#4a4a4a]">
                  Message
                  <textarea
                    name="message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us what you're building or what you need help with..."
                    className="rounded-xl border border-black/10 bg-white px-3.5 py-3 text-sm text-[#121010] outline-none transition-colors focus:border-[#8d79ff]"
                  />
                </label>

                <motion.button
                  whileHover={{ y: -1, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#f5d351] px-7 py-3 text-xs font-semibold text-[#121010] transition-colors hover:bg-[#ebca43] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? 'Sending...' : 'Send message'}
                </motion.button>
              </form>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: EASE }}
            className="flex flex-col gap-4"
          >
            <div className="rounded-3xl bg-[#121010] p-6 text-white sm:p-7">
              <Mail className="h-5 w-5 text-[#f5d351]" />
              <h2 className="mt-4 text-sm font-semibold">Email</h2>
              <p className="mt-1 text-xs text-[#a6a2a2]">hello@godfredgodwinconsults.com</p>
            </div>

            <div className="rounded-3xl bg-[#8d79ff] p-6 text-white sm:p-7">
              <Clock className="h-5 w-5 text-[#d6f19b]" />
              <h2 className="mt-4 text-sm font-semibold">Response window</h2>
              <p className="mt-1 text-xs text-white/85">Monday – Friday, 9:00 AM – 5:00 PM WAT</p>
            </div>

            <div className="rounded-3xl bg-[#d6f19b] p-6 text-[#121010] sm:p-7">
              <MapPin className="h-5 w-5 text-[#121010]" />
              <h2 className="mt-4 text-sm font-semibold">Location</h2>
              <p className="mt-1 text-xs text-[#2c3b14]">Port-Harcourt, Nigeria</p>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}