// Content for the home page. Case-study copy comes from the Alpha-Devs case-study
// documents; edit it here.

export type ThemeName = 'ink' | 'paper' | 'signal' | 'velogo' | 'route' | 'pgnet' | 'forty';

/** [background, foreground, accent] */
export const THEMES: Record<ThemeName, [string, string, string]> = {
    ink: ['#0c0d10', '#ece9e1', '#ff5b23'],
    paper: ['#ece9e1', '#0c0d10', '#1f3bff'],
    signal: ['#ff5b23', '#0c0d10', '#0c0d10'],
    velogo: ['#ece6ff', '#170d33', '#6b2bea'],
    route: ['#eef0ea', '#0f1a12', '#17994a'],
    pgnet: ['#0e2a26', '#e6f0ec', '#f2a65a'],
    forty: ['#0f2a20', '#f3ebd8', '#d9a72b'],
};

export interface Callout {
    /** top of the highlighted region, in % of the screen height */
    top: number;
    /** height of the highlighted region, in % */
    height: number;
    title: string;
    text: string;
}

export interface CaseStudy {
    id: Exclude<ThemeName, 'ink' | 'paper' | 'signal'>;
    name: string;
    kind: string;
    lead: string;
    challenge: string;
    built: string;
    hero: string;
    calls: Callout[];
    fan: { img: string; label: string }[];
    features: string[];
}

export const CASES: CaseStudy[] = [
    {
        id: 'velogo',
        name: 'Velogo',
        kind: 'Merchant & driver apps · last-mile delivery',
        lead: 'Restaurants post an order by scanning its receipt. A nearby verified driver picks it up.',
        challenge:
            'Small restaurants and shops pay high commissions to delivery marketplaces, or coordinate their own drivers over WhatsApp. They needed any order delivered, phone and walk-in included, at a flat, predictable price.',
        built: 'Two connected apps on one platform. Merchants post, drivers pick up from a shared pool, and both sides get live tracking, messaging and clear reporting, paid for with prepaid credits.',
        hero: 'velogo_hero',
        calls: [
            { top: 13, height: 35, title: 'Live map', text: 'Driver, pickup and both drop-offs drawn as one route.' },
            { top: 51, height: 12, title: 'The offer', text: 'Pay, distance and time shown before the driver commits.' },
            { top: 64, height: 19, title: 'Multi-drop stops', text: 'Every stop listed up front. No surprises after accepting.' },
            { top: 85, height: 9, title: 'Accept or decline', text: 'One decision, one tap, against a countdown.' },
        ],
        fan: [
            { img: 'velogo_k0', label: 'Sign up' },
            { img: 'velogo_k1', label: 'Driver onboarding' },
            { img: 'velogo_k2', label: 'Order details' },
            { img: 'velogo_k3', label: 'Order pool' },
        ],
        features: [
            'Receipt scan, upload or phone order',
            'Live orders board with prep timers',
            'Order pool with multi-drop routes',
            'Live riders map',
            'In-app messaging',
            'Analytics over 7, 30, 90 days',
            'Hybrid fleet settings',
            'Prepaid credits',
        ],
    },
    {
        id: 'route',
        name: 'In Tha Route',
        kind: 'Fleet operations & finance · iOS app',
        lead: "A command centre for a multi-company delivery fleet, in the operator's pocket.",
        challenge:
            'The operator runs delivery routes across several depots and companies. Vans, compliance dates, cash across accounts and four-weekly driver pay lived in separate spreadsheets and banking apps.',
        built: "One mobile app that shows every van on a live map, flags MOT and service deadlines, rolls up cash and P&L across entities, and calculates each driver's remittance, including VAT and deductions.",
        hero: 'route_hero',
        calls: [
            { top: 19, height: 25, title: 'Cash, all accounts', text: 'Available cash across entities, against the last pay cycle.' },
            { top: 46, height: 12, title: 'Needs attention', text: 'MOT dates and route shortfalls surface before they bite.' },
            { top: 60, height: 28, title: 'Live dispatch', text: 'Vans on the road right now, by depot.' },
            { top: 89, height: 8, title: 'Five rooms', text: 'Home, Dispatch, Fleet, Finance, Pay & Tax.' },
        ],
        fan: [
            { img: 'route_f1', label: 'Live dispatch' },
            { img: 'route_f2', label: 'Fleet & compliance' },
            { img: 'route_f3', label: 'Multi-entity finance' },
            { img: 'route_f4', label: 'Payroll, VAT & disputes' },
        ],
        features: [
            'Live map by depot',
            'Fleet register with MOT & service tracking',
            'Damage-escrow per van',
            'Entity switcher',
            'P&L split and director drawings',
            'Searchable ledger',
            'Driver remittances',
            'VAT returns & audit vault',
        ],
    },
    {
        id: 'pgnet',
        name: 'PG NET',
        kind: 'Services marketplace · iOS app',
        lead: 'Property services, building materials and expert advice in one app, with an assistant that only books when you say so.',
        challenge:
            'Property owners and facility managers juggle separate apps and phone calls for cleaning, removals, repairs, materials and professional advice, with no easy way to compare price, delivery or reliability.',
        built: 'A single marketplace: book vetted service teams, buy materials from competing sellers, and consult licensed experts. An assistant compares options and hands over to a real person when needed.',
        hero: 'pgnet_k0',
        calls: [
            { top: 25, height: 7, title: 'Ask for anything', text: 'Services, products and experts from one search, typed or spoken.' },
            { top: 32, height: 11, title: 'The assistant', text: 'Compares offers. Never books or pays without confirmation.' },
            { top: 44, height: 9, title: 'Live tracking', text: 'The team on its way, with minutes to arrival.' },
            { top: 55, height: 26, title: 'Eight categories', text: 'Area-based pricing across every service.' },
        ],
        fan: [
            { img: 'pgnet_k1', label: 'Product & sellers' },
            { img: 'pgnet_k2', label: 'Bookings' },
            { img: 'pgnet_k3', label: 'Booking details' },
        ],
        features: [
            '8 service categories',
            'Multi-seller materials shop',
            'Bulk quotes for site orders',
            'Assistant with human handoff',
            'Chat, video or in-person experts',
            'Live team tracking',
            'Check-in codes',
            'VAT receipts',
        ],
    },
    {
        id: 'forty',
        name: 'Forty Strong',
        kind: 'Fitness app · React Native',
        lead: 'Strength training for men over 40, built for stiff joints and busy weeks.',
        challenge:
            'Men over 40 are poorly served by fitness apps built for 25-year-olds. They need training that respects stiff joints and busy weeks, and that still builds real strength.',
        built: 'A React Native app with 12-week programmes, a daily body check-in that adapts the session, guided timers with coaching cues, and progress, milestones and club challenges to keep motivation high.',
        hero: 'forty_k0',
        calls: [
            { top: 25, height: 41, title: 'Today', text: 'The session is already chosen. One button starts it.' },
            { top: 67, height: 11, title: 'The week', text: 'Done, today and still to come, at a glance.' },
            { top: 79, height: 10, title: 'Body check-in', text: 'Fresh, Steady or Sore knees. The session adapts.' },
            { top: 90, height: 9, title: 'Timer on the thumb', text: 'EMOM, AMRAP and Tabata, one tap away.' },
        ],
        fan: [
            { img: 'forty_k1', label: 'Workout' },
            { img: 'forty_k2', label: 'Tabata timer' },
            { img: 'forty_k3', label: 'Recovery' },
        ],
        features: [
            'The 40+ Reset',
            'Strong After 40',
            'Exercise swaps for sore joints',
            'EMOM · AMRAP · Tabata',
            'Video library with coaching cues',
            'Progress charts',
            'Milestones',
            'Monthly leaderboard',
        ],
    },
];

export interface IndexRow {
    name: string;
    text: string;
    tags: string;
    /** preview image in /public/home, without extension */
    img?: string;
    /** live product link */
    href?: string;
}

export const ROWS: IndexRow[] = [
    {
        name: 'Construct Scenery',
        text: 'The crew, payroll and production back-office for a film & TV scenery builder.',
        tags: 'Web · Tablet · Next.js · AWS',
        img: 'construct_laptop',
        href: 'https://theoffice.constructscenery.co.uk',
    },
    {
        name: 'Phoenix Compliancy',
        text: 'A staff console and a secure client portal for reports, assessments and certificates.',
        tags: 'Compliance · UK',
    },
    {
        name: 'Nomad Survey Builder',
        text: 'White-label, multi-tenant surveys and HR forms for Ascend.',
        tags: 'Multi-tenant SaaS',
        img: 'construct_tablet',
    },
    { name: 'Mentore', text: 'A secure LMS for exam prep and live cohorts.', tags: 'Ed-tech', href: 'https://mentore.app' },
    {
        name: 'Lark-Med',
        text: 'Ambulance tracking and dispatch intelligence in one command centre.',
        tags: 'Healthcare · Vision · Maps',
        img: 'lark_dash',
    },
    {
        name: 'Alpha Surveillance',
        text: 'The cameras are already on the wall. We make them watch the rules.',
        tags: 'Our product · Live POC, Dawlance',
        img: 'lark_map',
        href: 'https://surveillance.alpha-devs.cloud',
    },
    {
        name: 'ERP Query Intelligence',
        text: 'Ask your ERP anything. Forecasts and answers from live sales, finance and inventory data.',
        tags: 'Our product · Mobile + Web',
    },
];

export interface FloorItem {
    img: string;
    target: CaseStudy['id'];
    app: string;
    label: string;
    x: number;
    y: number;
    width: number;
    rotate: number;
    depth: number;
}

const item = (
    img: string,
    target: CaseStudy['id'],
    app: string,
    label: string,
    x: number,
    y: number,
    width: number,
    rotate: number,
    depth: number
): FloorItem => ({ img, target, app, label, x, y, width, rotate, depth });

/** Screens scattered on the draggable "studio floor". Positions are px from its centre. */
export const FLOOR: FloorItem[] = [
    item('velogo_hero', 'velogo', 'Velogo', 'driver offer', -120, -250, 250, -6, 1.15),
    item('route_f1', 'route', 'In Tha Route', 'live dispatch', -560, -120, 220, 5, 0.9),
    item('forty_k2', 'forty', 'Forty Strong', 'tabata timer', 260, -330, 210, 7, 1),
    item('pgnet_k0', 'pgnet', 'PG NET', 'home', 520, 40, 240, -4, 1.2),
    item('route_hero', 'route', 'In Tha Route', 'home', -940, -380, 230, -8, 1.05),
    item('velogo_k3', 'velogo', 'Velogo', 'order pool', -860, 250, 210, 6, 0.85),
    item('forty_k0', 'forty', 'Forty Strong', 'today', 920, -360, 230, 4, 0.9),
    item('pgnet_k1', 'pgnet', 'PG NET', 'sellers compete', -300, 330, 200, 9, 0.8),
    item('route_f3', 'route', 'In Tha Route', 'finance', 1240, 120, 220, -7, 1.1),
    item('forty_k1', 'forty', 'Forty Strong', 'workout', 160, 300, 205, -5, 0.95),
    item('velogo_k2', 'velogo', 'Velogo', 'order details', -1320, -60, 215, 8, 1),
    item('pgnet_k3', 'pgnet', 'PG NET', 'booking', 860, 420, 200, 5, 0.85),
    item('route_f4', 'route', 'In Tha Route', 'pay & tax', -1300, 420, 200, -5, 0.9),
    item('forty_k3', 'forty', 'Forty Strong', 'recovery', 1560, -300, 215, 6, 1),
    item('velogo_k1', 'velogo', 'Velogo', 'onboarding', 1620, 360, 200, -6, 0.8),
];

export const FLOOR_WORDS = [
    { text: 'MOBILE', x: -1500, y: -640, depth: 0.6 },
    { text: 'INTERNAL', x: -400, y: 520, depth: 0.55 },
];

export const FLOOR_DIMS = [
    { x: -380, y: -420, width: 260 },
    { x: 700, y: -200, width: 180 },
    { x: -1100, y: 120, width: 200 },
    { x: 1200, y: -120, width: 220 },
];

export const TRUSTED_BY = [
    'Construct Scenery',
    'Grabengo',
    'Phoenix Compliancy Management',
    'Ascend',
    'Mentore',
    'Lark-Med',
    'Dawlance',
    'Cenrjy Pharmaceuticals',
    'RAD Ops',
];

export const LAYERS = [
    {
        tag: '01 · Interface',
        title: 'What people touch',
        text: 'Mobile apps, designed screen by screen, built native-quality for iOS and Android.',
    },
    {
        tag: '02 · Logic',
        title: 'The rules you already run by',
        text: 'Internal software that replaces the spreadsheet, the WhatsApp group and the person who "just knows".',
    },
    {
        tag: '03 · Data',
        title: 'One source of truth',
        text: 'Orders, people and money in one place, with agents and vision models that read it for you.',
    },
    {
        tag: '04 · Cloud',
        title: 'Runs while you sleep',
        text: 'Infrastructure sized for the day it gets busy, not just for launch day.',
    },
    {
        tag: '05 · Security',
        title: 'Locked by default',
        text: 'Tenant isolation, audit trails and access control drawn in from the first sheet.',
    },
];

export const SERVICES = [
    {
        title: 'GTM',
        text: 'An outbound engine that finds, enriches, sequences and closes.',
        small: 'Find · Enrich · Sequence · Automate · Close',
    },
    {
        title: 'Marketing',
        text: 'The pages, content and campaigns that bring the right people to the door.',
        small: 'SEO & AEO · Content · Paid ads · Landing pages · Analytics',
    },
    {
        title: 'Cloud',
        text: 'Architecture, deployment and the boring reliability work nobody sees.',
        small: 'AWS · Multi-tenant · Edge + cloud',
    },
    {
        title: 'AI',
        text: 'Agents that do the work, and vision that watches real sites.',
        small: 'Sales Agent Console · AI Appointment Agent · AttendFace',
    },
    {
        title: 'Cyber security',
        text: 'Reviews, hardening and secure-by-design builds for the systems above.',
        small: 'Access control · Audit trails · Data isolation',
    },
];

export const STEPS = [
    { when: 'Week 0', title: 'Map it', text: 'We sit with the people who do the work and draw how it really runs.' },
    { when: 'Then', title: 'Draw it', text: 'Clickable screens before a line of production code. You approve what you can see.' },
    { when: 'Then', title: 'Build it', text: 'Short cycles, a build in your hand every week, nothing hidden until the end.' },
    { when: 'After launch', title: 'Run it', text: 'We stay on: monitoring, fixes and the next thing your users ask for.' },
];

export interface Testimonial {
    id?: string;
    author: string;
    role: string;
    company: string;
    quote: string;
}

/**
 * Shown only if the testimonials API cannot be reached when the page is rendered.
 * These are the opening lines of real reviews from the site's testimonials.
 */
export const FALLBACK_TESTIMONIALS: Testimonial[] = [
    {
        author: 'Ben Keville',
        role: 'Owner',
        company: 'Momentum Accounting',
        quote: 'Umer and his team have been fantastic on my project from start to finish. 10/10 I will be using them again.',
    },
    { author: 'Warren Lever', role: 'Owner', company: 'Construction Scenery', quote: 'An incredible experience.' },
    {
        author: 'Mudassir',
        role: 'Product Manager',
        company: 'Ascend Development',
        quote: 'We had a very positive experience working with the team on the development of our 360-degree feedback platform.',
    },
    {
        author: 'Austin',
        role: 'Owner',
        company: 'Art Prints & Apparel',
        quote: 'Muhammad was very professional and responsive during the entire project.',
    },
];

export const BOOKING_CALENDAR_URL = 'https://calendar.app.google/LtycgFHpbQer2QXr9';

/** Offered call times, London time. */
export const BOOKING_SLOTS = ['10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '16:00', '16:30'];
