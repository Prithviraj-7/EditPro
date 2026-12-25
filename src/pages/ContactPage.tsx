import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import type { AdPlacementConfig } from '../../shared/types';
import { AdSlot } from '../components/ui/AdSlot';
import { api } from '../lib/api';

interface ContactPageProps {
  ads: AdPlacementConfig[];
  onNavigate: (path: string) => void;
}

const SERVICES = [
  'Video Editing',
  'YouTube Thumbnail Design',
  'UGC Advertisement Cut',
  'Social Media Creative Kit',
  'General Question / Collaboration',
];

const BUDGETS = [
  'Not specified',
  'Small single deliverable',
  'Monthly creator package',
  'Campaign bundle',
];

export function ContactPage({ ads, onNavigate }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(SERVICES[0]!);
  const [budget, setBudget] = useState(BUDGETS[0]!);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot spam trap
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmittedMsg('');

    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please include at least a brief description of your project (10+ characters).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitContact({
        name: name.trim(),
        email: email.trim(),
        service,
        budget,
        message: message.trim(),
        website,
      });
      setSubmittedMsg(res.message);
      setName('');
      setEmail('');
      setMessage('');
      setService(SERVICES[0]!);
      setBudget(BUDGETS[0]!);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send your message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-8">
          <div>
            <p className="text-sm text-[#38BDF8]">Contact Us</p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Let’s Talk About Your Next Edit.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#94A3B8]">
              Use the form to share your video format, thumbnail needs, or campaign timeline. Messages are validated on the server and reviewed directly inside the EditPro workspace.
            </p>
          </div>

          <div className="space-y-4 border-t border-[#1E212B] pt-8 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5CF6]" aria-hidden="true" />
              <div>
                <p className="font-medium text-white">Direct Inquiries</p>
                <p className="mt-0.5 text-[#94A3B8]">asusinhaasusinha898@gmail.com</p>
              </div>
            </div>
            <div className="space-y-1 text-[#94A3B8]">
              <p className="font-medium text-white">Typical Response Window</p>
              <p>Independent schedule — most inquiries receive a reply within 1–2 business days.</p>
            </div>
            <div className="space-y-1 text-[#94A3B8]">
              <p className="font-medium text-white">Privacy Note</p>
              <p>
                Details submitted here are used strictly to respond to your message. Review our{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/privacy-policy')}
                  className="text-[#38BDF8] underline underline-offset-4 hover:text-white cursor-pointer"
                >
                  Privacy Policy
                </button>
                .
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#1E212B] bg-[#0E0F14] p-6 sm:p-8">
            {submittedMsg ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#38BDF8]" aria-hidden="true" />
                <h2 className="font-display text-2xl font-semibold text-white">Message Sent</h2>
                <p className="mx-auto max-w-md text-sm leading-relaxed text-[#94A3B8]">
                  {submittedMsg}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedMsg('')}
                  className="mt-4 rounded-lg border border-[#2D3242] px-5 py-2 text-sm font-medium text-white hover:border-[#38BDF8] cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Hidden honeypot field */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website">Leave this field blank</label>
                  <input
                    id="contact-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                  >
                    {error}
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="contact-name" className="block text-sm font-medium text-[#CBD5E1]">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3.5 py-2.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="contact-email" className="block text-sm font-medium text-[#CBD5E1]">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3.5 py-2.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="contact-service" className="block text-sm font-medium text-[#CBD5E1]">
                      Project Focus
                    </label>
                    <select
                      id="contact-service"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3.5 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                    >
                      {SERVICES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="contact-budget" className="block text-sm font-medium text-[#CBD5E1]">
                      Scope Preference
                    </label>
                    <select
                      id="contact-budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3.5 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                    >
                      {BUDGETS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-message" className="block text-sm font-medium text-[#CBD5E1]">
                    Project Brief
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    maxLength={2500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your video length, style references, or desired turnaround..."
                    className="w-full resize-y rounded-lg border border-[#232736] bg-[#08090D] px-3.5 py-2.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#8B5CF6] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#7C3AED] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="mt-16">
        <AdSlot id="ad-about-middle" ads={ads} />
      </div>
    </div>
  );
}
