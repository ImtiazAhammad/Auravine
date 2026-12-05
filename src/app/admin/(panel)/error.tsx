'use client';

import { button, panelClass } from '@/components/admin/ui';

export default function AdminError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
    return (
        <div className={`${panelClass} max-w-lg space-y-4 p-6`} role="alert">
            <div className="space-y-1.5">
                <h1 className="text-lg font-bold tracking-tight">This screen could not load</h1>
                <p className="text-sm text-muted-foreground">The admin service did not give a usable answer. Nothing was changed. Try again in a moment.</p>
            </div>
            <button type="button" onClick={() => retry()} className={button('primary')}>Try again</button>
        </div>
    );
}
