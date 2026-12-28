'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export const SURVEILLANCE_PATH = '/alpha-surveillance';

export const SITE_LINKS = [
    { href: '/mobile-app-development', label: 'Mobile apps' },
    { href: '/bespoke-software-development', label: 'Bespoke software' },
    { href: SURVEILLANCE_PATH, label: 'Alpha Surveillance' },
    { href: '/services', label: 'Services' },
    { href: '/products', label: 'Products' },
    { href: '/ai-agents', label: 'AI agents' },
    { href: '/consultancy', label: 'Consultancy' },
    { href: '/about', label: 'About' },
    { href: '/blog', label: 'Blog' },
    { href: '/faq', label: 'FAQ' },
    { href: '/contact', label: 'Contact' },
];

/** Sections of the home page. */
const HOME_TABS = [
    { hash: '#field', label: 'Work' },
    { hash: '#ent', label: 'Internal software' },
    { hash: '#sv', label: 'Services' },
    { hash: '#words', label: 'Studio' },
];

/**
 * The bar at the top of the blueprint pages, plus the full-screen menu that replaces its tabs on phones.
 * The motion code of each page looks up the first <nav> to hide it while scrolling, so the menu is a <div>.
 */
export default function SiteNav({ page }: { page: 'home' | 'surveillance' | 'landing' }) {
    const [open, setOpen] = useState(false);
    const toggle = useRef<HTMLButtonElement>(null);
    const menu = useRef<HTMLDivElement>(null);
    const home = page === 'home';
    const at = (hash: string) => (home ? hash : `/${hash}`);
    const current = page === 'surveillance' ? ('page' as const) : undefined;

    useEffect(() => {
        if (!open) return;
        const button = toggle.current;
        const html = document.documentElement;
        const overflow = html.style.overflow;
        html.style.overflow = 'hidden';
        menu.current?.querySelector<HTMLElement>('button,a')?.focus();

        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpen(false);
                button?.focus();
            }
        };
        // Turning the phone (or widening the window) brings the normal tabs back.
        const wide = matchMedia('(min-width:801px)');
        const onWide = () => wide.matches && setOpen(false);
        window.addEventListener('keydown', onKey);
        wide.addEventListener('change', onWide);
        return () => {
            html.style.overflow = overflow;
            window.removeEventListener('keydown', onKey);
            wide.removeEventListener('change', onWide);
        };
    }, [open]);

    const close = () => setOpen(false);

    return (
        <>
            <nav aria-label="Main">
                {home ? (
                    <a className="logo" href="#anatomy">
                        Alpha<span>—Devs</span>
                    </a>
                ) : (
                    <Link className="logo" href="/">
                        Alpha<span>—Devs</span>
                    </Link>
                )}
                <ul className="mono">
                    {HOME_TABS.map((t) => (
                        <li key={t.hash}>
                            {/* A plain link: the home page places itself on the section once it has laid out. */}
                            <a href={at(t.hash)}>{t.label}</a>
                        </li>
                    ))}
                    <li>
                        <Link href={SURVEILLANCE_PATH} aria-current={current}>
                            Alpha Surveillance
                        </Link>
                    </li>
                </ul>
                <div className="end">
                    <button
                        ref={toggle}
                        type="button"
                        className="mb mono"
                        aria-expanded={open}
                        aria-controls="menu"
                        onClick={() => setOpen(true)}
                    >
                        Menu
                    </button>
                    {/* The landing pages have the booking form themselves. */}
                    <a className="go mono" href={page === 'surveillance' ? '/#book' : '#book'} data-mag>
                        Book a call
                    </a>
                </div>
            </nav>
            <div id="menu" ref={menu} className={open ? 'on' : undefined} inert={!open} role="dialog" aria-label="Menu" data-lenis-prevent>
                <button
                    type="button"
                    className="mono x"
                    onClick={() => {
                        close();
                        toggle.current?.focus();
                    }}
                >
                    Close
                </button>
                <ul className="m1">
                    <li>
                        <Link href={SURVEILLANCE_PATH} aria-current={current} onClick={close}>
                            Alpha Surveillance
                        </Link>
                    </li>
                    {HOME_TABS.map((t) => (
                        <li key={t.hash}>
                            <a href={at(t.hash)} onClick={close}>
                                {t.label}
                            </a>
                        </li>
                    ))}
                </ul>
                <ul className="m2 mono">
                    {SITE_LINKS.filter((l) => l.href !== SURVEILLANCE_PATH && l.href !== '/services').map((l) => (
                        <li key={l.href}>
                            <Link href={l.href} onClick={close}>
                                {l.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
}
