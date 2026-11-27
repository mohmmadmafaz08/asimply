import { ShellPage } from './ShellPage';
import { ROUTE_META } from '../content/copy';

export function Product() {
  return (
    <ShellPage
      eyebrow="PRODUCT"
      h1Prefix="One platform for every"
      h1Italic="search"
      title={ROUTE_META.product.title}
      description={ROUTE_META.product.description}
      path={ROUTE_META.product.path}
      intro={ROUTE_META.product.intro}
    />
  );
}

export function SeoAudit() {
  return (
    <ShellPage
      eyebrow="SEO AUDITS"
      h1Prefix="Technical search"
      h1Italic="audits"
      title={ROUTE_META.seoAudit.title}
      description={ROUTE_META.seoAudit.description}
      path={ROUTE_META.seoAudit.path}
      intro={ROUTE_META.seoAudit.intro}
    />
  );
}

export function AnswerEngineOptimization() {
  return (
    <ShellPage
      eyebrow="AEO READINESS"
      h1Prefix="Answer-ready content and"
      h1Italic="schema"
      title={ROUTE_META.aeo.title}
      description={ROUTE_META.aeo.description}
      path={ROUTE_META.aeo.path}
      intro={ROUTE_META.aeo.intro}
    />
  );
}

export function AiVisibility() {
  return (
    <ShellPage
      eyebrow="GEO · AI VISIBILITY"
      h1Prefix="Sampled visibility in AI"
      h1Italic="answers"
      title={ROUTE_META.aiVisibility.title}
      description={ROUTE_META.aiVisibility.description}
      path={ROUTE_META.aiVisibility.path}
      intro={ROUTE_META.aiVisibility.intro}
    />
  );
}

export function AiAutopilot() {
  return (
    <ShellPage
      eyebrow="AI AUTOPILOT"
      h1Prefix="Approval-gated"
      h1Italic="autopilot"
      title={ROUTE_META.aiAutopilot.title}
      description={ROUTE_META.aiAutopilot.description}
      path={ROUTE_META.aiAutopilot.path}
      intro={ROUTE_META.aiAutopilot.intro}
    />
  );
}
