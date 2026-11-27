export const GLOBAL_COPY = {
  productName: 'Asimply',
  tagline: 'One platform. Every search. Smarter growth.',
  emptyState: 'Not measured yet',
  pricingNote: 'Pricing subject to change.',
  copyright: '© 2026 Asimply. All rights reserved.',
  lastUpdated: 'Last updated: November 27, 2026',
} as const;

export const NAV_COPY = {
  productMenu: [
    {
      title: 'Search audits',
      description: 'Spot missing page titles, broken links, and visibility gaps.',
      to: '/product/seo-audit',
      icon: 'ScanSearch' as const,
    },
    {
      title: 'Answer readiness',
      description: 'Turn customer questions into clear, trustworthy answers.',
      to: '/product/answer-engine-optimization',
      icon: 'MessageSquareQuote' as const,
    },
    {
      title: 'AI discovery',
      description: 'See how often AI assistants mention and recommend you.',
      to: '/product/ai-visibility',
      icon: 'Radar' as const,
    },
    {
      title: 'AI Autopilot',
      description: 'Prepare updates automatically and publish only what you approve.',
      to: '/product/ai-autopilot',
      icon: 'Bot' as const,
    },
  ],
  links: [
    { label: 'How it works', href: '/#how-it-works' },
    { label: 'Methodology', href: '/methodology' },
    { label: 'FAQ', href: '/#faq' },
  ],
  login: 'Log in',
  startFree: 'Join the waitlist',
} as const;

export const HERO_COPY = {
  eyebrow: 'SEO · AEO · GEO PLATFORM',
  h1Prefix: 'Your AI-powered engine for',
  h1Italic: 'search',
  h1Suffix: 'growth.',
  subcopy:
    'Help customers find your business on Google, AI assistants, and modern discovery tools—all from one clear, approval-gated workspace.',
  inputLabel: 'Work email or website domain',
  inputPlaceholder: 'Enter your email address',
  primaryCta: 'Join the waitlist',
  secondaryCta: 'See how it works',
  flowCard: {
    label: 'Search · Answers · Discovery',
    heading: 'Every way customers search, connected.',
    body: 'Brings together Google Search, AI answers, and discovery signals into clear improvements anyone on your team can review and approve.',
    points: ['Plain-English fixes', 'One-click approval', 'Live verification'],
  },
  mock: {
    label: 'Live preview',
    breadcrumb: 'Asimply Workspace',
    title: 'Project Overview',
    sidebar: [
      'Overview',
      'Search Audits',
      'Answer Readiness',
      'AI Discovery',
      'AI Autopilot',
      'Verification',
    ],
    statusChip: 'Verification pending',
    summaryHeading: 'Search & AI readiness summary',
    tiles: [
      {
        title: 'Search Health',
        badgeType: 'measured' as const,
        badgeText: 'MEASURED',
        value: 'Not measured yet',
      },
      {
        title: 'Answer Readiness',
        badgeType: 'neutral' as const,
        badgeText: 'Site check',
        value: 'Not measured yet',
      },
      {
        title: 'AI Discovery',
        badgeType: 'estimate' as const,
        badgeText: 'ESTIMATE',
        value: 'Not measured yet',
      },
    ],
  },
  approvalCard: {
    title: 'Suggested page headline update',
    path: 'Plans page',
    badgePending: 'Approval gate active',
    badgeApproved: 'Approved',
    badgeVerified: 'Confirmed live',
    oldTitle: 'Pricing | Example Co',
    newTitle: 'Plans & Features | Example Co',
    helper: 'After you approve, Asimply checks the live page to confirm your update is visible.',
    rejectBtn: 'Reject',
    approveBtn: 'Approve change',
  },
} as const;

export const INTEGRATIONS_COPY = {
  label: 'Connects with',
  items: [
    { name: 'Google Search Console', short: 'Search Console' },
    { name: 'Google Analytics 4', short: 'GA4' },
    { name: 'Bing Webmaster Tools', short: 'Bing Webmaster Tools' },
    { name: 'WordPress', short: 'WordPress' },
    { name: 'OpenAI', short: 'OpenAI' },
    { name: 'Gemini', short: 'Gemini' },
    { name: 'Perplexity', short: 'Perplexity' },
  ],
  caption: 'Connect your favorite search and publishing tools right from your dashboard.',
} as const;

export const CAPABILITIES_COPY = {
  eyebrow: 'CAPABILITIES',
  h2Prefix: 'Built for Google search, direct answers, and AI',
  h2Italic: 'discovery',
  seo: {
    label: 'SEO · SEARCH',
    h3: 'Improve your traditional search visibility',
    body: 'Check your verified website for broken links, missing page titles, and search blockers—paired with real click trends from Google Search.',
    checklist: [
      { item: 'Website health & link check', status: 'Not measured yet' },
      { item: 'Search indexing blockers', status: 'Pending' },
      { item: 'Duplicate page cleanup', status: 'Pending' },
      { item: 'Page titles & headings', status: 'Pending' },
    ],
  },
  aeo: {
    label: 'AEO · ANSWERS',
    h3: 'Make your content clearer and answer-ready',
    body: 'Match common customer questions to the right pages and draft helpful answers—written strictly from facts your team confirms.',
    cardTitle: 'Confirmed Q&A preview',
    sampleQuestion: 'How does Asimply keep my live website safe?',
    sampleAnswer:
      'Every suggested edit waits in your approval queue with a clear preview until a team member approves it.',
    checklist: 'Answer readiness check (Not measured yet)',
  },
  geo: {
    label: 'GEO · AI DISCOVERY',
    badge: 'ESTIMATE',
    h3: 'Understand how AI assistants recommend your brand',
    body: 'Ask realistic buyer questions across ChatGPT, Google Gemini, and Perplexity to see when your business is mentioned and cited.',
    ruleLine: 'Every check displays the AI assistant used, test date, exact question, and number of runs.',
    prompt: '“Which platform helps teams manage SEO and AI search visibility safely?”',
    testMeta: '3 test runs · Sample check',
    providers: [
      { name: 'ChatGPT', model: 'OpenAI', status: 'Not measured yet' },
      { name: 'Google Gemini', model: 'Google AI', status: 'Not measured yet' },
      { name: 'Perplexity', model: 'AI Search', status: 'Not measured yet' },
    ],
  },
  autopilot: {
    label: 'AI AUTOPILOT',
    h3: 'Let agents prepare the work. You approve what goes live.',
    body: 'Specialist helpers prepare prioritized improvements for you. Sensitive edits always wait for your approval with a clear before-and-after preview.',
    queueItems: [
      { action: 'Fix duplicate page link', path: 'Guides page', gate: 'Pending approval' },
      { action: 'Publish approved customer FAQ', path: 'Product page', gate: 'Pending approval' },
      { action: 'Remove old archive page', path: 'Archive page', gate: 'Manual only' },
    ],
  },
} as const;

export const HOW_IT_WORKS_COPY = {
  eyebrow: 'HOW IT WORKS',
  h2Prefix: 'Five simple steps from connection to',
  h2Italic: 'live',
  h2Suffix: 'check',
  stages: [
    {
      num: '01',
      title: 'Connect and confirm your site',
      body: 'Add your website address and confirm you own it with a quick domain or site check before any scan begins.',
    },
    {
      num: '02',
      title: 'Scan and score every surface',
      body: 'Asimply checks your website health, answer readiness, and AI discovery—clearly separating real facts from AI estimates.',
    },
    {
      num: '03',
      title: 'Review a ranked action plan',
      body: 'Findings turn into a prioritized to-do list in plain English, so you always know what matters most and why.',
    },
    {
      num: '04',
      title: 'Approve before anything goes live',
      body: 'Sensitive updates wait in your approval queue. Review the before-and-after preview, then approve or reject in one click.',
    },
    {
      num: '05',
      title: 'Confirm live and track results',
      body: 'After you approve, Asimply re-checks the live page to make sure the change took effect and tracks performance over time.',
    },
  ],
  stage01Panel: {
    title: 'Site ownership check',
    subtitle: 'Simple domain, site settings, or one-click confirmation',
    heading: 'Confirm you own this website',
    tabs: ['Domain check', 'Site settings', 'Direct connect'] as const,
    details: {
      'Domain check': {
        label: 'Confirmation code for your domain provider',
        summary: 'Paste this short verification code into your domain settings (takes under 2 minutes).',
        value: 'asimply-site-check-9821',
      },
      'Site settings': {
        label: 'WordPress, Webflow, or Shopify key',
        summary: 'Copy your workspace key into your website plugin or general settings panel.',
        value: 'workspace-key-example-4410',
      },
      'Direct connect': {
        label: 'Google Search Console auto-match',
        summary: 'Already verified in Google Search Console? Connect your Google account to confirm instantly.',
        value: 'Connect via Google Search Console',
      },
    },
    statusLabel: 'Verification status',
    statusValue: 'Not verified yet',
  },
} as const;

export const GOVERNANCE_COPY = {
  eyebrow: 'GOVERNANCE',
  h2Prefix: 'AI Autopilot. You stay in',
  h2Italic: 'control.',
  pillars: [
    {
      num: '01',
      title: 'Approval gates',
      body: 'Important updates wait for your permission before anything ever changes on your live website.',
      icon: 'ShieldCheck' as const,
    },
    {
      num: '02',
      title: 'Before and after, with undo',
      body: 'Every update includes a side-by-side preview and can be rolled back if you ever change your mind.',
      icon: 'History' as const,
    },
    {
      num: '03',
      title: 'Complete activity log',
      body: 'See exactly what changed, who approved it, and when Asimply confirmed it was working live.',
      icon: 'ScrollText' as const,
    },
  ],
  footnote: 'Deleting pages or removing content is always manual—AI never deletes your work.',
  timelineLabel: 'Verified activity log',
  timeline: [
    { step: 'Issue spotted', detail: 'Assistant noticed a missing page title on Plans page' },
    { step: 'Preview prepared', detail: 'Before and after comparison queued for review' },
    { step: 'Approved by you', detail: 'Approved in one click by workspace owner' },
    { step: 'Published safely', detail: 'Updated cleanly on your connected website' },
    { step: 'Confirmed live', detail: 'Live page re-checked to verify the update' },
  ],
} as const;

export const DATA_INTEGRITY_COPY = {
  eyebrow: 'DATA INTEGRITY',
  h2Prefix: 'Measured vs',
  h2Italic: 'estimated',
  intro:
    'Asimply keeps real website numbers strictly separate from AI test estimates so your team never confuses a prediction with a guaranteed result.',
  measured: {
    badge: 'MEASURED',
    heading: 'Real numbers from your connected tools',
    items: [
      'Google Search Console clicks, views, and click-through rate',
      'Google Analytics visitors arriving from organic search',
      'Bing Webmaster search keywords and crawl records',
      'Live website checks for broken pages, titles, and structure',
    ],
    chartLabel: 'Verified data',
    bars: [
      { label: 'Healthy live pages', value: 84, unit: 'Site check' },
      { label: 'Clean page links', value: 72, unit: 'Site check' },
      { label: 'Search clicks matched', value: 64, unit: 'Search Console' },
    ],
  },
  estimate: {
    badge: 'ESTIMATE',
    heading: 'Repeated checks across AI answer tools',
    items: [
      'ChatGPT, Gemini, and Perplexity question checks (2–5 runs each)',
      'Always shows the check date, AI assistant, and exact question asked',
      'Shows how often your brand appears and the high–low range',
      'AI answers change from run to run and are never guaranteed',
    ],
    chartLabel: '3 runs · Sample check',
    promptNote: 'Question tested: “Which platform helps teams manage SEO and AI search visibility?”',
    bars: [
      { label: 'ChatGPT', min: 35, avg: 52, max: 68, runs: '3 runs' },
      { label: 'Google Gemini', min: 40, avg: 58, max: 74, runs: '3 runs' },
      { label: 'Perplexity', min: 48, avg: 62, max: 79, runs: '3 runs' },
    ],
  },
} as const;

export const FACTS_COPY = {
  eyebrow: 'ARCHITECTURE',
  h2Prefix: 'Product facts, not',
  h2Italic: 'results.',
  facts: [
    { value: 3, label: 'search surfaces covered' },
    { value: 6, label: 'specialist AI helpers' },
    { value: 5, label: 'steps from check to verified result' },
  ],
} as const;

export const PRICING_COPY = {
  eyebrow: 'PRICING',
  h2Prefix: 'Plans built around verified sites and',
  h2Italic: 'crawl depth',
  note: 'Pricing subject to change.',
  plans: [
    {
      name: 'Starter',
      price: '₹2,999/mo',
      audience: 'For solo founders and single-site teams',
      highlighted: false,
      cta: 'Join the waitlist',
      specs: {
        websites: '1',
        pages: '250',
        aiChecks: '100',
        tasks: '25',
        members: '2',
      },
      bullets: [
        '1 verified website project',
        'Up to 250 pages per scan',
        '100 sampled AI visibility checks / mo',
        'Search & answer readiness audits',
        'Approval-gated task queue',
      ],
    },
    {
      name: 'Growth',
      price: '₹7,999/mo',
      audience: 'For scaling SaaS and B2B marketing teams',
      highlighted: true,
      cta: 'Join the waitlist',
      specs: {
        websites: '3',
        pages: '1,500',
        aiChecks: '500',
        tasks: '120',
        members: '6',
      },
      bullets: [
        '3 verified website projects',
        'Up to 1,500 pages per scan',
        '500 sampled AI visibility checks / mo',
        'Content Studio & WordPress updates',
        'Search Console & Analytics tracking',
      ],
    },
    {
      name: 'Professional',
      price: '₹14,999/mo',
      audience: 'For multi-product companies and growth teams',
      highlighted: false,
      cta: 'Join the waitlist',
      specs: {
        websites: '10',
        pages: '5,000',
        aiChecks: '2,000',
        tasks: '400',
        members: '15',
      },
      bullets: [
        '10 verified website projects',
        'Up to 5,000 pages per scan',
        '2,000 sampled AI visibility checks / mo',
        'Competitor brand mention tracking',
        'Team approval rules & activity logs',
      ],
    },
    {
      name: 'Agency',
      price: '₹29,999+/mo',
      audience: 'For agencies and multi-client teams',
      highlighted: false,
      cta: 'Talk to us',
      specs: {
        websites: '35',
        pages: '15,000',
        aiChecks: '6,000',
        tasks: '1,500',
        members: '40',
      },
      bullets: [
        '35+ verified client websites',
        'Up to 15,000 pages per scan',
        '6,000+ sampled AI visibility checks / mo',
        'Multi-organization switching & exports',
        'Dedicated onboarding & custom limits',
      ],
    },
  ],
} as const;

export const FAQ_ITEMS = [
  {
    question: 'What is Asimply?',
    answer:
      'Asimply helps your website get found across three places: Google Search (SEO), direct answer boxes (AEO), and AI assistants (GEO). It checks your site, gives you a clear action plan, and applies updates only after you approve them.',
  },
  {
    question: 'What do SEO, AEO, and GEO mean in plain English?',
    answer:
      'SEO helps your pages show up higher in Google search results. AEO organizes your pages and FAQs so search engines can answer customer questions clearly. GEO measures how often AI tools like ChatGPT, Gemini, and Perplexity mention your brand.',
  },
  {
    question: 'Do you guarantee #1 rankings or AI recommendations?',
    answer:
      'No—nobody can honestly guarantee rankings or AI mentions. Search results change daily and AI answers vary each time someone asks. Asimply gives you real numbers, honest estimates, and clear steps you can approve with confidence.',
  },
  {
    question: 'How does AI visibility checking work?',
    answer:
      'We ask your customer questions several times across ChatGPT, Gemini, and Perplexity, then track whether your brand is mentioned and which pages are cited. Because AI answers vary, we always show the test date, exact question, and number of runs.',
  },
  {
    question: 'Can AI change my website without my permission?',
    answer:
      'Never. Important updates always wait behind an approval step. You see a simple before-and-after preview first, then choose to approve or reject. Every action is recorded in your activity log, and deleting pages is always manual.',
  },
  {
    question: 'Which websites support one-click updates?',
    answer:
      'Direct updates work seamlessly with WordPress. If your site runs on another platform, Asimply still checks everything and gives your team a clear, plain-English checklist of what to update.',
  },
  {
    question: 'How is my website data handled?',
    answer:
      'Asimply only scans websites once you confirm you own them, and connects to tools like Google Search Console and Google Analytics only when you authorize access from your dashboard.',
  },
  {
    question: 'What if I have not connected Google Analytics or Search Console yet?',
    answer:
      'You can still verify your website and run a full health and answer-readiness check right away. Anything that needs Google data stays clearly marked as “Not measured yet” until you choose to connect.',
  },
] as const;

export const FINAL_CTA_COPY = {
  h2Prefix: 'Connect your website and see where you',
  h2Italic: 'stand.',
  button: 'Join the waitlist',
} as const;

export const FOOTER_COPY = {
  brandLine: 'One platform. Every search. Smarter growth.',
  columns: [
    {
      title: 'Product',
      links: [
        { label: 'Capabilities', to: '/#capabilities' },
        { label: 'How it works', to: '/#how-it-works' },
        { label: 'FAQ', to: '/#faq' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'Product overview', to: '/product' },
        { label: 'Methodology', to: '/methodology' },
        { label: 'Integrations', to: '/integrations' },
        { label: 'Join the waitlist', to: '/#hero-domain' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy policy', to: '/security' },
        { label: 'Terms of service', to: '/security' },
        { label: 'Data handling', to: '/security' },
      ],
    },
  ],
  copyright: '© 2026 Asimply. All rights reserved.',
} as const;

export const ROUTE_META = {
  home: {
    path: '/',
    title: 'Asimply — SEO, AEO and GEO platform',
    description:
      'Audit your site for Google, make content answer-ready, and measure visibility in AI answers, with approval-gated changes.',
    intro:
      'Asimply helps your business grow across Google Search, direct answers, and AI discovery—with plain-English recommendations and approval-gated updates.',
  },
  product: {
    path: '/product',
    title: 'Product — Asimply',
    description:
      'One platform for traditional search, answer engines and AI visibility, with measured and estimated data kept separate.',
    intro:
      'Asimply brings Google search health, customer answer readiness, and AI brand discovery together in one calm workspace.',
  },
  seoAudit: {
    path: '/product/seo-audit',
    title: 'Search audit tool — Asimply',
    description:
      'Check your verified site for broken links, missing titles, and visibility blockers, alongside Google Search trends.',
    intro:
      "Asimply's search audit checks your verified website and flags broken pages, duplicate links, and missing titles in plain English.",
  },
  aeo: {
    path: '/product/answer-engine-optimization',
    title: 'Answer readiness — Asimply',
    description:
      'Turn buyer questions into clear, trustworthy answers from facts your team confirms.',
    intro:
      'Answer readiness helps people and search engines find straight answers on your site, written strictly from facts your team confirms.',
  },
  aiVisibility: {
    path: '/product/ai-visibility',
    title: 'AI discovery tracking — Asimply',
    description:
      'See how often ChatGPT, Gemini and Perplexity mention your brand, with assistant, date, question and run count shown.',
    intro:
      'Asimply estimates your visibility in AI answers by testing real customer questions across ChatGPT, Gemini and Perplexity and recording brand mentions.',
  },
  aiAutopilot: {
    path: '/product/ai-autopilot',
    title: 'AI Autopilot with approval gates — Asimply',
    description:
      'Assistants prepare updates, you approve them. Clear previews, rollback support, and a full activity log.',
    intro:
      "Asimply's AI Autopilot prepares helpful updates for you, while keeping every sensitive change behind your approval and full activity log.",
  },
  pricing: {
    path: '/pricing',
    title: 'Pricing — Asimply',
    description:
      'Plans built around verified sites and scan depth. Pricing subject to change.',
    intro:
      'Asimply plans scale around verified websites, pages scanned, AI visibility checks, and team members.',
  },
  methodology: {
    path: '/methodology',
    title: 'Methodology: measured vs estimated — Asimply',
    description:
      'How Asimply separates real connected data from sampled AI estimates.',
    intro:
      'Measured data comes directly from verified tools like Google Search Console and live site checks. Estimates come from repeated AI question tests.',
  },
  integrations: {
    path: '/integrations',
    title: 'Integrations — Asimply',
    description:
      'Connect Google Search Console, Google Analytics 4, Bing Webmaster Tools, WordPress, OpenAI, Gemini and Perplexity.',
    intro:
      'Asimply connects seamlessly with Google Search Console, Google Analytics 4, Bing Webmaster Tools, WordPress, OpenAI, Gemini and Perplexity.',
  },
  security: {
    path: '/security',
    title: 'Security and data handling — Asimply',
    description:
      'How Asimply verifies ownership, protects connected data and keeps every change under your approval.',
    intro:
      'Asimply only scans websites after you verify ownership and keeps every live update behind your approval and activity log.',
  },
  designSystem: {
    path: '/design-system',
    title: 'Design System — Asimply',
    description: 'Internal design system and component specification for Asimply.',
    intro: 'Internal reference for Asimply typography, color tokens, Measured vs Estimate cards, and logo geometry.',
  },
} as const;
