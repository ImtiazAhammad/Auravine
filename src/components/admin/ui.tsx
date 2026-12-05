/* The admin area's own primitives. Nothing here is imported by the public site. */
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const BUTTON = {
    primary: 'bg-brand text-white hover:bg-brand-hover dark:text-black',
    secondary: 'border border-border bg-card text-foreground hover:bg-accent',
    ghost: 'text-muted-foreground hover:bg-accent hover:text-foreground',
    danger: 'border border-red-600/30 text-red-700 hover:bg-red-500/10 dark:border-red-400/30 dark:text-red-400',
    destroy: 'bg-red-600 text-white hover:bg-red-700',
};

export function button(variant: keyof typeof BUTTON = 'secondary', size: 'md' | 'sm' = 'md') {
    return cn(
        'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-[background-color,color,transform] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-50',
        size === 'md' ? 'h-10 px-4 text-sm' : 'h-8 px-3 text-[13px]',
        BUTTON[variant],
    );
}

export const inputClass =
    'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground transition-[border-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:border-foreground/25 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25';

export const panelClass = 'rounded-xl border border-border bg-card';

export const errorText = 'text-red-700 dark:text-red-400';

export function PageHeader({
    title, description, actions, back,
}: { title: string; description?: string; actions?: React.ReactNode; back?: { href: string; label: string } }) {
    return (
        <header className="space-y-3">
            {back && (
                <Link href={back.href} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                    <ArrowLeft className="size-4" aria-hidden /> {back.label}
                </Link>
            )}
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                <div className="min-w-0 space-y-1">
                    <h1 className="text-balance text-2xl font-bold tracking-tight">{title}</h1>
                    {description && <p className="max-w-[65ch] text-sm text-muted-foreground">{description}</p>}
                </div>
                {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
            </div>
        </header>
    );
}

export function Badge({ tone = 'neutral', children, title }: { tone?: 'ok' | 'warn' | 'neutral'; children: React.ReactNode; title?: string }) {
    return (
        <span title={title} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-2 py-0.5 text-xs font-medium text-foreground">
            <span aria-hidden className={cn('size-1.5 rounded-full', tone === 'ok' ? 'bg-brand' : tone === 'warn' ? 'bg-amber-500' : 'bg-muted-foreground/60')} />
            {children}
        </span>
    );
}

export function StatusBadge({ status }: { status: string }) {
    return <Badge tone={status === 'published' ? 'ok' : 'warn'}><span className="capitalize">{status}</span></Badge>;
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: React.ReactNode }) {
    return (
        <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center">
            <p className="font-medium">{title}</p>
            {hint && <p className="mx-auto mt-1 max-w-[48ch] text-sm text-muted-foreground">{hint}</p>}
            {action && <div className="mt-4 flex justify-center">{action}</div>}
        </div>
    );
}

export function Segmented<T extends string>({
    label, value, onChange, options,
}: { label: string; value: T; onChange: (value: T) => void; options: { value: T; label: string }[] }) {
    return (
        <div role="tablist" aria-label={label} className="inline-flex max-w-full gap-1 overflow-x-auto rounded-lg border border-border bg-muted/50 p-1">
            {options.map((o) => (
                <button
                    key={o.value} type="button" role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
                    className={cn(
                        'h-8 whitespace-nowrap rounded-md px-3 text-[13px] font-medium tabular-nums transition-colors',
                        value === o.value ? 'bg-background text-foreground shadow-sm ring-1 ring-border' : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}
