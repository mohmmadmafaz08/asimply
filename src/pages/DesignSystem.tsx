import { useState } from 'react';
import { Seo } from '../components/seo/Seo';
import { LogoMark } from '../components/ui/LogoMark';
import { Button } from '../components/ui/Button';
import {
  Badge,
  EstimateBadge,
  MeasuredBadge,
} from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Tabs } from '../components/ui/Tabs';
import { ApprovalGate } from '../components/sections/ApprovalGate';
import { GLOBAL_COPY, ROUTE_META } from '../content/copy';

export function DesignSystem() {
  const [tab, setTab] = useState('measured');

  return (
    <>
      <Seo
        title={ROUTE_META.designSystem.title}
        description={ROUTE_META.designSystem.description}
        path={ROUTE_META.designSystem.path}
        noindex
      />

      <div className="bg-paper pt-32 pb-24">
        <div className="mx-auto max-w-page px-6 lg:px-10 space-y-20">
          {/* Header */}
          <header className="border-b border-[var(--line)] pb-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              INTERNAL · NOINDEX
            </p>
            <h1 className="mt-4 font-serif text-[48px] sm:text-[64px] leading-[1.03] tracking-[-0.02em] text-ink">
              Asimply Design <em className="italic text-accent">System</em>
            </h1>
            <p className="mt-4 max-w-[60ch] font-sans text-[18px] text-muted">
              {ROUTE_META.designSystem.intro}
            </p>
          </header>

          {/* Color Tokens */}
          <section>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              01 · Color Tokens
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
              {[
                { name: '--paper', hex: '#F7F6F4', bg: 'bg-paper' },
                { name: '--paper-2', hex: '#EFEDE8', bg: 'bg-paper-2' },
                { name: '--surface', hex: '#FFFFFF', bg: 'bg-surface' },
                { name: '--ink', hex: '#2E1F27', bg: 'bg-ink text-paper' },
                { name: '--muted', hex: '#6E6670', bg: 'bg-muted text-paper' },
                { name: '--accent', hex: '#0A35FF', bg: 'bg-accent text-white' },
              ].map((swatch) => (
                <div
                  key={swatch.name}
                  className="rounded-inner border border-[var(--line)] overflow-hidden bg-surface"
                >
                  <div className={`h-20 ${swatch.bg} border-b border-[var(--line)]`} />
                  <div className="p-3">
                    <p className="font-mono text-[11px] text-ink">{swatch.name}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-muted">{swatch.hex}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* LogoMark Variants */}
          <section>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              02 · LogoMark Variants
            </p>
            <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
              <Card className="flex flex-col items-center justify-center gap-3 p-6">
                <LogoMark variant="full" size={48} />
                <span className="font-mono text-[11px] uppercase text-muted">full</span>
              </Card>
              <Card className="flex flex-col items-center justify-center gap-3 p-6">
                <LogoMark variant="ink" size={48} />
                <span className="font-mono text-[11px] uppercase text-muted">ink</span>
              </Card>
              <Card className="flex flex-col items-center justify-center gap-3 p-6">
                <LogoMark variant="ghost" size={48} />
                <span className="font-mono text-[11px] uppercase text-muted">ghost (6%)</span>
              </Card>
              <div className="flex flex-col items-center justify-center gap-3 rounded-card bg-ink p-6">
                <LogoMark variant="on-dark" size={48} />
                <span className="font-mono text-[11px] uppercase text-[var(--muted-on-dark)]">
                  on-dark
                </span>
              </div>
            </div>
          </section>

          {/* Typography Scale */}
          <section className="space-y-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              03 · Type Scale
            </p>
            <Card className="space-y-6 p-8">
              <div>
                <p className="font-mono text-[11px] uppercase text-muted">Display (96px → 48px)</p>
                <p className="mt-1 font-serif text-[48px] lg:text-[72px] leading-[1.02] tracking-[-0.02em] text-ink">
                  Search <em className="italic">growth.</em>
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase text-muted">H2 (64px → 36px)</p>
                <p className="mt-1 font-serif text-[36px] lg:text-[56px] leading-[1.05] tracking-[-0.02em] text-ink">
                  Measured vs <em className="italic">estimated</em>
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase text-muted">Big Number (120px → 72px)</p>
                <p className="mt-1 font-serif text-[72px] lg:text-[96px] leading-none tracking-[-0.03em] text-accent tabular-nums">
                  3
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase text-muted">Body (Geist 16px–18px)</p>
                <p className="mt-1 max-w-[60ch] font-sans text-[16px] leading-[1.6] text-muted">
                  Asimply keeps deterministic search telemetry strictly separate from probabilistic
                  AI sampling.
                </p>
              </div>
            </Card>
          </section>

          {/* Buttons, Badges & Measured vs Estimate */}
          <section className="space-y-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              04 · Components & Signature Language
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="primary">Primary CTA</Button>
              <Button variant="secondary">Secondary CTA</Button>
              <Button variant="link" to="/">
                Text link underline
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <MeasuredBadge />
              <EstimateBadge />
              <Badge tone="neutral">Neutral</Badge>
            </div>

            <div>
              <Tabs
                layoutId="ds-tabs"
                activeId={tab}
                onChange={setTab}
                tabs={[
                  { id: 'measured', label: 'Measured' },
                  { id: 'estimate', label: 'Estimate' },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Card tone="measured" brackets className="p-6">
                <MeasuredBadge />
                <h3 className="mt-4 font-serif text-[28px] text-ink">Solid = Measured</h3>
                <p className="mt-2 font-sans text-[15px] text-muted">
                  Solid 1px ink border, solid ink fills, verified telemetry.
                </p>
              </Card>
              <Card tone="estimate" brackets className="p-6">
                <EstimateBadge />
                <h3 className="mt-4 font-serif text-[28px] text-ink">Dashed / Hatched = Estimate</h3>
                <p className="mt-2 font-sans text-[15px] text-muted">
                  Dashed border, 12% accent diagonal hatch, repeated-sample telemetry.
                </p>
              </Card>
            </div>

            <div className="max-w-[460px]">
              <ApprovalGate />
            </div>
          </section>

          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            {GLOBAL_COPY.lastUpdated}
          </p>
        </div>
      </div>
    </>
  );
}
