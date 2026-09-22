/**
 * Visible whenever preview placeholder projects are being rendered, so demo
 * content can never be mistaken for real client work.
 */
export default function DemoBanner({ show }: { show: boolean }) {
    if (!show) return null;

    return (
        <div className="fixed inset-x-0 bottom-0 z-[70] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="glass mx-auto flex max-w-md items-center justify-center gap-2 px-4 py-2 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-ash)]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                Preview content — these are placeholder projects, not real client work.
            </div>
        </div>
    );
}
