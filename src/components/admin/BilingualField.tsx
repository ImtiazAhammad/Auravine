'use client';

import { useState } from 'react';
import { Markdown } from '@/components/Markdown';
import type { Bi } from '@/lib/admin/payload';
import { cn } from '@/lib/utils';
import { inputClass } from './ui';

export function BilingualField({
    label, value, onChange, multiline = false, rows = 4, markdown = false, hint,
}: {
    label: string; value: Bi; onChange: (value: Bi) => void;
    multiline?: boolean; rows?: number; markdown?: boolean; hint?: string;
}) {
    const [tab, setTab] = useState<'en' | 'bn'>('en');
    const set = (text: string) => onChange({ ...value, [tab]: text });
    const shown = tab === 'bn' && value.bn ? value.bn : value.en;
    const placeholder = tab === 'bn' ? 'Bangla (optional; English is shown where empty)' : undefined;
    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium">{label}</span>
                <div role="tablist" aria-label={`${label} language`} className="flex gap-0.5 rounded-md border border-border bg-muted/50 p-0.5">
                    {(['en', 'bn'] as const).map((lang) => {
                        const translated = lang === 'bn' && Boolean(value.bn.trim());
                        return (
                            <button
                                key={lang}
                                type="button"
                                role="tab"
                                aria-selected={tab === lang}
                                data-state={translated ? 'has-translation' : undefined}
                                title={lang === 'en' ? 'English' : translated ? 'Bangla (filled in)' : 'Bangla (empty)'}
                                onClick={() => setTab(lang)}
                                className={cn(
                                    'flex h-6 items-center gap-1 rounded px-2 text-[11px] font-semibold transition-colors',
                                    tab === lang ? 'bg-background text-foreground shadow-sm ring-1 ring-border' : 'text-muted-foreground hover:text-foreground',
                                )}
                            >
                                <span>{lang.toUpperCase()}</span>
                                {translated && <span aria-hidden className="size-1.5 rounded-full bg-brand" />}
                            </button>
                        );
                    })}
                </div>
            </div>
            <div className={cn(markdown && 'grid gap-3 xl:grid-cols-2')}>
                {multiline ? (
                    <textarea className={cn(inputClass, 'leading-relaxed')} lang={tab} aria-label={label} rows={rows} value={value[tab]} onChange={(e) => set(e.target.value)} placeholder={placeholder} />
                ) : (
                    <input className={cn(inputClass, 'h-10')} lang={tab} aria-label={label} type="text" value={value[tab]} onChange={(e) => set(e.target.value)} placeholder={placeholder} />
                )}
                {markdown && (
                    <div className="max-h-[32rem] overflow-y-auto rounded-lg border border-dashed border-border bg-background px-4 py-3">
                        <p className="mb-3 text-xs font-medium text-muted-foreground">Preview</p>
                        <div className="max-w-[70ch] text-sm leading-relaxed text-foreground [&_h2]:mb-2 [&_h2]:text-lg [&_h3]:mb-2 [&_h3]:text-base [&_ol]:mb-3 [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:space-y-1">
                            <Markdown source={shown} />
                        </div>
                    </div>
                )}
            </div>
            {hint && <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>}
        </div>
    );
}
