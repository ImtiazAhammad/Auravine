'use client';

import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { saveMessage, techKey } from '@/lib/admin/messages';
import { type SaveState, STATUS_OPTIONS, SelectField, TextField } from './fields';
import { RecordRow } from './RecordRow';
import { EmptyState, PageHeader, Segmented, button } from './ui';
import { useAdminApi } from './useAdminApi';
import { isChanged } from '@/lib/admin/view';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Item = Record<string, any>;
type Kind = 'tech' | 'tool' | 'hard_skill' | 'soft_skill';
const KINDS: { value: Kind; label: string }[] = [
    { value: 'tech', label: 'Technology' }, { value: 'tool', label: 'Tool' },
    { value: 'hard_skill', label: 'Hard skill' }, { value: 'soft_skill', label: 'Soft skill' },
];

function TechRow({ item, kind: defaultKind, hidden, onDone, onCreated }: { item: Item | null; kind: Kind; hidden: boolean; onDone: () => void; onCreated?: (id: string) => void }) {
    const api = useAdminApi();
    const [id, setId] = useState<string | null>(item?.id ?? null);
    const [key, setKey] = useState<string>(item?.key ?? '');
    const [kind, setKind] = useState<Kind>(item?.kind ?? defaultKind);
    const [name, setName] = useState<string>(item?.name ?? '');
    const [icon, setIcon] = useState<string>(item?.icon ?? '');
    const [category, setCategory] = useState<string>(item?.category ?? '');
    const [url, setUrl] = useState<string>(item?.url ?? '');
    const [status, setStatus] = useState<'draft' | 'published'>(item?.status ?? 'published');
    const [order, setOrder] = useState(String(item?.sort_order ?? 0));
    const [description, setDescription] = useState<string>(item?.extra?.description ?? '');
    const [level, setLevel] = useState<string>(item?.extra?.level ?? '');
    const [state, setState] = useState<SaveState>({ kind: 'idle' });
    const skill = kind === 'hard_skill' || kind === 'soft_skill';
    const values = { kind, name, icon, category, url, status, order, description, level };
    const [saved, setSaved] = useState(values);
    const dirty = isChanged(saved, values);

    async function save() {
        if (!name.trim()) return setState({ kind: 'error', message: 'Name is required' });
        const extra = { ...(item?.extra ?? {}) };
        for (const [k, v] of [['description', description], ['level', level]] as const) {
            if (v.trim()) extra[k] = v.trim(); else delete extra[k];
        }
        setState({ kind: 'saving' });
        try {
            const payload = {
                key: key || techKey(kind, name), status, sort_order: Number(order) || 0, kind, name: name.trim(),
                icon: icon.trim() || null, category: category.trim() || null, url: url.trim() || null, extra,
            };
            const result = (await api.send(id ? 'PUT' : 'POST', id ? `/tech-items/${id}` : '/tech-items', payload)) as { item: Item; revalidated: boolean };
            setId(result.item.id);
            setKey(payload.key);
            setSaved(values);
            if (!item) onCreated?.(result.item.id);
            setState({ kind: 'ok', message: saveMessage(result.revalidated) });
        } catch (e) {
            setState({ kind: 'error', message: (e as Error).message });
        }
    }

    async function remove() {
        if (id) {
            try {
                await api.send('DELETE', `/tech-items/${id}`);
            } catch (e) {
                return setState({ kind: 'error', message: (e as Error).message });
            }
        }
        onDone();
    }

    return (
        <RecordRow
            title={name || 'New item'} meta={[category, level, `Order ${order || 0}`].filter(Boolean).join(' · ')}
            status={status} isNew={!item} hidden={hidden} dirty={dirty} state={state} onSave={save} onDelete={remove}
        >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <TextField label="Name" value={name} onChange={setName} />
                <SelectField label="Kind" value={kind} onChange={setKind} options={KINDS} />
                <TextField label="Category" value={category} onChange={setCategory} />
                {!skill && <TextField label="Icon (https link)" value={icon} onChange={setIcon} />}
                {!skill && <TextField label="Website" value={url} onChange={setUrl} />}
                {skill && <TextField label="Level" value={level} onChange={setLevel} hint="For example expert" />}
                <SelectField label="Visibility" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
                <TextField label="Sort order" value={order} onChange={setOrder} inputMode="numeric" />
            </div>
            {skill && <TextField label="Description" value={description} onChange={setDescription} multiline />}
        </RecordRow>
    );
}

export function TechManager({ items }: { items: Item[] }) {
    const router = useRouter();
    const [filter, setFilter] = useState<Kind>('tech');
    const [adding, setAdding] = useState<{ n: number; kind: Kind }[]>([]);
    const [created, setCreated] = useState<string[]>([]);
    const add = <button type="button" onClick={() => setAdding([{ n: Date.now(), kind: filter }, ...adding])} className={button('primary')}><Plus className="size-4" aria-hidden />Add item</button>;
    const existing = items.filter((i) => !created.includes(i.id));
    const empty = !existing.some((i) => i.kind === filter) && !adding.some((a) => a.kind === filter);
    return (
        <div className="space-y-5 pb-12">
            <PageHeader title="Tech, tools and skills" description="The technology names and skills listed on the public site." actions={add} />
            <Segmented label="Kind" value={filter} onChange={setFilter}
                options={KINDS.map((k) => ({ value: k.value, label: `${k.label} (${items.filter((i) => i.kind === k.value).length})` }))} />
            {/* Every row stays mounted and is only hidden, so switching kinds keeps unsaved typing. */}
            <ul className="space-y-2">
                {adding.map((a) => <TechRow key={a.n} item={null} kind={a.kind} hidden={a.kind !== filter} onCreated={(id) => setCreated((c) => [...c, id])} onDone={() => setAdding((all) => all.filter((x) => x.n !== a.n))} />)}
                {existing.map((item) => <TechRow key={item.id} item={item} kind={item.kind} hidden={item.kind !== filter} onDone={() => router.refresh()} />)}
            </ul>
            {empty && <EmptyState title="Nothing of this kind yet" action={add} />}
        </div>
    );
}
