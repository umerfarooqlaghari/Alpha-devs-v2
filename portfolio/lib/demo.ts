/**
 * PREVIEW-ONLY CONTENT — NOT REAL CLIENT WORK.
 *
 * These are invented placeholder projects used to preview the layout before
 * the database is populated. They are only ever rendered when
 * NEXT_PUBLIC_PORTFOLIO_DEMO === 'true' AND the API returns no projects,
 * and the site shows a visible "Preview content" banner while they are live.
 * Delete this file once real case studies are in the admin.
 */
import type { Project } from './types';

/** Placeholder plate art. Light and structured so it survives the duotone
 *  treatment the portfolio applies to every image. */
const cover = (seed: number) => {
    const r = (n: number) => {
        const x = Math.sin(seed * 999 + n) * 10000;
        return x - Math.floor(x);
    };
    const bars = Array.from({ length: 13 }, (_, i) => {
        const w = 90 + r(i) * 520;
        const y = 96 + i * 46;
        const o = (0.10 + r(i + 40) * 0.30).toFixed(2);
        return `<rect x="${96 + r(i + 20) * 60}" y="${y}" width="${w}" height="12" rx="6" fill="#fff" opacity="${o}"/>`;
    }).join('');
    const panels = Array.from({ length: 3 }, (_, i) => {
        const x = 720 + i * 150;
        const h = 150 + r(i + 70) * 330;
        return `<rect x="${x}" y="${640 - h}" width="118" height="${h}" rx="10" fill="#fff" opacity="${(0.13 + r(i + 80) * 0.26).toFixed(2)}"/>`;
    }).join('');
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stop-color="#8E8E96"/>
          <stop offset="55%" stop-color="#4A4A52"/>
          <stop offset="100%" stop-color="#232329"/>
        </linearGradient>
        <radialGradient id="l" cx="${22 + seed * 9}%" cy="16%" r="72%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.44"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1200" height="750" fill="url(#g)"/>
      <rect width="1200" height="750" fill="url(#l)"/>
      <g>${bars}${panels}</g>
      <rect x="64" y="56" width="1072" height="638" rx="18" fill="none" stroke="#fff" stroke-opacity="0.26"/>
      <circle cx="${180 + seed * 70}" cy="${600}" r="${46 + seed * 10}" fill="none" stroke="#fff" stroke-opacity="0.3" stroke-width="2"/>
    </svg>`
    );
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const logo = (text: string, color: string) =>
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="80" viewBox="0 0 320 80">
      <circle cx="40" cy="40" r="17" fill="${color}"/>
      <circle cx="40" cy="40" r="26" fill="none" stroke="${color}" stroke-opacity="0.45"/>
      <text x="82" y="52" font-family="Helvetica,Arial,sans-serif" font-size="30"
            font-weight="600" letter-spacing="1" fill="#F5F5F7">${esc(text)}</text>
    </svg>`
    );

const base = {
    videoUrl: null,
    caseStudyUrl: null,
    repoUrl: null,
    status: 'PUBLISHED' as const,
};

export const DEMO_PROJECTS: Project[] = [
    {
        ...base,
        id: 'demo-1',
        title: 'Visa Agency Operating System',
        slug: 'visa-agency-operating-system',
        clientName: 'Meridian Travel Group',
        category: 'SaaS Platform',
        industry: 'Travel & Immigration',
        summary:
            'A white-label platform that replaced four disconnected tools with one workspace for agents, suppliers and travellers.',
        description:
            'Meridian ran its visa business across spreadsheets, email threads and two legacy portals that could not talk to each other. We designed and shipped a single multi-tenant platform with four role-aware portals, a shared document pipeline, and automated status tracking that customers can follow end to end.',
        challenge:
            'Four disconnected systems meant every application was re-keyed three times. Agents lost roughly an hour per file to admin, and travellers had no visibility into where their application actually stood.',
        solution:
            'One multi-tenant platform with role-scoped portals for agents, suppliers, travellers and super admins. A shared document engine handles upload, OCR and validation once, then propagates to every portal in real time.',
        outcome:
            'Processing time per application fell by more than half, and support tickets asking "where is my application" dropped to near zero after the traveller portal launched.',
        heroImage: cover(1),
        thumbnail: cover(1),
        clientLogo: logo('MERIDIAN', '#B9A6FF'),
        brandColor: '#B9A6FF',
        liveUrl: 'https://example.com',
        year: '2026',
        duration: '5 months',
        teamSize: '6 engineers',
        techStack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'AWS S3', 'Stripe'],
        services: ['Product Design', 'Frontend', 'Backend', 'DevOps', 'QA'],
        featured: true,
        order: 0,
        images: [
            { id: 'd1a', url: cover(2), publicId: null, caption: 'Agent workspace', order: 0 },
            { id: 'd1b', url: cover(3), publicId: null, caption: 'Traveller status tracker', order: 1 },
            { id: 'd1c', url: cover(4), publicId: null, caption: 'Super admin controls', order: 2 },
        ],
        metrics: [
            { id: 'm1', value: '−54%', label: 'Application processing time', order: 0 },
            { id: 'm2', value: '4→1', label: 'Systems consolidated', order: 1 },
            { id: 'm3', value: '12k+', label: 'Applications processed', order: 2 },
        ],
        testimonial: {
            id: 't1',
            quote:
                'They understood our operation better than the vendors we had used for years. The platform paid for itself inside two quarters.',
            author: 'Priya Raman',
            role: 'Director of Operations',
            company: 'Meridian Travel Group',
            avatar: null,
        },
    },
    {
        ...base,
        id: 'demo-2',
        title: 'Document Intelligence Pipeline',
        slug: 'document-intelligence-pipeline',
        clientName: 'Northbank Financial',
        category: 'AI & Automation',
        industry: 'Financial Services',
        summary:
            'An extraction pipeline that turns messy PDF statements into structured, reviewable data in under nine seconds.',
        description:
            'Northbank onboarded commercial clients by hand-reading bank statements. We built an ingestion pipeline that classifies documents, extracts line items, flags low-confidence fields for human review, and writes clean records straight into their underwriting system.',
        challenge:
            'Analysts spent two to three hours per onboarding manually transcribing statements, and transcription errors were surfacing late in the credit process.',
        solution:
            'A queue-based pipeline with document classification, layout-aware extraction, and a confidence-scored review UI so analysts only look at the fields the model is unsure about.',
        outcome:
            'Onboarding dropped from hours to minutes, with an audit trail on every field that a human touched.',
        heroImage: cover(2),
        thumbnail: cover(2),
        clientLogo: logo('NORTHBANK', '#8FE3C4'),
        brandColor: '#8FE3C4',
        liveUrl: null,
        year: '2025',
        duration: '3 months',
        teamSize: '4 engineers',
        techStack: ['Python', 'FastAPI', 'Postgres', 'Redis', 'React', 'Docker'],
        services: ['AI Engineering', 'Backend', 'Internal Tooling'],
        featured: true,
        order: 1,
        images: [
            { id: 'd2a', url: cover(5), publicId: null, caption: 'Review queue', order: 0 },
            { id: 'd2b', url: cover(6), publicId: null, caption: 'Confidence scoring', order: 1 },
        ],
        metrics: [
            { id: 'm4', value: '8.6s', label: 'Median document turnaround', order: 0 },
            { id: 'm5', value: '97.2%', label: 'Field-level accuracy', order: 1 },
            { id: 'm6', value: '−88%', label: 'Manual review load', order: 2 },
        ],
        testimonial: {
            id: 't2',
            quote:
                'We expected a proof of concept. We got something our analysts now refuse to work without.',
            author: 'Daniel Okafor',
            role: 'Head of Credit Operations',
            company: 'Northbank Financial',
            avatar: null,
        },
    },
    {
        ...base,
        id: 'demo-3',
        title: 'Storefront & Booking Experience',
        slug: 'storefront-booking-experience',
        clientName: 'Atlas Retreats',
        category: 'E-Commerce',
        industry: 'Hospitality',
        summary:
            'A rebuilt booking funnel that cut the path from landing page to confirmed reservation down to three steps.',
        description:
            'Atlas was losing bookings in a six-step checkout built on an ageing template. We rebuilt the storefront around a three-step flow with live availability, saved traveller profiles, and a payment step that never leaves the page.',
        challenge:
            'A six-step checkout with a full page reload between each step. Mobile users abandoned at roughly twice the desktop rate.',
        solution:
            'A three-step flow with optimistic availability checks, persisted state across sessions, and inline payment. Everything was designed mobile-first and shipped behind a staged rollout.',
        outcome:
            'Mobile conversion more than doubled, and average booking value rose as upsells finally had room to breathe.',
        heroImage: cover(3),
        thumbnail: cover(3),
        clientLogo: logo('ATLAS', '#F5C08A'),
        brandColor: '#F5C08A',
        liveUrl: 'https://example.com',
        year: '2025',
        duration: '10 weeks',
        teamSize: '3 engineers',
        techStack: ['Next.js', 'Tailwind CSS', 'Stripe', 'Sanity', 'Vercel'],
        services: ['UX Design', 'Frontend', 'CRO'],
        featured: true,
        order: 2,
        images: [
            { id: 'd3a', url: cover(7), publicId: null, caption: 'Three-step checkout', order: 0 },
        ],
        metrics: [
            { id: 'm7', value: '+118%', label: 'Mobile conversion rate', order: 0 },
            { id: 'm8', value: '6→3', label: 'Checkout steps', order: 1 },
            { id: 'm9', value: '+23%', label: 'Average booking value', order: 2 },
        ],
        testimonial: null,
    },
    {
        ...base,
        id: 'demo-4',
        title: 'Field Operations Mobile App',
        slug: 'field-operations-mobile-app',
        clientName: 'Grid & Co.',
        category: 'Mobile App',
        industry: 'Energy',
        summary:
            'An offline-first app that lets inspection crews complete reports without a signal and sync the moment they surface.',
        description:
            'Crews working remote sites were filling in paper forms and re-entering them at the depot each evening. We shipped an offline-first mobile app with structured checklists, photo capture, GPS stamping and conflict-safe sync.',
        challenge:
            'No connectivity at most sites, and a paper trail that meant reports reached head office two to three days late.',
        solution:
            'A local-first data layer with deterministic conflict resolution, background sync, and a supervisor dashboard that shows report status across every crew.',
        outcome:
            'Reports now land the same day, and the depot data-entry role was redeployed to field work.',
        heroImage: cover(4),
        thumbnail: cover(4),
        clientLogo: logo('GRID & CO', '#7FC4F5'),
        brandColor: '#7FC4F5',
        liveUrl: null,
        year: '2025',
        duration: '4 months',
        teamSize: '5 engineers',
        techStack: ['React Native', 'SQLite', 'Node.js', 'Postgres', 'Expo'],
        services: ['Mobile', 'Backend', 'Design System'],
        featured: false,
        order: 3,
        images: [],
        metrics: [
            { id: 'm10', value: 'Same day', label: 'Report turnaround (was 2–3 days)', order: 0 },
            { id: 'm11', value: '100%', label: 'Offline capability', order: 1 },
        ],
        testimonial: {
            id: 't4',
            quote: 'The crews adopted it in a week without a single training session. That has never happened here.',
            author: 'Helen Marsh',
            role: 'Operations Manager',
            company: 'Grid & Co.',
            avatar: null,
        },
    },
    {
        ...base,
        id: 'demo-5',
        title: 'Analytics Command Centre',
        slug: 'analytics-command-centre',
        clientName: 'Vantage Logistics',
        category: 'Data & Analytics',
        industry: 'Logistics',
        summary:
            'A single dashboard replacing eleven weekly reports, with alerting that reaches the right manager in minutes.',
        description:
            'Vantage leadership made decisions from eleven separate weekly reports that rarely agreed with each other. We built a unified warehouse, a metrics layer with one definition per KPI, and a real-time command centre on top.',
        challenge:
            'Eleven reports, four definitions of "on-time delivery", and a two-day lag before anyone saw a problem.',
        solution:
            'A modelled warehouse with a single source of truth per metric, incremental pipelines, and threshold alerting routed by service area.',
        outcome:
            'Leadership meetings now start from one number everyone agrees on, and exceptions surface within minutes instead of days.',
        heroImage: cover(5),
        thumbnail: cover(5),
        clientLogo: logo('VANTAGE', '#C9A6FF'),
        brandColor: '#C9A6FF',
        liveUrl: null,
        year: '2024',
        duration: '6 months',
        teamSize: '4 engineers',
        techStack: ['dbt', 'Snowflake', 'Airflow', 'Next.js', 'Recharts'],
        services: ['Data Engineering', 'Analytics', 'Frontend'],
        featured: false,
        order: 4,
        images: [],
        metrics: [
            { id: 'm12', value: '11→1', label: 'Reports consolidated', order: 0 },
            { id: 'm13', value: '< 5 min', label: 'Exception alert latency', order: 1 },
        ],
        testimonial: null,
    },
    {
        ...base,
        id: 'demo-6',
        title: 'Design System & Brand Refresh',
        slug: 'design-system-brand-refresh',
        clientName: 'Lumen Health',
        category: 'Branding & Design',
        industry: 'Healthcare',
        summary:
            'A component library and refreshed identity that took new feature design from weeks to days.',
        description:
            'Lumen had three products that looked like they came from three companies. We built one accessible component library, documented the rules behind it, and migrated the flagship product onto it.',
        challenge:
            'Inconsistent interfaces across three products, with accessibility gaps that were blocking an enterprise deal.',
        solution:
            'A token-driven design system with documented usage, WCAG AA contrast throughout, and a migration path that shipped incrementally rather than in one risky rewrite.',
        outcome:
            'New feature design now takes days rather than weeks, and the accessibility audit passed on the first attempt.',
        heroImage: cover(6),
        thumbnail: cover(6),
        clientLogo: logo('LUMEN', '#8FE3C4'),
        brandColor: '#8FE3C4',
        liveUrl: null,
        year: '2024',
        duration: '3 months',
        teamSize: '3 designers',
        techStack: ['Figma', 'Storybook', 'React', 'Radix UI', 'Tailwind CSS'],
        services: ['Brand', 'Design System', 'Accessibility'],
        featured: false,
        order: 5,
        images: [],
        metrics: [
            { id: 'm14', value: 'WCAG AA', label: 'Passed on first audit', order: 0 },
            { id: 'm15', value: '64', label: 'Components shipped', order: 1 },
        ],
        testimonial: null,
    },
];
