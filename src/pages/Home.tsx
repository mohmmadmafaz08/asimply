import { Seo } from '../components/seo/Seo';
import { Hero } from '../components/sections/Hero';
import { IntegrationsStrip } from '../components/sections/IntegrationsStrip';
import { Capabilities } from '../components/sections/Capabilities';
import { HowItWorks } from '../components/sections/HowItWorks';
import { Governance } from '../components/sections/Governance';
import { DataIntegrity } from '../components/sections/DataIntegrity';
import { Faq } from '../components/sections/Faq';
import { FinalCta } from '../components/sections/FinalCta';
import { ROUTE_META } from '../content/copy';
import {
  buildFaqPageSchema,
  buildOrganizationSchema,
  buildSoftwareApplicationSchema,
} from '../lib/seo';

export function Home() {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://asimply.com';

  return (
    <>
      <Seo
        title={ROUTE_META.home.title}
        description={ROUTE_META.home.description}
        path={ROUTE_META.home.path}
        jsonLd={[
          buildOrganizationSchema(origin),
          buildSoftwareApplicationSchema(origin),
          buildFaqPageSchema(),
        ]}
      />
      <Hero />
      <IntegrationsStrip />
      <Capabilities />
      <HowItWorks />
      <Governance />
      <DataIntegrity />
      <Faq />
      <FinalCta />
    </>
  );
}
