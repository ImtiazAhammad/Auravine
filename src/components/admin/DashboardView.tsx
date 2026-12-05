import { ArrowRight, Plus } from 'lucide-react';
import Link from 'next/link';
import { formatWhen } from '@/lib/admin/view';
import { Badge, EmptyState, PageHeader, button, errorText, panelClass } from './ui';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
/** null means the list could not be loaded, which is not the same as empty. */
type List = Row[] | null;

const SHOWN = 5;

function PanelHead({ title, href, link }: { title: string; href: string; link: string }) {
    return (
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
            <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
            <Link href={href} className="inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
                {link}<ArrowRight className="size-3.5" aria-hidden />
            </Link>
        </div>
    );
}

const Failed = ({ what }: { what: string }) => (
    <p role="alert" className={`px-5 py-6 text-sm ${errorText}`}>Could not load {what}. Reload the page to try again.</p>
);

export function DashboardView({ projects, posts, messages }: { projects: List; posts: List; messages: List }) {
    const waiting = messages?.filter((m) => !m.handled) ?? [];
    const drafts = [
        ...(projects ?? []).filter((r) => r.status === 'draft').map((r) => ({ ...r, kind: 'Project', href: `/admin/projects/${r.id}` })),
        ...(posts ?? []).filter((r) => r.status === 'draft').map((r) => ({ ...r, kind: 'Blog post', href: `/admin/blog/${r.id}` })),
    ] as Row[];
    const totals = [
        { label: 'Projects', href: '/admin/projects', rows: projects },
        { label: 'Blog posts', href: '/admin/blog', rows: posts },
    ];
    const summary = messages === null ? undefined
        : waiting.length === 0 ? 'Every message is handled.'
        : `${waiting.length} ${waiting.length === 1 ? 'message is' : 'messages are'} waiting for a reply.`;

    return (
        <div className="space-y-6 pb-12">
            <PageHeader
                title="Dashboard" description={summary}
                actions={<>
                    <Link href="/admin/blog/new" className={button('secondary')}><Plus className="size-4" aria-hidden />New post</Link>
                    <Link href="/admin/projects/new" className={button('primary')}><Plus className="size-4" aria-hidden />New project</Link>
                </>}
            />
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <section className={panelClass}>
                    <PanelHead title="Waiting for a reply" href="/admin/messages" link="Open inbox" />
                    {messages === null ? <Failed what="messages" /> : waiting.length === 0 ? (
                        <p className="px-5 py-10 text-center text-sm text-muted-foreground">Nothing is waiting. New messages from the contact form appear here.</p>
                    ) : (
                        <ul className="divide-y divide-border">
                            {waiting.slice(0, SHOWN).map((m) => (
                                <li key={m.id}>
                                    <Link href="/admin/messages" className="block px-5 py-3.5 transition-colors hover:bg-accent">
                                        <span className="flex items-baseline justify-between gap-3">
                                            <span className="truncate text-sm font-semibold">{m.name}</span>
                                            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{formatWhen(m.created_at)}</span>
                                        </span>
                                        <span className="mt-0.5 block truncate text-sm text-muted-foreground">{m.subject || m.message}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
                <div className="space-y-6">
                    <section className={panelClass}>
                        <PanelHead title="Drafts" href="/admin/projects" link="All projects" />
                        {projects === null && <Failed what="projects" />}
                        {posts === null && <Failed what="blog posts" />}
                        {drafts.length > 0 ? (
                            <ul className="divide-y divide-border">
                                {drafts.slice(0, SHOWN).map((d) => (
                                    <li key={d.id}>
                                        <Link href={d.href} className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-accent">
                                            <span className="min-w-0 truncate text-sm font-medium">{d.title?.en || d.slug}</span>
                                            <Badge tone="warn">{d.kind}</Badge>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : projects && posts ? <p className="px-5 py-6 text-sm text-muted-foreground">No drafts. Everything saved is live.</p> : null}
                    </section>
                    <dl className={`${panelClass} divide-y divide-border`}>
                        {totals.map(({ label, href, rows }) => (
                            <div key={label} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                                <dt><Link href={href} className="font-medium underline-offset-4 hover:underline">{label}</Link></dt>
                                <dd className="tabular-nums text-muted-foreground">
                                    {rows === null ? 'unavailable' : `${rows.filter((r) => r.status === 'published').length} published of ${rows.length}`}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
            {projects?.length === 0 && posts?.length === 0 && (
                <EmptyState title="No content yet" hint="Create your first project or blog post. Drafts stay hidden from the public site until you publish them." />
            )}
        </div>
    );
}
