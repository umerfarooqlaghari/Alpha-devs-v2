/**
 * Cloudinary delivers the admin-uploaded images. Injecting f_auto,q_auto and a
 * width cap into the delivery URL gives us AVIF/WebP and right-sized bytes
 * without routing everything through the Next image optimizer.
 */
export function img(url: string | null | undefined, width = 1200): string {
    if (!url) return '';
    if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
    return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width},c_limit/`);
}

/** Readable text colour for a given hex background — used on brand-tinted chips. */
export function isLight(hex: string): boolean {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return false;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}
