export type PortfolioProject = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  tags: string[];
  accent: string;
  highlights: string[];
  url?: string;
  image: string;
};

export const services = [
  {
    id: 'process',
    title: 'Process Optimisation',
    icon: 'flow',
    description:
      'Map your workflows, find the bottlenecks, and redesign how work moves through your business — fewer clicks, fewer handoffs, fewer things falling through the cracks.',
    outcomes: ['Workflow audits', 'Tool consolidation', 'Automation roadmaps', 'ROI modelling'],
  },
  {
    id: 'ai',
    title: 'AI Consulting',
    icon: 'spark',
    description:
      'Practical AI that earns its keep — not demos for the sake of demos. From review automation to face recognition pipelines, I build systems that integrate with how you already work.',
    outcomes: ['LLM integration', 'Intelligent automation', 'Human-in-the-loop design', 'Cost-aware architecture'],
  },
  {
    id: 'engineering',
    title: 'Full-Stack Engineering',
    icon: 'code',
    description:
      'End-to-end product builds: Next.js apps, APIs, payments, auth, queues, and the infrastructure to keep them running. Shipped, not slideware.',
    outcomes: ['SaaS platforms', 'API design', 'Stripe & billing', 'Production deployment'],
  },
] as const;

export const portfolio: PortfolioProject[] = [
  {
    id: 'reputiq',
    name: 'ReputIQ',
    tagline: 'AI review management for local businesses',
    description:
      'Full SaaS platform that auto-replies to positive Google reviews, routes negative ones for human approval, and delivers weekly sentiment insights. Includes email outreach campaigns, revenue audit tooling, and Stripe billing.',
    category: 'AI SaaS',
    tags: ['React', 'Express', 'Prisma', 'OpenRouter', 'Stripe', 'BullMQ'],
    accent: '#3B9EFF',
    highlights: [
      'Human-in-the-loop AI reply generation',
      'Multi-provider email with deliverability tracking',
      'Google Business Profile integration',
    ],
    url: 'https://reputiq.co',
    image: '/portfolio/reputiq.png',
  },
  {
    id: 'capturedinlife',
    name: 'CapturedInLife',
    tagline: 'AI-powered photo galleries',
    description:
      'Photography platform with AWS Rekognition face clustering, keyword search, selfie matching, and Stripe subscriptions. Photographers upload once; guests find themselves in seconds.',
    category: 'AI + Media',
    tags: ['Next.js', 'Supabase', 'AWS Rekognition', 'S3', 'Stripe', 'Sharp'],
    accent: '#8B7355',
    highlights: [
      'Face clustering with searchable labels',
      'Presigned upload pipeline with AI processing',
      'Whitelabel gallery branding per photographer',
    ],
    url: 'https://capturedinlife.com',
    image: '/portfolio/capturedinlife.png',
  },
  {
    id: 'overheat',
    name: 'Overheat',
    tagline: 'Valorant tournament platform',
    description:
      'Full esports tournament management — bracket generation, map veto, captain scheduling, Discord bot integration, live Henrik API stats, team balancing via simulated annealing, and community leaderboards.',
    category: 'Complex Systems',
    tags: ['Next.js 16', 'tRPC', 'Prisma', 'Discord.js', 'NextAuth'],
    accent: '#FF4655',
    highlights: [
      '5 tournament formats including Swiss & groups',
      'Discord webhook bot with slash commands',
      '40+ achievement system with power ratings',
    ],
    url: 'https://overheat.live',
    image: '/portfolio/overheat.png',
  },
  {
    id: 'tradereadymedia',
    name: 'TradeReady Media',
    tagline: 'Websites for UK trades',
    description:
      'Productized agency site selling fixed-price websites and local SEO to plumbers, electricians, and trades. Stripe Checkout, order management, client portal, and portfolio gallery — tradereadymedia.com.',
    category: 'Agency + Commerce',
    tags: ['Next.js', 'Drizzle', 'Stripe', 'Postgres', 'shadcn/ui'],
    accent: '#E8A849',
    highlights: [
      'One-off GBP packages from £300',
      'Full checkout → onboarding → portal flow',
      'Motion-rich marketing with scroll parallax',
    ],
    url: 'https://tradereadymedia.com',
    image: '/portfolio/tradereadymedia.png',
  },
  {
    id: 'bigchange',
    name: 'ARS In-house',
    tagline: 'Modern field service platform',
    description:
      'White-labelled replacement for BigChange — live dispatch map, drag-drop scheduling, CRM with site notes, finance export, and engineer PWA. Built to fix the clunky UX and buried reporting that FSM users complain about.',
    category: 'Process + Product',
    tags: ['React', 'TypeScript', 'Leaflet', 'Turbo monorepo', 'PWA'],
    accent: '#059669',
    highlights: [
      '⌘K command palette across jobs & customers',
      'Real-time dispatch with van click-select',
      'Unlimited quote text — no character limits',
    ],
    image: '/portfolio/bigchange.png',
  },
];

export const processSteps = [
  { step: '01', title: 'Discover', detail: 'Understand your operations, pain points, and what success looks like.' },
  { step: '02', title: 'Diagnose', detail: 'Map workflows, measure waste, and identify where AI or automation actually helps.' },
  { step: '03', title: 'Design', detail: 'Architect the solution — tools, integrations, and a realistic delivery plan.' },
  { step: '04', title: 'Deliver', detail: 'Build, deploy, and hand over something that works in production.' },
];
