/**
 * Calls the API from the admin through this site's own domain (see the rewrites in next.config.ts), which
 * is what makes the browser send the sign-in cookie. Says so when the sign-in has run out, since a save
 * would otherwise fail without a word.
 */
export async function adminFetch(path: string, init?: RequestInit): Promise<Response> {
    const res = await fetch(path, { ...init, credentials: 'same-origin' });
    if (res.status === 401) {
        alert('Your sign-in has run out, so this was not saved or loaded. Sign in again in another tab, then retry here.');
    } else if (res.status === 403) {
        alert('This account is not an admin, so it cannot do this.');
    }
    return res;
}
