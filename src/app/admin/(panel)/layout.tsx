import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/AdminShell';
import { Notice } from '@/components/admin/Notice';
import { getAdmin } from '@/lib/admin/session';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
    const state = await getAdmin();
    if (state.status === 'anonymous') redirect('/admin/login');
    if (state.status === 'expired') redirect('/api/admin/refresh?next=/admin');
    if (state.status === 'forbidden') return <Notice title="Not allowed" text="This account is not an admin." />;
    if (state.status === 'unavailable') {
        return <Notice title="Admin unavailable" text="The admin service did not answer. Try again in a minute." />;
    }
    return <AdminShell email={state.admin.email}>{children}</AdminShell>;
}
