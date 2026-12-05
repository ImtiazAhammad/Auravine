/* Small pure helpers behind the admin screens. */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export type StatusFilter = 'all' | 'published' | 'draft';

export function filterRows<T extends Row>(rows: T[], query: string, status: StatusFilter): T[] {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
        if (status !== 'all' && row.status !== status) return false;
        if (!needle) return true;
        return [row.title?.en, row.title?.bn, row.slug].some((v) => typeof v === 'string' && v.toLowerCase().includes(needle));
    });
}

// A fixed locale and zone, so the server and the browser print the same text.
const WHEN = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Dhaka',
});

export function formatWhen(iso: string | null | undefined): string {
    if (!iso) return '';
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? '' : WHEN.format(date);
}

export const isChanged = (saved: unknown, current: unknown) => JSON.stringify(saved) !== JSON.stringify(current);

export async function copyText(text: string, clipboard: Pick<Clipboard, 'writeText'> | undefined): Promise<boolean> {
    if (!clipboard) return false;
    try {
        await clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
}

/** True when following the link keeps the current page (and its unsaved edits) alive. */
export function safeToLeaveFor(link: { href: string; target: string }, here: string): boolean {
    if (link.target === '_blank') return true;
    if (!/^https?:/i.test(link.href)) return true;
    return link.href.split('#')[0] === here.split('#')[0] && link.href.includes('#');
}
