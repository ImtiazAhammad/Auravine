'use client';

import { ChevronRight, ImageOff, Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { type StatusFilter, filterRows } from '@/lib/admin/view';
import { cn } from '@/lib/utils';
import { EmptyState, PageHeader, Segmented, StatusBadge, button, inputClass, panelClass } from './ui';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Item = Record<string, any>;

/** The list screen for projects and blog posts. */
export function ResourceList({ title, base, items, noun }: { title: string; base: string; items: Item[]; noun: string }) {
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState<StatusFilter>('all');
    const shown = filterRows(items, query, status);
    const count = (s: string) => items.filter((i) => i.status === s).length;
    const create = (
        <Link href={`${base}/new`} className={button('primary')}><Plus className="size-4" aria-hidden />New {noun}</Link>
    );
    return (
        <div className="space-y-5 pb-12">
            <PageHeader title={title} description="Drafts are hidden from the public site. Smaller order numbers show first." actions={create} />
            {items.length === 0 ? (
                <EmptyState title={`No ${noun}s yet`} hint={`Add the first ${noun}. It stays a draft until you publish it.`} action={create} />
            ) : (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Segmented
                            label="Show" value={status} onChange={setStatus}
                            options={[
                                { value: 'all', label: `All ${items.length}` },
                                { value: 'published', label: `Published ${count('published')}` },
                                { value: 'draft', label: `Drafts ${count('draft')}` },
                            ]}
                        />
                        <label className="relative block w-full sm:w-72">
                            <span className="sr-only">Search {title.toLowerCase()}</span>
                            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                            <input type="search" className={cn(inputClass, 'h-10 pl-9')} placeholder="Search title or slug" value={query} onChange={(e) => setQuery(e.target.value)} />
                        </label>
                    </div>
                    {shown.length === 0 ? (
                        <EmptyState
                            title="Nothing matches" hint="Try a different search or show all."
                            action={<button type="button" className={button()} onClick={() => { setQuery(''); setStatus('all'); }}>Clear filters</button>}
                        />
                    ) : (
                        <ul className={cn(panelClass, 'divide-y divide-border overflow-hidden')}>
                            {shown.map((item) => {
                                const image: string | undefined = item.hero_image || item.cover_image;
                                return (
                                    <li key={item.id}>
                                        <Link href={`${base}/${item.id}`} className="group flex items-center gap-4 px-4 py-3 transition-colors hover:bg-accent">
                                            <span className="grid h-11 w-14 shrink-0 place-items-center sm:w-[4.5rem] overflow-hidden rounded-md border border-border bg-muted">
                                                {image ? (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img src={image} alt="" loading="lazy" className="size-full object-cover" />
                                                ) : <ImageOff className="size-4 text-muted-foreground" aria-hidden />}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="line-clamp-2 text-sm font-semibold leading-snug sm:line-clamp-1">{item.title?.en}</span>
                                                <span className="block truncate text-xs text-muted-foreground">/{item.slug}</span>
                                            </span>
                                            <span className="hidden w-20 shrink-0 text-right text-xs tabular-nums text-muted-foreground sm:block">Order {item.sort_order}</span>
                                            <span className="flex shrink-0 justify-end sm:w-24"><StatusBadge status={item.status} /></span>
                                            <ChevronRight className="hidden size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 sm:block" aria-hidden />
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </>
            )}
        </div>
    );
}
