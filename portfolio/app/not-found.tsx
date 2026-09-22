import Link from 'next/link';

export default function NotFound() {
    return (
        <section className="relative flex min-h-[80svh] items-center overflow-hidden pt-32">
            <div className="grid-veil" aria-hidden />
            <div className="shell relative z-10 text-center">
                <p className="mono mb-6">404</p>
                <h1 className="display mx-auto max-w-2xl text-5xl sm:text-7xl">
                    That case study isn&rsquo;t <span className="serif serif text-[var(--color-ash)]">here</span>.
                </h1>
                <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-[var(--color-ash)]">
                    It may have been unpublished or renamed. The rest of the work is one click away.
                </p>
                <div className="mt-10 flex flex-wrap justify-center gap-3">
                    <Link href="/#work" className="btn btn-primary">Browse all work</Link>
                    <Link href="/" className="btn btn-ghost">Back to start</Link>
                </div>
            </div>
        </section>
    );
}
