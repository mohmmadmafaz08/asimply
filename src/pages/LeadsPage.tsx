import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Download,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { Seo } from '../components/seo/Seo';
import { Button } from '../components/ui/Button';

interface LeadRecord {
  id: string;
  entry: string;
  type: 'email' | 'domain';
  createdAt: string;
  notifiedOwner?: boolean;
  welcomeEmailSent?: boolean;
  emailError?: string;
  lastFollowUpAt?: string;
  followUpCount?: number;
}

function safeCsvCell(value: string): string {
  const neutralized = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function LeadsPage() {
  const [token, setToken] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [requiresClaim, setRequiresClaim] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [resendConfigured, setResendConfigured] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState('hello@asimply.in');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeLead, setActiveLead] = useState<LeadRecord | null>(null);
  const [followUpSubject, setFollowUpSubject] = useState('Early access update from Asimply');
  const [followUpMessage, setFollowUpMessage] = useState(
    'Hi there,\n\nThanks for joining the Asimply waitlist! We would love to learn what you want to improve first across Google search and AI discovery.\n\nReply anytime and we can set up early access for your site.\n\n— Team Asimply'
  );
  const [sendingFollowUp, setSendingFollowUp] = useState(false);
  const [followUpFeedback, setFollowUpFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [testingEmail, setTestingEmail] = useState(false);
  const [testEmailNotice, setTestEmailNotice] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => {
        setRequiresClaim(Boolean(data.requiresClaim));
      })
      .catch(() => {})
      .finally(() => setStatusLoading(false));
  }, []);

  const fetchLeads = useCallback(async (authToken: string) => {
    setLeadsLoading(true);
    try {
      const res = await fetch('/api/admin/leads', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = await res.json();
      if (data.ok) {
        setLeads(Array.isArray(data.leads) ? data.leads : []);
        setResendConfigured(Boolean(data.resendConfigured));
        if (data.notifyEmail) setNotifyEmail(data.notifyEmail);
      }
    } finally {
      setLeadsLoading(false);
    }
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authSubmitting) return;
    setAuthError(null);
    setAuthSubmitting(true);

    try {
      const endpoint = requiresClaim ? '/api/admin/claim' : '/api/admin/auth';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.token) {
        setAuthError(data.error || 'Could not sign in.');
        return;
      }
      setToken(data.token);
      setRequiresClaim(false);
      setPasswordInput('');
      fetchLeads(data.token);
    } catch {
      setAuthError('Unable to reach the server. Try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleDeleteLead = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setLeads((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleSendFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !activeLead || sendingFollowUp) return;

    setSendingFollowUp(true);
    setFollowUpFeedback(null);

    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(activeLead.id)}/followup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: followUpSubject,
          message: followUpMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setFollowUpFeedback({
          ok: false,
          text: data.error || 'Could not send follow-up email.',
        });
        return;
      }
      setLeads((prev) => prev.map((item) => (item.id === activeLead.id ? data.lead : item)));
      setFollowUpFeedback({
        ok: true,
        text: `Follow-up sent to ${activeLead.entry}.`,
      });
    } catch {
      setFollowUpFeedback({
        ok: false,
        text: 'Network issue while sending email.',
      });
    } finally {
      setSendingFollowUp(false);
    }
  };

  const handleExportCsv = () => {
    const header = ['Entry', 'Type', 'Joined At', 'Team Notified', 'Welcome Email Sent', 'Follow-ups'];
    const rows = leads.map((l) => [
      safeCsvCell(l.entry),
      safeCsvCell(l.type),
      safeCsvCell(l.createdAt),
      safeCsvCell(l.notifiedOwner ? 'Yes' : 'No'),
      safeCsvCell(l.welcomeEmailSent ? 'Yes' : 'No'),
      safeCsvCell(String(l.followUpCount || 0)),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `asimply-waitlist-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleTestEmail = async () => {
    if (!token || testingEmail) return;
    setTestingEmail(true);
    setTestEmailNotice(null);
    try {
      const res = await fetch('/api/admin/test-email', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setTestEmailNotice({ ok: false, text: data.error || 'Test email failed.' });
      } else {
        setTestEmailNotice({ ok: true, text: data.message || `Test email sent to ${notifyEmail}.` });
      }
    } catch {
      setTestEmailNotice({ ok: false, text: 'Could not reach server.' });
    } finally {
      setTestingEmail(false);
    }
  };

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter((l) => l.entry.toLowerCase().includes(q));
  }, [leads, searchQuery]);

  const emailCount = useMemo(() => leads.filter((l) => l.type === 'email').length, [leads]);

  return (
    <>
      <Seo
        title="Waitlist Leads — Asimply"
        description="Manage Asimply waitlist signups and send follow-up emails."
        path="/leads"
        noindex
      />

      <section className="bg-paper pt-32 pb-24 sm:pt-40 min-h-[82vh]">
        <div className="mx-auto max-w-page px-6 lg:px-10">
          {!token ? (
            <div className="mx-auto max-w-[460px] rounded-card border border-[var(--line)] bg-surface p-7 sm:p-9">
              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--line)] bg-paper text-accent">
                <Lock size={18} strokeWidth={1.5} aria-hidden="true" />
              </div>

              <h1 className="mt-5 font-serif text-[36px] leading-[1.08] tracking-[-1px] text-ink">
                Waitlist <em className="italic text-accent">leads</em>
              </h1>

              {statusLoading ? (
                <p className="mt-4 font-sans text-[15px] text-muted">Checking access…</p>
              ) : (
                <>
                  <p className="mt-3 font-sans text-[15px] leading-[1.6] text-muted">
                    {requiresClaim
                      ? 'Set your admin passcode once to protect and view your waitlist signups.'
                      : 'Enter your admin passcode to view signups and send follow-up emails.'}
                  </p>

                  <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
                    <div>
                      <label
                        htmlFor="admin-passcode"
                        className="block font-mono text-[11px] uppercase tracking-[0.08em] text-muted"
                      >
                        {requiresClaim ? 'Create admin passcode (min 6 chars)' : 'Admin passcode'}
                      </label>
                      <input
                        id="admin-passcode"
                        type="password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder={requiresClaim ? 'Choose a passcode' : 'Enter passcode'}
                        required
                        className="mt-2 h-12 w-full rounded-[12px] border border-[var(--line-strong)] bg-paper px-4 font-sans text-[15px] text-ink focus:outline-2 focus:outline-accent"
                      />
                    </div>

                    {authError && (
                      <p role="alert" className="font-mono text-[12px] text-accent">
                        {authError}
                      </p>
                    )}

                    <Button type="submit" variant="primary" className="w-full" disabled={authSubmitting}>
                      {authSubmitting
                        ? 'Checking…'
                        : requiresClaim
                        ? 'Save passcode & open leads'
                        : 'Unlock leads'}
                    </Button>
                  </form>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                    WAITLIST DIRECTORY
                  </p>
                  <h1 className="mt-2 font-serif text-[40px] sm:text-[52px] leading-[1.04] tracking-[-1px] text-ink">
                    Waitlist <em className="italic text-accent">leads</em>
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => fetchLeads(token)}
                    disabled={leadsLoading}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <RefreshCw
                        size={14}
                        strokeWidth={1.5}
                        className={leadsLoading ? 'animate-spin' : ''}
                        aria-hidden="true"
                      />
                      <span>Refresh</span>
                    </span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleExportCsv}
                    disabled={leads.length === 0}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Download size={14} strokeWidth={1.5} aria-hidden="true" />
                      <span>Export CSV</span>
                    </span>
                  </Button>
                </div>
              </div>

              {/* Summary Strip */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-card border border-[var(--line)] bg-surface p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                    Total signups
                  </p>
                  <p className="mt-2 font-serif text-[40px] leading-none text-ink tabular-nums">
                    {leads.length}
                  </p>
                </div>
                <div className="rounded-card border border-[var(--line)] bg-surface p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                    Email leads
                  </p>
                  <p className="mt-2 font-serif text-[40px] leading-none text-ink tabular-nums">
                    {emailCount}
                  </p>
                </div>
                <div className="rounded-card border border-[var(--line)] bg-surface p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                    Email notifications ({notifyEmail})
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-2 font-sans text-[14px] font-medium text-ink">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          resendConfigured ? 'bg-emerald-600' : 'bg-amber-500'
                        }`}
                      />
                      <span>
                        {resendConfigured ? 'Resend active' : 'Waiting for RESEND_API_KEY'}
                      </span>
                    </p>
                    {resendConfigured && (
                      <button
                        type="button"
                        onClick={handleTestEmail}
                        disabled={testingEmail}
                        className="rounded-full border border-[var(--line-strong)] px-3 py-1 font-sans text-[12px] font-medium text-ink hover:border-ink transition-colors disabled:opacity-60"
                      >
                        {testingEmail ? 'Sending…' : 'Send test'}
                      </button>
                    )}
                  </div>
                  {testEmailNotice && (
                    <p
                      className={`mt-2 font-sans text-[12.5px] ${
                        testEmailNotice.ok ? 'text-emerald-700' : 'text-accent'
                      }`}
                    >
                      {testEmailNotice.text}
                    </p>
                  )}
                </div>
              </div>

              {!resendConfigured && (
                <div className="rounded-card border border-[var(--line)] bg-surface p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
                    CONNECT RESEND
                  </p>
                  <p className="mt-2 font-sans text-[14px] leading-[1.6] text-muted">
                    Add <span className="font-mono text-ink">RESEND_API_KEY</span> (and{' '}
                    <span className="font-mono text-ink">RESEND_FROM_EMAIL</span> such as{' '}
                    <span className="font-mono text-ink">Asimply &lt;hello@asimply.in&gt;</span>) in
                    the AI Studio <strong>Secrets</strong> panel, then restart the app to enable
                    instant email alerts and follow-ups.
                  </p>
                </div>
              )}

              {/* Search */}
              <div className="relative max-w-[380px]">
                <Search
                  size={16}
                  strokeWidth={1.5}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by email or domain…"
                  className="h-11 w-full rounded-full border border-[var(--line-strong)] bg-surface pl-10 pr-4 font-sans text-[14px] text-ink placeholder:text-muted/75 focus:outline-2 focus:outline-accent"
                />
              </div>

              {/* Leads Table */}
              <div className="overflow-hidden rounded-card border border-[var(--line)] bg-surface">
                {filteredLeads.length === 0 ? (
                  <div className="p-12 text-center">
                    <Mail size={24} strokeWidth={1.5} className="mx-auto text-muted" aria-hidden="true" />
                    <p className="mt-3 font-sans text-[15px] font-medium text-ink">
                      {leads.length === 0 ? 'No waitlist signups yet' : 'No matching signups'}
                    </p>
                    <p className="mt-1 font-sans text-[14px] text-muted">
                      Every email or website submitted in the hero form appears here immediately.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[var(--line)] bg-paper/60 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                          <th className="px-5 py-3.5 font-medium">Lead</th>
                          <th className="px-5 py-3.5 font-medium">Type</th>
                          <th className="px-5 py-3.5 font-medium">Joined</th>
                          <th className="px-5 py-3.5 font-medium">Email status</th>
                          <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--line)] font-sans text-[14px]">
                        {filteredLeads.map((lead) => (
                          <tr key={lead.id} className="hover:bg-paper/40 transition-colors">
                            <td className="px-5 py-4 font-medium text-ink">{lead.entry}</td>
                            <td className="px-5 py-4">
                              <span className="inline-flex rounded-full border border-[var(--line-strong)] px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink">
                                {lead.type}
                              </span>
                            </td>
                            <td className="px-5 py-4 font-mono text-[12px] text-muted whitespace-nowrap">
                              {new Date(lead.createdAt).toLocaleString()}
                            </td>
                            <td className="px-5 py-4 font-sans text-[13px] text-muted">
                              {lead.notifiedOwner ? (
                                <span className="inline-flex items-center gap-1.5 text-ink">
                                  <Check size={14} className="text-emerald-600" aria-hidden="true" />
                                  <span>
                                    Team notified
                                    {lead.followUpCount ? ` · ${lead.followUpCount} follow-up` : ''}
                                  </span>
                                </span>
                              ) : lead.emailError ? (
                                <span className="text-amber-700">{lead.emailError}</span>
                              ) : (
                                <span>Saved locally</span>
                              )}
                            </td>
                            <td className="px-5 py-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                {lead.type === 'email' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveLead(lead);
                                      setFollowUpFeedback(null);
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3 py-1.5 font-sans text-[12px] font-medium text-ink hover:border-ink hover:bg-paper transition-colors"
                                  >
                                    <Send size={13} strokeWidth={1.5} aria-hidden="true" />
                                    <span>Follow up</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  aria-label={`Remove ${lead.entry}`}
                                  onClick={() => handleDeleteLead(lead.id)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-paper hover:text-ink transition-colors"
                                >
                                  <Trash2 size={15} strokeWidth={1.5} aria-hidden="true" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Follow-up Compose Modal */}
      {activeLead && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="followup-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
        >
          <div className="w-full max-w-[520px] rounded-card border border-[var(--line)] bg-surface p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  SEND VIA RESEND
                </p>
                <h2
                  id="followup-modal-title"
                  className="mt-1 font-heading text-[20px] font-semibold text-ink"
                >
                  Follow up with {activeLead.entry}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setActiveLead(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-paper hover:text-ink"
              >
                <X size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSendFollowUp} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="followup-subject"
                  className="block font-mono text-[11px] uppercase tracking-[0.08em] text-muted"
                >
                  Subject
                </label>
                <input
                  id="followup-subject"
                  type="text"
                  value={followUpSubject}
                  onChange={(e) => setFollowUpSubject(e.target.value)}
                  required
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-[var(--line-strong)] bg-paper px-3.5 font-sans text-[14px] text-ink focus:outline-2 focus:outline-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="followup-message"
                  className="block font-mono text-[11px] uppercase tracking-[0.08em] text-muted"
                >
                  Message
                </label>
                <textarea
                  id="followup-message"
                  rows={6}
                  value={followUpMessage}
                  onChange={(e) => setFollowUpMessage(e.target.value)}
                  required
                  className="mt-1.5 w-full rounded-[10px] border border-[var(--line-strong)] bg-paper p-3.5 font-sans text-[14px] leading-[1.55] text-ink focus:outline-2 focus:outline-accent"
                />
              </div>

              {followUpFeedback && (
                <p
                  role="status"
                  className={`font-sans text-[13px] ${
                    followUpFeedback.ok ? 'text-emerald-700' : 'text-accent'
                  }`}
                >
                  {followUpFeedback.text}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button type="button" variant="secondary" size="sm" onClick={() => setActiveLead(null)}>
                  Close
                </Button>
                <Button type="submit" variant="primary" size="sm" disabled={sendingFollowUp}>
                  {sendingFollowUp ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                      <span>Sending…</span>
                    </span>
                  ) : (
                    'Send follow-up'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
