import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Lock,
  LogOut,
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
  createdAt?: string;
  created_at?: string;
  notifiedOwner?: boolean;
  notified_owner?: boolean;
  welcomeEmailSent?: boolean;
  welcome_email_sent?: boolean;
  emailError?: string;
  email_error?: string;
  lastFollowUpAt?: string;
  last_follow_up_at?: string;
  followUpCount?: number;
  follow_up_count?: number;
}

type TypeFilter = 'all' | 'email' | 'domain';
type SortOrder = 'newest' | 'oldest' | 'alpha';

const SESSION_KEY = 'asimply_admin_token';
const PAGE_SIZE = 15;

function getField<T>(record: LeadRecord, camel: keyof LeadRecord, snake: keyof LeadRecord): T {
  return (record[camel] ?? record[snake]) as T;
}

function getCreatedAt(record: LeadRecord): string {
  return getField<string>(record, 'createdAt', 'created_at') ?? '';
}

function safeCsvCell(value: string): string {
  const neutralized = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function isSameLocalDay(iso: string, ref: Date): boolean {
  if (!iso) return false;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === ref.getFullYear() &&
    d.getMonth() === ref.getMonth() &&
    d.getDate() === ref.getDate()
  );
}

export function LeadsPage() {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  });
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
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [page, setPage] = useState(1);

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

  const clearSession = useCallback(() => {
    setToken(null);
    setLeads([]);
    setActiveLead(null);
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  const fetchLeads = useCallback(
    async (authToken: string) => {
      setLeadsLoading(true);
      try {
        const res = await fetch('/api/admin/leads', {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.status === 401) {
          clearSession();
          return;
        }
        const data = await res.json().catch(() => null);
        if (data?.ok) {
          setLeads(Array.isArray(data.leads) ? data.leads : []);
          setResendConfigured(Boolean(data.resendConfigured));
          if (data.notifyEmail) setNotifyEmail(data.notifyEmail);
        }
      } finally {
        setLeadsLoading(false);
      }
    },
    [clearSession]
  );

  useEffect(() => {
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => {
        setRequiresClaim(Boolean(data.requiresClaim));
      })
      .catch(() => {})
      .finally(() => setStatusLoading(false));
  }, []);

  useEffect(() => {
    if (token) {
      fetchLeads(token);
    }
  }, [token, fetchLeads]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, typeFilter, sortOrder]);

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
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok || !data?.token) {
        setAuthError(data?.error || 'Could not sign in.');
        return;
      }
      try {
        sessionStorage.setItem(SESSION_KEY, data.token);
      } catch {
        // ignore
      }
      setToken(data.token);
      setRequiresClaim(false);
      setPasswordInput('');
    } catch {
      setAuthError('Unable to reach the server. Try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleDeleteLead = async (id: string) => {
    if (!token) return;
    let res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 404 || res.status === 405) {
      res = await fetch(`/api/admin/leads?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    }
    if (res.status === 401) {
      clearSession();
      return;
    }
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
      const res = await fetch(
        `/api/admin/leads/${encodeURIComponent(activeLead.id)}/followup?id=${encodeURIComponent(activeLead.id)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            subject: followUpSubject,
            message: followUpMessage,
          }),
        }
      );
      if (res.status === 401) {
        clearSession();
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setFollowUpFeedback({
          ok: false,
          text: data?.error || 'Could not send follow-up email.',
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

  const filteredAndSortedLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = leads.filter((l) => {
      if (typeFilter !== 'all' && l.type !== typeFilter) return false;
      if (q && !l.entry.toLowerCase().includes(q)) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortOrder === 'alpha') {
        return a.entry.localeCompare(b.entry);
      }
      const ta = new Date(getCreatedAt(a)).getTime() || 0;
      const tb = new Date(getCreatedAt(b)).getTime() || 0;
      return sortOrder === 'oldest' ? ta - tb : tb - ta;
    });
  }, [leads, searchQuery, typeFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedLeads.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedLeads = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredAndSortedLeads.slice(start, start + PAGE_SIZE);
  }, [filteredAndSortedLeads, currentPage]);

  const todayCount = useMemo(() => {
    const now = new Date();
    return leads.filter((l) => isSameLocalDay(getCreatedAt(l), now)).length;
  }, [leads]);

  const growthSeries = useMemo(() => {
    const now = new Date();
    const days: Array<{ label: string; count: number }> = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const count = leads.filter((l) => isSameLocalDay(getCreatedAt(l), d)).length;
      days.push({
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        count,
      });
    }
    const maxCount = Math.max(1, ...days.map((d) => d.count));
    const weekTotal = days.reduce((sum, d) => sum + d.count, 0);
    return { days, maxCount, weekTotal };
  }, [leads]);

  const handleExportCsv = () => {
    const header = ['Entry', 'Type', 'Joined At', 'Team Notified', 'Welcome Email Sent', 'Follow-ups'];
    const rows = filteredAndSortedLeads.map((l) => [
      safeCsvCell(l.entry),
      safeCsvCell(l.type),
      safeCsvCell(getCreatedAt(l)),
      safeCsvCell(getField<boolean | null>(l, 'notifiedOwner', 'notified_owner') ? 'Yes' : 'No'),
      safeCsvCell(getField<boolean | null>(l, 'welcomeEmailSent', 'welcome_email_sent') ? 'Yes' : 'No'),
      safeCsvCell(String(getField<number | null>(l, 'followUpCount', 'follow_up_count') || 0)),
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
      if (res.status === 401) {
        clearSession();
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setTestEmailNotice({ ok: false, text: data?.error || 'Test email failed.' });
      } else {
        setTestEmailNotice({ ok: true, text: data.message || `Test email sent to ${notifyEmail}.` });
      }
    } catch {
      setTestEmailNotice({ ok: false, text: 'Could not reach server.' });
    } finally {
      setTestingEmail(false);
    }
  };

  return (
    <>
      <Seo
        title="Admin Leads — Asimply"
        description="Private waitlist leads directory."
        path="/admin/leads"
        noindex
      />

      <section className="bg-paper pt-28 pb-20 sm:pt-36 sm:pb-24 min-h-[82vh]">
        <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-10">
          {!token ? (
            <div className="mx-auto max-w-[440px] rounded-card border border-[var(--line)] bg-surface p-6 sm:p-9">
              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--line)] bg-paper text-accent">
                <Lock size={18} strokeWidth={1.5} aria-hidden="true" />
              </div>

              <h1 className="mt-5 font-serif text-[32px] sm:text-[36px] leading-[1.08] tracking-[-1px] text-ink">
                Waitlist <em className="italic text-accent">leads</em>
              </h1>

              {statusLoading ? (
                <p className="mt-4 font-sans text-[15px] text-muted">Checking access…</p>
              ) : (
                <>
                  <p className="mt-3 font-sans text-[15px] leading-[1.6] text-muted">
                    {requiresClaim
                      ? 'Set your admin password once to protect and view waitlist signups.'
                      : 'Enter your admin password to access waitlist registrations.'}
                  </p>

                  <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
                    <div>
                      <label
                        htmlFor="admin-password"
                        className="block font-mono text-[11px] uppercase tracking-[0.08em] text-muted"
                      >
                        {requiresClaim ? 'Create admin password (min 6 chars)' : 'Admin password'}
                      </label>
                      <input
                        id="admin-password"
                        type="password"
                        autoComplete="current-password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder={requiresClaim ? 'Choose a password' : 'Enter password'}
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
                        ? 'Signing in…'
                        : requiresClaim
                        ? 'Save password & open leads'
                        : 'Sign in'}
                    </Button>
                  </form>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-6 sm:space-y-8">
              <div className="flex flex-col gap-4 border-b border-[var(--line)] pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                    PRIVATE ADMIN DIRECTORY
                  </p>
                  <h1 className="mt-2 font-serif text-[36px] sm:text-[48px] leading-[1.04] tracking-[-1px] text-ink">
                    Waitlist <em className="italic text-accent">leads</em>
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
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
                    disabled={filteredAndSortedLeads.length === 0}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Download size={14} strokeWidth={1.5} aria-hidden="true" />
                      <span>Export CSV</span>
                    </span>
                  </Button>
                  <Button variant="secondary" size="sm" onClick={clearSession}>
                    <span className="inline-flex items-center gap-1.5">
                      <LogOut size={14} strokeWidth={1.5} aria-hidden="true" />
                      <span>Log out</span>
                    </span>
                  </Button>
                </div>
              </div>

              {/* Summary & Growth Strip */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-card border border-[var(--line)] bg-surface p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                    Total registrations
                  </p>
                  <p className="mt-2 font-serif text-[38px] leading-none text-ink tabular-nums">
                    {leads.length}
                  </p>
                </div>

                <div className="rounded-card border border-[var(--line)] bg-surface p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                    Today&apos;s registrations
                  </p>
                  <p className="mt-2 font-serif text-[38px] leading-none text-ink tabular-nums">
                    {todayCount}
                  </p>
                </div>

                <div className="rounded-card border border-[var(--line)] bg-surface p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                      7-day growth
                    </p>
                    <span className="font-mono text-[11px] text-accent tabular-nums">
                      +{growthSeries.weekTotal}
                    </span>
                  </div>
                  <div className="mt-3 flex h-10 items-end gap-1.5" aria-label="7-day registration trend">
                    {growthSeries.days.map((d, idx) => {
                      const pct = d.count === 0 ? 12 : Math.max(20, Math.round((d.count / growthSeries.maxCount) * 100));
                      return (
                        <div key={idx} className="flex flex-1 flex-col items-center gap-1" title={`${d.label}: ${d.count}`}>
                          <div
                            className={`w-full rounded-t-[3px] transition-all ${
                              d.count > 0 ? 'bg-accent' : 'bg-[var(--line)]'
                            }`}
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-card border border-[var(--line)] bg-surface p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted truncate">
                    Email alerts ({notifyEmail})
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-2 font-sans text-[13.5px] font-medium text-ink">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          resendConfigured ? 'bg-emerald-600' : 'bg-amber-500'
                        }`}
                      />
                      <span>{resendConfigured ? 'Resend active' : 'Not configured'}</span>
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
                      className={`mt-2 font-sans text-[12px] ${
                        testEmailNotice.ok ? 'text-emerald-700' : 'text-accent'
                      }`}
                    >
                      {testEmailNotice.text}
                    </p>
                  )}
                </div>
              </div>

              {/* Search, Filter & Sort Toolbar */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-[340px]">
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
                    placeholder="Search email or domain…"
                    className="h-11 w-full rounded-full border border-[var(--line-strong)] bg-surface pl-10 pr-4 font-sans text-[14px] text-ink placeholder:text-muted/75 focus:outline-2 focus:outline-accent"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div
                    role="group"
                    aria-label="Filter by lead type"
                    className="inline-flex items-center rounded-full border border-[var(--line)] bg-surface p-1"
                  >
                    {(['all', 'email', 'domain'] as TypeFilter[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTypeFilter(t)}
                        className={`rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors ${
                          typeFilter === t ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  <label htmlFor="leads-sort" className="sr-only">
                    Sort leads
                  </label>
                  <select
                    id="leads-sort"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                    className="h-10 rounded-full border border-[var(--line-strong)] bg-surface px-3.5 font-sans text-[13px] font-medium text-ink focus:outline-2 focus:outline-accent"
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="alpha">A → Z</option>
                  </select>
                </div>
              </div>

              {/* Leads Table */}
              <div className="overflow-hidden rounded-card border border-[var(--line)] bg-surface">
                {paginatedLeads.length === 0 ? (
                  <div className="p-10 sm:p-12 text-center">
                    <Mail size={24} strokeWidth={1.5} className="mx-auto text-muted" aria-hidden="true" />
                    <p className="mt-3 font-sans text-[15px] font-medium text-ink">
                      {leads.length === 0 ? 'No waitlist signups yet' : 'No matching signups'}
                    </p>
                    <p className="mt-1 font-sans text-[14px] text-muted">
                      Every email or website submitted in the hero waitlist form appears here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[var(--line)] bg-paper/60 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                          <th className="px-4 sm:px-5 py-3.5 font-medium">Lead</th>
                          <th className="px-4 sm:px-5 py-3.5 font-medium">Type</th>
                          <th className="px-4 sm:px-5 py-3.5 font-medium">Registered</th>
                          <th className="px-4 sm:px-5 py-3.5 font-medium">Email status</th>
                          <th className="px-4 sm:px-5 py-3.5 text-right font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--line)] font-sans text-[14px]">
                        {paginatedLeads.map((lead) => {
                          const created = getCreatedAt(lead);
                          const notified = getField<boolean | null>(lead, 'notifiedOwner', 'notified_owner');
                          const followUpCount = getField<number | null>(lead, 'followUpCount', 'follow_up_count');
                          const emailError = getField<string | null>(lead, 'emailError', 'email_error');
                          return (
                            <tr key={lead.id} className="hover:bg-paper/40 transition-colors">
                              <td className="px-4 sm:px-5 py-4 font-medium text-ink">{lead.entry}</td>
                              <td className="px-4 sm:px-5 py-4">
                                <span className="inline-flex rounded-full border border-[var(--line-strong)] px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink">
                                  {lead.type}
                                </span>
                              </td>
                              <td className="px-4 sm:px-5 py-4 font-mono text-[12px] text-muted whitespace-nowrap">
                                {created ? new Date(created).toLocaleString() : '—'}
                              </td>
                              <td className="px-4 sm:px-5 py-4 font-sans text-[13px] text-muted whitespace-nowrap">
                                {notified ? (
                                  <span className="inline-flex items-center gap-1.5 text-ink">
                                    <Check size={14} className="text-emerald-600" aria-hidden="true" />
                                    <span>
                                      Team notified
                                      {followUpCount ? ` · ${followUpCount} follow-up` : ''}
                                    </span>
                                  </span>
                                ) : emailError ? (
                                  <span className="text-amber-700">{emailError}</span>
                                ) : (
                                  <span>Saved</span>
                                )}
                              </td>
                              <td className="px-4 sm:px-5 py-4 text-right whitespace-nowrap">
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
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Pagination */}
                {filteredAndSortedLeads.length > PAGE_SIZE && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] bg-paper/40 px-4 sm:px-5 py-3.5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted tabular-nums">
                      Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                      {Math.min(currentPage * PAGE_SIZE, filteredAndSortedLeads.length)} of{' '}
                      {filteredAndSortedLeads.length}
                    </p>
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={currentPage <= 1}
                        aria-label="Previous page"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line-strong)] bg-surface text-ink disabled:opacity-40 hover:border-ink transition-colors"
                      >
                        <ChevronLeft size={15} aria-hidden="true" />
                      </button>
                      <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink tabular-nums">
                        {currentPage} / {totalPages}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={currentPage >= totalPages}
                        aria-label="Next page"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line-strong)] bg-surface text-ink disabled:opacity-40 hover:border-ink transition-colors"
                      >
                        <ChevronRight size={15} aria-hidden="true" />
                      </button>
                    </div>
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
          <div className="w-full max-w-[520px] rounded-card border border-[var(--line)] bg-surface p-5 sm:p-7 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] pb-4">
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  SEND VIA RESEND
                </p>
                <h2
                  id="followup-modal-title"
                  className="mt-1 font-heading text-[18px] sm:text-[20px] font-semibold text-ink break-all"
                >
                  Follow up with {activeLead.entry}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setActiveLead(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-paper hover:text-ink"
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
