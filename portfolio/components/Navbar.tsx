'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const LINKS = [
    { href: '/#work', label: 'Work' },
    { href: '/#capabilities', label: 'Capabilities' },
    { href: '/#clients', label: 'Clients' },
];

const MAIN_SITE = process.env.NEXT_PUBLIC_MAIN_SITE_URL || 'https://alphadevs.co';

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <header className="fixed inset-x-0 top-0 z-50 pt-[max(1rem,env(safe-area-inset-top))]">
            <nav className="shell">
                <div
                    className={`lit-edge flex items-center justify-between gap-4 px-4 py-3 transition-all duration-500 sm:px-5 ${
                        scrolled ? 'glass' : 'border border-transparent'
                    }`}
                >
                    <Link href="/" className="group flex items-center gap-2.5" onClick={() => setOpen(false)}>
                        <span className="grid h-7 w-7 place-items-center bg-[var(--color-bone)] text-[13px] font-bold text-[var(--color-ink)]">
                            α
                        </span>
                        <span className="text-[15px] font-semibold tracking-tight">
                            Alpha Devs
                            <span className="ml-2 hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-ash-dim)] sm:inline">Work</span>
                        </span>
                    </Link>

                    <div className="hidden items-center gap-1 md:flex">
                        {LINKS.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="px-3.5 py-2 text-sm text-[var(--color-ash)] transition-colors hover:text-[var(--color-bone)]"
                            >
                                {link.label}
                            </Link>
                        ))}
                        <a
                            href={MAIN_SITE}
                            className="px-3.5 py-2 text-sm text-[var(--color-ash)] transition-colors hover:text-[var(--color-bone)]"
                        >
                            Main site
                        </a>
                    </div>

                    <div className="flex items-center gap-2">
                        <a href={`${MAIN_SITE}/contact?type=booking`} className="btn btn-primary hidden !px-5 !py-2.5 !text-[12px] sm:inline-flex">
                            Start a project
                        </a>
                        <button
                            onClick={() => setOpen((v) => !v)}
                            aria-label="Toggle menu"
                            aria-expanded={open}
                            className="grid h-9 w-9 place-items-center border border-[var(--hairline)] md:hidden"
                        >
                            <span className="relative block h-3 w-4">
                                <span className={`absolute inset-x-0 top-0 h-px bg-current transition-transform duration-300 ${open ? 'translate-y-1.5 rotate-45' : ''}`} />
                                <span className={`absolute inset-x-0 top-1.5 h-px bg-current transition-opacity duration-300 ${open ? 'opacity-0' : ''}`} />
                                <span className={`absolute inset-x-0 top-3 h-px bg-current transition-transform duration-300 ${open ? '-translate-y-1.5 -rotate-45' : ''}`} />
                            </span>
                        </button>
                    </div>
                </div>

                {/* Mobile sheet */}
                <div
                    className={`glass mt-2 overflow-hidden transition-all duration-500 md:hidden ${
                        open ? 'max-h-80 opacity-100' : 'pointer-events-none max-h-0 border-transparent opacity-0'
                    }`}
                >
                    <div className="flex flex-col p-3">
                        {LINKS.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setOpen(false)}
                                className="border-b border-[var(--hairline)] px-4 py-3.5 text-[15px] text-[var(--color-ash)] transition-colors hover:text-[var(--color-bone)]"
                            >
                                {link.label}
                            </Link>
                        ))}
                        <a href={MAIN_SITE} className="px-4 py-3.5 text-[15px] text-[var(--color-ash)]">
                            Main site
                        </a>
                        <a href={`${MAIN_SITE}/contact?type=booking`} className="btn btn-primary mt-2">
                            Start a project
                        </a>
                    </div>
                </div>
            </nav>
        </header>
    );
}
