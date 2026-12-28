import { CASES, ROWS, type CaseStudy, type IndexRow } from '@/components/home/data';

/**
 * Pages for people searching for a kind of work rather than for us by name. Every claim here comes from the
 * home page's case studies, its process section or a testimonial already on the site.
 */
export interface Landing {
    path: string;
    /** <title> and the description under it in search results */
    title: string;
    description: string;
    /** short name used in breadcrumbs, links and schema.org */
    name: string;
    kicker: string;
    h1: [plain: string, accent: string];
    intro: string;
    signs: { heading: [string, string]; items: { title: string; text: string }[] };
    work: { heading: [string, string]; cases: CaseStudy[]; rows: IndexRow[] };
    included: { heading: [string, string]; items: { title: string; text: string }[] };
    quote: { text: string; author: string; role: string };
    faqs: { q: string; a: string }[];
    other: { path: string; label: string };
}

const byId = (...ids: CaseStudy['id'][]) => ids.map((id) => CASES.find((c) => c.id === id)!);
const rows = (...names: string[]) => names.map((name) => ROWS.find((r) => r.name === name)!);

const FIRST_CALL = {
    q: 'What happens on the first call?',
    a: 'It is thirty minutes on video. You describe the problem, we tell you whether software is the answer, and you leave with a rough scope, a timeline and a price bracket in writing.',
};

export const MOBILE: Landing = {
    path: '/mobile-app-development',
    title: 'Mobile App Development in London, iOS & Android | Alpha Devs',
    description:
        'We design and build iOS and Android apps, and the systems behind them. See four apps screen by screen, then book a free 30-minute call with our London team.',
    name: 'Mobile app development',
    kicker: 'Mobile app development · London',
    h1: ['Mobile apps people', 'keep.'],
    intro: 'We design and build iOS and Android apps for businesses, along with everything underneath them: accounts, payments, live tracking and the admin side your own team uses.',
    signs: {
        heading: ['When an app is', 'the right answer.'],
        items: [
            {
                title: 'Your people are not at a desk',
                text: 'Drivers, crews and field teams need the job in their hand, with the map, the messages and the next step on one screen.',
            },
            {
                title: 'Customers come back every week',
                text: 'Bookings, orders and training plans belong on a home screen, where the next one is a tap away.',
            },
            {
                title: 'WhatsApp is running the operation',
                text: 'When orders and drivers are coordinated in group chats, an app gives everyone the same live picture.',
            },
        ],
    },
    work: { heading: ['Four apps,', 'opened up.'], cases: byId('velogo', 'route', 'pgnet', 'forty'), rows: [] },
    included: {
        heading: ['What we build', 'with the app.'],
        items: [
            { title: 'Design, screen by screen', text: 'Clickable screens you approve before a line of production code is written.' },
            { title: 'iOS and Android', text: 'Built to feel native on both, so nobody gets the lesser version.' },
            { title: 'The admin side', text: 'The console your team uses to manage orders, users, payments and support.' },
            { title: 'Live features', text: 'Maps, tracking, messaging and notifications, as in Velogo and In Tha Route.' },
            { title: 'Cloud and security', text: 'Hosting, access control and audit trails planned from the start.' },
            { title: 'After launch', text: 'Monitoring, fixes and the next thing your users ask for.' },
        ],
    },
    quote: {
        text: 'Umer and his team have been fantastic on my project from start to finish. 10/10 I will be using them again.',
        author: 'Ben Keville',
        role: 'Owner, Momentum Accounting',
    },
    faqs: [
        {
            q: 'How much does a mobile app cost?',
            a: 'It depends on how many kinds of user the app has, how many screens they need and which systems it connects to. We give you a price bracket in writing after the first call.',
        },
        {
            q: 'Do you build for both iOS and Android?',
            a: 'Yes. Where it suits the product we use React Native, as we did for Forty Strong, which lets one codebase serve both platforms.',
        },
        {
            q: 'Will I see the app before it is finished?',
            a: 'Yes. You approve clickable screens first, and after that you get a build in your hand every week.',
        },
        {
            q: 'Can you build the back office as well?',
            a: 'Yes. In Tha Route, for example, puts the live fleet map, compliance dates, company cash and driver pay behind one login.',
        },
        FIRST_CALL,
    ],
    other: { path: '/bespoke-software-development', label: 'Need software for your own team? See bespoke software' },
};

export const BESPOKE: Landing = {
    path: '/bespoke-software-development',
    title: 'Bespoke Software Development in London | Alpha Devs',
    description:
        'Internal software built around how your business works: back offices, client portals and dashboards that replace spreadsheets. Book a free 30-minute call.',
    name: 'Bespoke software development',
    kicker: 'Bespoke software development · London',
    h1: ['Software for the way', 'you already work.'],
    intro: 'We build internal software around one particular operation: yours. Back offices, client portals and command centres that replace the spreadsheet, the WhatsApp group and the person who “just knows”.',
    signs: {
        heading: ['You have probably', 'outgrown the spreadsheet.'],
        items: [
            {
                title: 'The same number lives in four places',
                text: 'Orders, people and money sit in separate files, and somebody spends Friday making them agree.',
            },
            {
                title: 'One person holds it together',
                text: 'When they are on holiday, the process is on holiday too.',
            },
            {
                title: 'Off-the-shelf almost fits',
                text: 'You pay for a system and then work around it, because your rules are not its rules.',
            },
        ],
    },
    work: {
        heading: ['Systems we', 'have built.'],
        cases: byId('route'),
        rows: rows('Construct Scenery', 'Phoenix Compliancy', 'Nomad Survey Builder', 'Lark-Med', 'ERP Query Intelligence'),
    },
    included: {
        heading: ['What we', 'can build.'],
        items: [
            { title: 'Back offices', text: 'Crew, payroll, production and stock in one place, on desktop and tablet.' },
            { title: 'Client portals', text: 'A secure place for your clients to get reports, assessments and certificates.' },
            { title: 'Command centres', text: 'Live maps and dispatch for vehicles, crews and jobs.' },
            { title: 'Finance and compliance', text: 'Multi-company cash, VAT, remittances and an audit trail.' },
            { title: 'Multi-tenant platforms', text: 'White-label products where every client’s data stays separate.' },
            { title: 'AI on your own data', text: 'Ask your ERP a question, and get the answer from live sales, finance and stock.' },
        ],
    },
    quote: {
        text: 'We used Alpha Devs for a large CMS for our construction business with many complex overlapping modules. Umer and his team delivered within budget and quicker than estimated.',
        author: 'Warren Lever',
        role: 'Owner, Construction Scenery',
    },
    faqs: [
        {
            q: 'How much does bespoke software cost?',
            a: 'It depends on how many processes it covers and what it has to connect to. We give you a price bracket in writing after the first call.',
        },
        {
            q: 'Is bespoke better than buying something off the shelf?',
            a: 'Not always. If a product already fits how you work, buy it, and we will say so. Bespoke makes sense when you are paying for a system and still working around it.',
        },
        {
            q: 'How do you learn how our business works?',
            a: 'We sit with the people who do the work and draw how it really runs. Then you approve clickable screens before we build anything.',
        },
        {
            q: 'What happens after launch?',
            a: 'We stay on for monitoring, fixes and the next thing your users ask for.',
        },
        FIRST_CALL,
    ],
    other: { path: '/mobile-app-development', label: 'Need something for customers or crews? See mobile apps' },
};

export const LANDINGS = [MOBILE, BESPOKE];
