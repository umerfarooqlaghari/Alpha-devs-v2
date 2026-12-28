import dotenv from 'dotenv';

dotenv.config();

/**
 * The key admin logins are signed with. This repository is public, so a fallback written here would let
 * anyone sign their own login: outside local development a missing key stops the server instead.
 */
function jwtSecret(): string {
    const value = process.env.JWT_SECRET;
    if (value) return value;
    if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
        throw new Error('JWT_SECRET is not set');
    }
    return 'local-development-only';
}

export const JWT_SECRET = jwtSecret();
