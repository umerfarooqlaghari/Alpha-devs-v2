'use client';

import { useState } from 'react';
import { adminFetch } from '@/lib/adminFetch';

const inputClass = 'w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200';

export default function ChangePassword({ email }: { email: string }) {
    const [current, setCurrent] = useState('');
    const [next, setNext] = useState('');
    const [repeat, setRepeat] = useState('');
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (next !== repeat) {
            setStatus({ ok: false, message: 'The new passwords do not match.' });
            return;
        }
        setSaving(true);
        setStatus(null);
        try {
            const res = await adminFetch('/auth/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ currentPassword: current, newPassword: next }),
            });
            const data = await res.json();
            if (!res.ok) {
                setStatus({ ok: false, message: data.message || 'The password was not changed.' });
                return;
            }
            setCurrent('');
            setNext('');
            setRepeat('');
            setStatus({ ok: true, message: 'Password changed. Every other device has been signed out.' });
        } catch (error) {
            console.error('Change password failed:', error);
            setStatus({ ok: false, message: 'No answer from the server, so the password may or may not have changed. Sign out and try the new one first.' });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-md">
            <h2 className="text-2xl font-bold text-gray-900">Change password</h2>
            <p className="mt-1 mb-6 text-sm text-gray-600">Changing it signs you out everywhere except here.</p>
            <form onSubmit={handleSubmit} className="space-y-5">
                <input type="email" autoComplete="username" value={email} readOnly hidden />
                <div>
                    <label htmlFor="current-password" className="mb-1 block text-sm font-medium text-gray-700">Current password</label>
                    <input id="current-password" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label htmlFor="new-password" className="mb-1 block text-sm font-medium text-gray-700">New password</label>
                    <input id="new-password" type="password" autoComplete="new-password" required minLength={12} aria-describedby="new-password-hint" value={next} onChange={(e) => setNext(e.target.value)} className={inputClass} />
                    <p id="new-password-hint" className="mt-1 text-xs text-gray-600">At least 12 characters.</p>
                </div>
                <div>
                    <label htmlFor="repeat-password" className="mb-1 block text-sm font-medium text-gray-700">New password again</label>
                    <input id="repeat-password" type="password" autoComplete="new-password" required value={repeat} onChange={(e) => setRepeat(e.target.value)} className={inputClass} />
                </div>
                {status && (
                    <p role="status" className={`text-sm font-medium ${status.ok ? 'text-green-700' : 'text-red-700'}`}>{status.message}</p>
                )}
                <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
                    {saving ? 'Changing…' : 'Change password'}
                </button>
            </form>
        </div>
    );
}
