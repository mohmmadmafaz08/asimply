import { useState } from 'react';
import {
  BadgeCheck,
  Bot,
  Globe,
  MessageSquareQuote,
  Radar,
  ScanSearch,
} from 'lucide-react';
import { HERO_COPY, GLOBAL_COPY } from '../../content/copy';
import { CornerBrackets } from '../ui/CornerBrackets';
import {
  Badge,
  EstimateBadge,
  MeasuredBadge,
} from '../ui/Badge';

interface WorkspaceMockProps {
  domain?: string;
}

const sidebarIcons = [
  Globe,
  ScanSearch,
  MessageSquareQuote,
  Radar,
  Bot,
  BadgeCheck,
];

export function WorkspaceMock({ domain = 'example-site.com' }: WorkspaceMockProps) {
  const [activeTab, setActiveTab] = useState<string>('Overview');

  return (
    <div className="relative rounded-card border border-[var(--line)] bg-surface">
      <CornerBrackets animateOnScroll={false} />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-mono text-[12px] text-muted truncate">
            {domain === 'example-site.com'
              ? HERO_COPY.mock.breadcrumb
              : `Asimply Workspace / ${domain}`}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex h-6 items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-ink whitespace-nowrap">
            <span className="h-1.5 w-1.5 rounded-full border border-ink" aria-hidden="true" />
            <span>{HERO_COPY.mock.statusChip}</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12">
        <aside
          aria-label="Workspace navigation preview"
          className="hidden md:block md:col-span-3 border-r border-[var(--line)] bg-paper/45 p-4"
        >
          <ul className="space-y-1">
            {HERO_COPY.mock.sidebar.map((item, idx) => {
              const Icon = sidebarIcons[idx] || Globe;
              const isActive = activeTab === item;
              return (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => setActiveTab(item)}
                    className={`flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left font-sans text-[13px] transition-colors ${
                      isActive
                        ? 'bg-surface font-medium text-ink border border-[var(--line)]'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    <Icon
                      size={16}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className={isActive ? 'text-accent' : 'text-muted'}
                    />
                    <span className="truncate">{item}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="p-5 sm:p-7 md:col-span-9 md:pb-20">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                {activeTab}
              </p>
              <h3 className="mt-1 font-serif text-[28px] sm:text-[32px] leading-[1.1] tracking-[-0.01em] text-ink">
                {activeTab === 'Overview' ? HERO_COPY.mock.title : activeTab}
              </h3>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              {HERO_COPY.mock.summaryHeading}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {HERO_COPY.mock.tiles.map((tile) => {
              const tileClass =
                tile.badgeType === 'measured'
                  ? 'is-measured'
                  : tile.badgeType === 'estimate'
                  ? 'is-estimate'
                  : 'border border-[var(--line)] bg-paper/50';

              return (
                <div key={tile.title} className={`rounded-inner p-4 ${tileClass}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans text-[13px] font-medium text-ink">
                      {tile.title}
                    </span>
                  </div>
                  <div className="mt-3">
                    {tile.badgeType === 'measured' ? (
                      <MeasuredBadge>{tile.badgeText}</MeasuredBadge>
                    ) : tile.badgeType === 'estimate' ? (
                      <EstimateBadge>{tile.badgeText}</EstimateBadge>
                    ) : (
                      <Badge tone="neutral">{tile.badgeText}</Badge>
                    )}
                  </div>
                  <p className="mt-4 font-mono text-[13px] text-muted tabular-nums">
                    {tile.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-inner border border-[var(--line)] bg-paper/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-sans text-[14px] font-medium text-ink">
                  {activeTab === 'Verification'
                    ? 'Domain ownership verification'
                    : 'Connected telemetry & crawl status'}
                </p>
                <p className="mt-0.5 font-sans text-[13px] text-muted">
                  Verify domain ownership before any crawl begins. Connected sources replace{' '}
                  “{GLOBAL_COPY.emptyState}” once authorized.
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                0 / 3 sources connected
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
