'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { saveMessage } from '@/lib/admin/messages';
import { cleanRows } from '@/lib/admin/payload';
import { isChanged } from '@/lib/admin/view';
import { FormStatus, SaveButton, type SaveState, Section, TextField } from './fields';
import { PageHeader, button } from './ui';
import { useAdminApi } from './useAdminApi';
import { useLeaveGuard } from './useUnsaved';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Obj = Record<string, any>;

const PERSONAL_FIELDS: { key: string; label: string; multiline?: boolean }[] = [
    { key: 'name', label: 'Company name' }, { key: 'title', label: 'Title' },
    { key: 'subtitle', label: 'Subtitle', multiline: true }, { key: 'bio', label: 'About (bio)', multiline: true },
    { key: 'location', label: 'Location' }, { key: 'email', label: 'Public email' },
    { key: 'phone', label: 'Phone' }, { key: 'website', label: 'Website' }, { key: 'avatar', label: 'Avatar image path or link' },
];

/** One independently saved block of settings, with its own unsaved-changes tracking. */
function useSetting<T>(initial: T, key: string) {
    const api = useAdminApi();
    const [value, setValue] = useState<T>(initial);
    const [saved, setSaved] = useState<T>(initial);
    const [state, setState] = useState<SaveState>({ kind: 'idle' });
    const dirty = isChanged(saved, value);
    useLeaveGuard(dirty);
    async function save(payload: unknown) {
        const sent = value;
        setState({ kind: 'saving' });
        try {
            const result = (await api.send('PUT', `/settings/${key}`, { value: payload })) as { revalidated: boolean };
            setSaved(sent);
            setState({ kind: 'ok', message: saveMessage(result.revalidated) });
        } catch (e) {
            setState({ kind: 'error', message: (e as Error).message });
        }
    }
    return { value, setValue, state, dirty, save };
}

function PersonalCard({ initial }: { initial: Obj }) {
    const { value, setValue, state, dirty, save } = useSetting<Obj>({ ...initial }, 'personal');
    // The API wants every main field present (even empty) but not blank optional ones.
    const OPTIONAL = ['phone', 'website'];
    const clean = () => Object.fromEntries(Object.entries(value).filter(([k, v]) => !(OPTIONAL.includes(k) && typeof v === 'string' && v.trim() === '')));
    return (
        <Section title="Company details" description="Name, contact details and the short texts used across the site.">
            <div className="grid gap-4 sm:grid-cols-2">
                {PERSONAL_FIELDS.map((f) => (
                    <div key={f.key} className={f.multiline ? 'sm:col-span-2' : undefined}>
                        <TextField label={f.label} value={value[f.key] ?? ''} multiline={f.multiline} onChange={(v) => setValue({ ...value, [f.key]: v })} />
                    </div>
                ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2"><SaveButton state={state} onSave={() => save(clean())} /><FormStatus state={state} dirty={dirty} /></div>
        </Section>
    );
}

function RowsCard<T extends Obj>({
    title, settingKey, initial, fields, blank, columns, optional = [],
}: { title: string; settingKey: string; initial: T[]; fields: { key: keyof T & string; label: string }[]; blank: T; columns: string; optional?: string[] }) {
    const { value: rows, setValue: setRows, state, dirty, save } = useSetting<T[]>(initial, settingKey);
    const edit = (i: number, key: string, v: string) => setRows(rows.map((r, n) => (n === i ? { ...r, [key]: v } : r)));
    return (
        <Section title={title}>
            {rows.length === 0 ? <p className="text-sm text-muted-foreground">None yet.</p> : (
                <ul className="divide-y divide-border">
                    {rows.map((row, i) => (
                        <li key={i} className={`grid grid-cols-1 items-end gap-3 py-4 first:pt-0 last:pb-0 ${columns}`}>
                            {fields.map((f) => <TextField key={f.key} label={f.label} value={row[f.key] ?? ''} onChange={(v) => edit(i, f.key, v)} />)}
                            <button type="button" onClick={() => setRows(rows.filter((_, n) => n !== i))} className={`${button('ghost')} justify-self-start`} aria-label={`Remove row ${i + 1} from ${title}`}>
                                <Trash2 className="size-4" aria-hidden /><span className="sm:sr-only">Remove</span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <SaveButton state={state} onSave={() => save(cleanRows(rows, optional))} />
                <button type="button" onClick={() => setRows([...rows, { ...blank }])} className={button()}><Plus className="size-4" aria-hidden />Add row</button>
                <FormStatus state={state} dirty={dirty} />
            </div>
        </Section>
    );
}

export function SettingsEditor({ settings }: { settings: Obj }) {
    return (
        <div className="max-w-4xl space-y-6 pb-12">
            <PageHeader title="Site settings" description="Each block is saved on its own." />
            <PersonalCard initial={settings.personal ?? {}} />
            <RowsCard
                title="Social links" settingKey="social_links" initial={settings.social_links ?? []} blank={{ platform: '', url: '', icon: '', username: '' }} optional={['username']}
                columns="sm:grid-cols-2 lg:grid-cols-[1fr_2fr_1fr_1fr_auto]"
                fields={[{ key: 'platform', label: 'Platform' }, { key: 'url', label: 'Link (https)' }, { key: 'icon', label: 'Icon name' }, { key: 'username', label: 'Username' }]}
            />
            <RowsCard
                title="Languages" settingKey="languages" initial={settings.languages ?? []} blank={{ name: '', level: '' }}
                columns="sm:grid-cols-[1fr_1fr_auto]"
                fields={[{ key: 'name', label: 'Language' }, { key: 'level', label: 'Level' }]}
            />
        </div>
    );
}
