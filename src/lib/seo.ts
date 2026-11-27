import { FAQ_ITEMS } from '../content/copy';

export function buildOrganizationSchema(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Asimply',
    url: origin,
    description:
      'SEO, AEO and GEO platform for auditing verified websites, making content answer-ready, and measuring visibility in AI answers.',
  };
}

export function buildSoftwareApplicationSchema(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Asimply',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: origin,
    description:
      'One platform for traditional search (SEO), answer engines (AEO) and AI visibility (GEO) with approval-gated AI Autopilot.',
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'INR',
      lowPrice: '2999',
      highPrice: '29999',
    },
  };
}

export function buildFaqPageSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
