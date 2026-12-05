'use client';

import {
    CircleHelp, Cpu, ExternalLink, FolderKanban, Image as ImageIcon, Inbox, LayoutDashboard,
    LogOut, type LucideIcon, Menu, Moon, Newspaper, Settings, Sun, X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useState } from 'react';
import { Logo } from '@/components/layout/Logo';
import { cn } from '@/lib/utils';
import { useLogout } from './useLogout';
import { button } from './ui';

type Item = { href: string; label: string; icon: LucideIcon };

const NAV_GROUPS: { label?: string; items: Item[] }[] = [
    {
        items: [
            { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/admin/messages', label: 'Messages', icon: Inbox },
        ],
    },
    {
        label: 'Content',
        items: [
            { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
            { href: '/admin/blog', label: 'Blog', icon: Newspaper },
            { href: '/admin/faqs', label: 'FAQs', icon: CircleHelp },
            { href: '/admin/tech', label: 'Tech', icon: Cpu },
        ],
    },
    {
        label: 'Site',
        items: [
            { href: '/admin/media', label: 'Media', icon: ImageIcon },
            { href: '/admin/settings', label: 'Settings', icon: Settings },
        ],
    },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

const row = 'flex h-9 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors';
const quiet = 'text-muted-foreground hover:bg-accent hover:text-foreground';

export function AdminShell({ email, children }: { email: string | null; children: React.ReactNode }) {
    const pathname = usePathname();
    const { logout, busy } = useLogout();
    const { resolvedTheme, setTheme } = useTheme();
    const [open, setOpen] = useState(false);

    const current = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(`${href}/`));

    return (
        <div className="min-h-screen bg-background text-foreground md:flex">
            <aside className="border-b border-border bg-muted/40 md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
                <div className="flex h-14 shrink-0 items-center justify-between gap-3 px-4 md:h-16 md:px-5">
                    <Link href="/admin" className="flex items-center gap-2.5" aria-label="Auravine admin, dashboard">
                        <Logo height={22} />
                        <span className="rounded border border-border px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">Admin</span>
                    </Link>
                    <button
                        type="button" className={cn(button('ghost', 'sm'), 'md:hidden')} aria-expanded={open} aria-controls="admin-menu"
                        onClick={() => setOpen(!open)}
                    >
                        {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />} Menu
                    </button>
                </div>
                <div id="admin-menu" className={cn('min-h-0 flex-1 flex-col overflow-y-auto md:flex', open ? 'flex' : 'hidden')}>
                    <nav aria-label="Admin sections" className="space-y-4 px-3 py-2">
                        {NAV_GROUPS.map((group, n) => (
                            <div key={group.label ?? n} className="space-y-0.5">
                                {group.label && <p className="px-3 pb-1 text-xs font-medium text-muted-foreground">{group.label}</p>}
                                {group.items.map(({ href, label, icon: Icon }) => (
                                    <Link
                                        key={href} href={href} onClick={() => setOpen(false)}
                                        aria-current={current(href) ? 'page' : undefined}
                                        className={cn(row, current(href) ? 'bg-background text-foreground shadow-sm ring-1 ring-border' : quiet)}
                                    >
                                        <Icon className={cn('size-4 shrink-0', current(href) && 'text-brand')} aria-hidden />{label}
                                    </Link>
                                ))}
                            </div>
                        ))}
                    </nav>
                    <div className="mt-auto space-y-0.5 border-t border-border px-3 py-3">
                        <a href="/" target="_blank" rel="noopener" className={cn(row, quiet)}>
                            <ExternalLink className="size-4" aria-hidden />View site
                        </a>
                        <button type="button" onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} className={cn(row, quiet)}>
                            <Sun className="hidden size-4 dark:block" aria-hidden /><Moon className="size-4 dark:hidden" aria-hidden />
                            <span className="hidden dark:inline">Light theme</span><span className="dark:hidden">Dark theme</span>
                        </button>
                        <button type="button" onClick={logout} disabled={busy} className={cn(row, quiet, 'disabled:opacity-50')}>
                            <LogOut className="size-4" aria-hidden />Log out
                        </button>
                        {email && <p className="truncate px-3 pt-2 text-xs text-muted-foreground" title={email}>{email}</p>}
                    </div>
                </div>
            </aside>
            <main className="min-w-0 flex-1">
                <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-8">{children}</div>
            </main>
        </div>
    );
}
