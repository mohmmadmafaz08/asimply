import { ShellPage } from './ShellPage';
import { Pricing } from '../components/sections/Pricing';
import { DataIntegrity } from '../components/sections/DataIntegrity';
import { IntegrationsStrip } from '../components/sections/IntegrationsStrip';
import { ROUTE_META } from '../content/copy';

export function PricingPage() {
  return (
    <ShellPage
      eyebrow="PRICING"
      h1Prefix="Plans built around"
      h1Italic="crawl"
      title={ROUTE_META.pricing.title}
      description={ROUTE_META.pricing.description}
      path={ROUTE_META.pricing.path}
      intro={ROUTE_META.pricing.intro}
    >
      <Pricing />
    </ShellPage>
  );
}

export function Methodology() {
  return (
    <ShellPage
      eyebrow="METHODOLOGY"
      h1Prefix="Measured vs"
      h1Italic="estimated"
      title={ROUTE_META.methodology.title}
      description={ROUTE_META.methodology.description}
      path={ROUTE_META.methodology.path}
      intro={ROUTE_META.methodology.intro}
    >
      <DataIntegrity />
    </ShellPage>
  );
}

export function Integrations() {
  return (
    <ShellPage
      eyebrow="INTEGRATIONS"
      h1Prefix="Connected search"
      h1Italic="sources"
      title={ROUTE_META.integrations.title}
      description={ROUTE_META.integrations.description}
      path={ROUTE_META.integrations.path}
      intro={ROUTE_META.integrations.intro}
    >
      <IntegrationsStrip />
    </ShellPage>
  );
}

export function Security() {
  return (
    <ShellPage
      eyebrow="SECURITY & DATA HANDLING"
      h1Prefix="Verification and"
      h1Italic="control"
      title={ROUTE_META.security.title}
      description={ROUTE_META.security.description}
      path={ROUTE_META.security.path}
      intro={ROUTE_META.security.intro}
    />
  );
}
