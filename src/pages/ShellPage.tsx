import React from 'react';
import { Seo } from '../components/seo/Seo';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { GLOBAL_COPY } from '../content/copy';

interface ShellPageProps {
  eyebrow: string;
  h1Prefix: string;
  h1Italic: string;
  title: string;
  description: string;
  path: string;
  intro: string;
  children?: React.ReactNode;
}

export function ShellPage({
  eyebrow,
  h1Prefix,
  h1Italic,
  title,
  description,
  path,
  intro,
  children,
}: ShellPageProps) {
  return (
    <>
      <Seo title={title} description={description} path={path} />

      <section className="border-b border-[var(--line)] bg-paper pt-32 pb-20 sm:pt-40 sm:pb-24">
        <div className="mx-auto max-w-page px-6 lg:px-10">
          <p className="font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.08em] text-muted">
            {eyebrow}
          </p>
          <h1 className="mt-4 max-w-[18ch] font-serif text-[44px] sm:text-[64px] lg:text-[76px] font-normal leading-[1.03] tracking-[-1px] text-ink text-balance">
            {h1Prefix} <em className="italic text-accent">{h1Italic}</em>
          </h1>
          <p className="mt-6 max-w-[62ch] font-sans text-[18px] leading-[1.6] text-muted">
            {intro}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button variant="primary" to="/#hero-domain">
              Join the waitlist
            </Button>
            <Button variant="secondary" to="/">
              Back to Home
            </Button>
          </div>
        </div>
      </section>

      {children ? (
        children
      ) : (
        <section className="bg-paper py-16 sm:py-24">
          <div className="mx-auto max-w-page px-6 lg:px-10">
            <Card brackets className="p-8 sm:p-10">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
                Early access
              </p>
              <p className="mt-3 max-w-[60ch] font-sans text-[16px] leading-[1.6] text-ink">
                Full interactive workflows for this capability are rolling out to early waitlist
                teams. Join the waitlist to preview your website inside Asimply.
              </p>
            </Card>
          </div>
        </section>
      )}

      <div className="bg-paper pb-16">
        <div className="mx-auto max-w-page px-6 lg:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            {GLOBAL_COPY.lastUpdated}
          </p>
        </div>
      </div>
    </>
  );
}
