'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function useLogout() {
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    async function logout() {
        setBusy(true);
        await fetch('/api/admin/logout', { method: 'POST' }).catch(() => undefined);
        router.push('/admin/login');
        router.refresh();
    }
    return { logout, busy };
}
