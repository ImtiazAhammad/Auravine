'use client';

import { Check, Reply, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { formatWhen } from '@/lib/admin/view';
import { cn } from '@/lib/utils';
import { Badge, EmptyState, PageHeader, Segmented, button, errorText, panelClass } from './ui';
import { useAdminApi } from './useAdminApi';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Msg = Record<string, any>;

export function MessageInbox({ messages }: { messages: Msg[] }) {
    const api = useAdminApi();
    const [rows, setRows] = useState<Msg[]>(messages);
    const [show, setShow] = useState<'new' | 'all'>('new');
    const [pending, setPending] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const waiting = rows.filter((m) => !m.handled).length;
    const visible = rows.filter((m) => show === 'all' || !m.handled);

    async function toggle(m: Msg) {
        setPending(m.id);
        setError(null);
        try {
            const result = (await api.send('PATCH', `/messages/${m.id}`, { handled: !m.handled })) as { item: Msg };
            setRows((all) => all.map((r) => (r.id === m.id ? { ...r, ...result.item } : r)));
        } catch (e) {
            setError(`Could not update the message from ${m.name}: ${(e as Error).message}`);
        }
        setPending(null);
    }

    return (
        <div className="space-y-5 pb-12">
            <PageHeader title="Messages" description="From the contact form. Mark a message as handled once you have replied." />
            <Segmented label="Show" value={show} onChange={setShow}
                options={[{ value: 'new', label: `New ${waiting}` }, { value: 'all', label: `All ${rows.length}` }]} />
            {error && <p role="alert" className={cn('text-sm', errorText)}>{error}</p>}
            {visible.length === 0 ? (
                <EmptyState title="No messages here" hint={show === 'new' && rows.length ? 'Everything is handled. Choose All to see older messages.' : 'Messages sent through the contact form appear here.'} />
            ) : (
                <ul className="space-y-3">
                    {visible.map((m) => (
                        <li key={m.id} className={cn(panelClass, 'p-4 md:p-5')}>
                            <article className="space-y-3">
                                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                                    <div className="min-w-0">
                                        <h2 className="truncate text-sm font-semibold">{m.name}</h2>
                                        <a className="break-all text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground" href={`mailto:${m.email}`}>{m.email}</a>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {!m.emailed_at && m.email_error && <Badge tone="warn" title={m.email_error}>Not emailed</Badge>}
                                        {m.handled && <Badge tone="ok">Handled</Badge>}
                                        <time className="text-xs tabular-nums text-muted-foreground" dateTime={m.created_at}>{formatWhen(m.created_at)}</time>
                                    </div>
                                </div>
                                <div className="max-w-[70ch] space-y-1">
                                    {m.subject && <p className="text-[15px] font-medium">{m.subject}</p>}
                                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">{m.message}</p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <a className={button('secondary', 'sm')} href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'your message to Auravine'}`)}`}>
                                        <Reply className="size-3.5" aria-hidden />Reply by email
                                    </a>
                                    <button type="button" onClick={() => toggle(m)} disabled={pending === m.id} className={button('ghost', 'sm')}>
                                        {m.handled ? <RotateCcw className="size-3.5" aria-hidden /> : <Check className="size-3.5" aria-hidden />}
                                        {m.handled ? 'Mark as new' : 'Mark as handled'}
                                    </button>
                                </div>
                            </article>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
