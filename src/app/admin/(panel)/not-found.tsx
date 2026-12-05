import Link from 'next/link';
import { EmptyState, button } from '@/components/admin/ui';

export default function AdminNotFound() {
    return <EmptyState title="That item does not exist" hint="It may have been deleted." action={<Link href="/admin" className={button()}>Go to the dashboard</Link>} />;
}
