'use client';

import { cn } from '@/lib/utils';
import { button, errorText, inputClass, panelClass } from './ui';
import { useLeaveGuard, useSaveShortcut } from './useUnsaved';

export { inputClass };

export function TextField({
    label, value, onChange, type = 'text', hint, placeholder, multiline, rows = 3, inputMode, code,
}: {
    label: string; value: string; onChange: (value: string) => void; type?: string; hint?: string;
    placeholder?: string; multiline?: boolean; rows?: number; inputMode?: 'numeric'; code?: boolean;
}) {
    return (
        <label className="block min-w-0 space-y-1.5">
            <span className="block text-[13px] font-medium">{label}</span>
            {multiline ? (
                <textarea className={cn(inputClass, 'leading-relaxed', code && 'font-mono text-xs')} rows={rows} value={value} placeholder={placeholder} spellCheck={!code} onChange={(e) => onChange(e.target.value)} />
            ) : (
                <input className={cn(inputClass, 'h-10', type === 'date' && 'tabular-nums')} type={type} inputMode={inputMode} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
            )}
            {hint && <span className="block text-xs leading-relaxed text-muted-foreground">{hint}</span>}
        </label>
    );
}

export function SelectField<T extends string>({
    label, value, onChange, options,
}: { label: string; value: T; onChange: (value: T) => void; options: { value: T; label: string }[] }) {
    return (
        <label className="block min-w-0 space-y-1.5">
            <span className="block text-[13px] font-medium">{label}</span>
            <select className={cn(inputClass, 'h-10')} value={value} onChange={(e) => onChange(e.target.value as T)}>
                {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
        </label>
    );
}

export function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
    return (
        <section className={panelClass}>
            <div className="border-b border-border px-5 py-3.5">
                <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
                {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
            </div>
            <div className="space-y-5 p-5">{children}</div>
        </section>
    );
}

export type SaveState = { kind: 'idle' } | { kind: 'saving' } | { kind: 'ok'; message: string } | { kind: 'error'; message: string };

/** The result of the last save, or a reminder that there are edits not saved yet. */
export function FormStatus({ state, dirty }: { state: SaveState; dirty?: boolean }) {
    const failed = state.kind === 'error';
    const message = failed ? state.message : dirty && state.kind !== 'saving' ? 'Unsaved changes' : state.kind === 'ok' ? state.message : '';
    return (
        <p role={failed ? 'alert' : 'status'} className={cn('flex min-w-0 items-center gap-2 text-sm', failed ? errorText : 'text-muted-foreground')}>
            {message && !failed && <span aria-hidden className={cn('size-1.5 shrink-0 rounded-full', dirty ? 'bg-amber-500' : 'bg-brand')} />}
            {message}
        </p>
    );
}

export function SaveButton({ state, onSave, disabled, size }: { state: SaveState; onSave: () => void; disabled?: boolean; size?: 'sm' }) {
    return (
        <button type="button" onClick={onSave} disabled={disabled || state.kind === 'saving'} className={button('primary', size)}>
            {state.kind === 'saving' ? 'Saving…' : 'Save'}
        </button>
    );
}

export function SaveBar({
    state, onSave, disabled, dirty, children,
}: { state: SaveState; onSave: () => void; disabled?: boolean; dirty?: boolean; children?: React.ReactNode }) {
    useLeaveGuard(Boolean(dirty));
    useSaveShortcut(onSave, !disabled && state.kind !== 'saving');
    return (
        <div className="sticky bottom-0 z-20 -mx-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border bg-background px-4 py-3 md:-mx-8 md:px-8">
            <SaveButton state={state} onSave={onSave} disabled={disabled} />
            <FormStatus state={state} dirty={dirty} />
            <div className="ml-auto flex flex-wrap items-center gap-2">{children}</div>
        </div>
    );
}

export const STATUS_OPTIONS = [
    { value: 'draft' as const, label: 'Draft (hidden)' },
    { value: 'published' as const, label: 'Published' },
];
