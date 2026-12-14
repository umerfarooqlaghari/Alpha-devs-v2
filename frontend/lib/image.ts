// Hosts that next.config.ts `images.remotePatterns` allows the Next.js image
// optimizer to fetch. Keep the two lists in step.
const OPTIMIZABLE_HOSTS = [
    /^images\.unsplash\.com$/,
    /\.amazonaws\.com$/,
    /^res\.cloudinary\.com$/,
];

/**
 * Whether next/image can run `src` through the optimizer.
 *
 * Image URLs on the public site mostly come from the CMS, so an admin can paste
 * any URL. next/image throws for a remote host that is not allowlisted, so for
 * those (and for SVG/GIF, which the optimizer skips anyway) we pass
 * `unoptimized` and the browser loads the original file, as a plain <img> did.
 */
export function canOptimize(src: string | null | undefined): boolean {
    if (!src) return false;
    const path = src.split(/[?#]/)[0].toLowerCase();
    if (path.endsWith('.svg') || path.endsWith('.gif')) return false;
    if (src.startsWith('/') && !src.startsWith('//')) return true;
    try {
        const url = new URL(src);
        return url.protocol === 'https:' && OPTIMIZABLE_HOSTS.some((re) => re.test(url.hostname));
    } catch {
        return false;
    }
}
