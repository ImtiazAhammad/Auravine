'use client';

import { button, panelClass } from './ui';
import { useLogout } from './useLogout';

/** A full-page message for when the panel itself cannot be shown. */
export function Notice({ title, text }: { title: string; text: string }) {
    const { logout, busy } = useLogout();
    return (
        <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
            <div className={`${panelClass} w-full max-w-sm space-y-4 p-6`}>
                <div className="space-y-1.5">
                    <h1 className="text-lg font-bold tracking-tight">{title}</h1>
                    <p className="text-sm text-muted-foreground">{text}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <a href="/admin" className={button('primary')}>Try again</a>
                    <button type="button" onClick={logout} disabled={busy} className={button()}>Sign in with another account</button>
                </div>
            </div>
        </main>
    );
}
