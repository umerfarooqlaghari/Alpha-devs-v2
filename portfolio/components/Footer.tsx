import Link from 'next/link';

const MAIN_SITE = process.env.NEXT_PUBLIC_MAIN_SITE_URL || 'https://alphadevs.co';

export default function Footer() {
    return (
        <footer className="relative mt-32 overflow-hidden border-t border-[var(--hairline)]">
            <div className="shell relative z-10 py-16">
                <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
                    <div className="max-w-sm">
                        <Link href="/" className="flex items-center gap-2.5">
                            <span className="grid h-7 w-7 place-items-center bg-[var(--color-bone)] text-[13px] font-bold text-[var(--color-ink)]">α</span>
                            <span className="text-[15px] font-semibold tracking-tight">Alpha Devs</span>
                        </Link>
                        <p className="mt-4 text-sm leading-relaxed text-[var(--color-ash-dim)]">
                            A software consultancy building platforms, automation and interfaces for teams that need
                            them to actually work.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
                        <div>
                            <p className="mono mb-4">Portfolio</p>
                            <ul className="space-y-2 text-sm">
                                <li><Link href="/#work" className="text-[var(--color-ash)] transition-colors hover:text-[var(--color-bone)]">Selected work</Link></li>
                                <li><Link href="/#clients" className="text-[var(--color-ash)] transition-colors hover:text-[var(--color-bone)]">Clients</Link></li>
                                <li><Link href="/#capabilities" className="text-[var(--color-ash)] transition-colors hover:text-[var(--color-bone)]">Capabilities</Link></li>
                            </ul>
                        </div>
                        <div>
                            <p className="mono mb-4">Company</p>
                            <ul className="space-y-2 text-sm">
                                <li><a href={MAIN_SITE} className="text-[var(--color-ash)] transition-colors hover:text-[var(--color-bone)]">Main site</a></li>
                                <li><a href={`${MAIN_SITE}/services`} className="text-[var(--color-ash)] transition-colors hover:text-[var(--color-bone)]">Services</a></li>
                                <li><a href={`${MAIN_SITE}/about`} className="text-[var(--color-ash)] transition-colors hover:text-[var(--color-bone)]">About</a></li>
                            </ul>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <p className="mono mb-4">Start</p>
                            <a href={`${MAIN_SITE}/contact?type=booking`} className="btn btn-ghost !px-5 !py-2.5 !text-[12px]">
                                Book a call
                            </a>
                        </div>
                    </div>
                </div>

                <div className="mt-14 flex flex-col gap-3 border-t border-[var(--hairline)] pt-6 text-xs text-[var(--color-ash-dim)] sm:flex-row sm:items-center sm:justify-between">
                    <p>© {new Date().getFullYear()} Alpha Devs. All rights reserved.</p>
                    <p className="font-mono tracking-wider">BUILT BY ALPHA DEVS</p>
                </div>
            </div>
        </footer>
    );
}
