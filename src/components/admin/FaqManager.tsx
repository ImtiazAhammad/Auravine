'use client';

import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { saveMessage, slugify } from '@/lib/admin/messages';
import type { Bi } from '@/lib/admin/payload';
import { BilingualField } from './BilingualField';
import { type SaveState, STATUS_OPTIONS, SelectField, TextField } from './fields';
import { RecordRow } from './RecordRow';
import { EmptyState, PageHeader, button } from './ui';
import { useAdminApi } from './useAdminApi';
import { isChanged } from '@/lib/admin/view';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Item = Record<string, any>;
const bi = (v?: { en?: string; bn?: string } | null): Bi => ({ en: v?.en ?? '', bn: v?.bn ?? '' });
const body = (b: Bi) => ({ en: b.en.trim(), ...(b.bn.trim() ? { bn: b.bn.trim() } : {}) });

function FaqRow({ item, onDone, onCreated }: { item: Item | null; onDone: () => void; onCreated?: (id: string) => void }) {
    const api = useAdminApi();
    const [id, setId] = useState<string | null>(item?.id ?? null);
    const [key, setKey] = useState<string>(item?.key ?? '');
    const [status, setStatus] = useState<'draft' | 'published'>(item?.status ?? 'published');
    const [order, setOrder] = useState(String(item?.sort_order ?? 0));
    const [question, setQuestion] = useState<Bi>(bi(item?.question));
    const [answer, setAnswer] = useState<Bi>(bi(item?.answer));
    const [state, setState] = useState<SaveState>({ kind: 'idle' });
    const values = { status, order, question, answer };
    const [saved, setSaved] = useState(values);
    const dirty = isChanged(saved, values);

    async function save() {
        const finalKey = key || slugify(question.en);
        if (!finalKey) return setState({ kind: 'error', message: 'Write the English question first' });
        setState({ kind: 'saving' });
        try {
            const payload = { key: finalKey, status, sort_order: Number(order) || 0, question: body(question), answer: body(answer) };
            const result = (await api.send(id ? 'PUT' : 'POST', id ? `/faqs/${id}` : '/faqs', payload)) as { item: Item; revalidated: boolean };
            setId(result.item.id);
            setKey(finalKey);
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
                await api.send('DELETE', `/faqs/${id}`);
            } catch (e) {
                return setState({ kind: 'error', message: (e as Error).message });
            }
        }
        onDone();
    }

    return (
        <RecordRow
            title={question.en || 'New question'} meta={`Order ${order || 0}${answer.bn || question.bn ? ' · has Bangla' : ' · English only'}`}
            status={status} isNew={!item} dirty={dirty} state={state} onSave={save} onDelete={remove}
        >
            <BilingualField label="Question" value={question} onChange={setQuestion} />
            <BilingualField label="Answer" value={answer} onChange={setAnswer} multiline rows={4} />
            <div className="grid gap-4 sm:grid-cols-2">
                <SelectField label="Visibility" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
                <TextField label="Sort order" value={order} onChange={setOrder} inputMode="numeric" />
            </div>
        </RecordRow>
    );
}

export function FaqManager({ items }: { items: Item[] }) {
    const router = useRouter();
    const [adding, setAdding] = useState<number[]>([]);
    // Rows made in this visit are already on screen; do not list them twice after a refresh.
    const [created, setCreated] = useState<string[]>([]);
    const add = <button type="button" onClick={() => setAdding([Date.now(), ...adding])} className={button('primary')}><Plus className="size-4" aria-hidden />Add FAQ</button>;
    const existing = items.filter((i) => !created.includes(i.id));
    return (
        <div className="space-y-5 pb-12">
            <PageHeader title="FAQs" description="Questions shown on the public site. Open one to edit it." actions={add} />
            <ul className="space-y-2">
                {adding.map((n) => <FaqRow key={n} item={null} onCreated={(id) => setCreated((c) => [...c, id])} onDone={() => setAdding((a) => a.filter((x) => x !== n))} />)}
                {existing.map((item) => <FaqRow key={item.id} item={item} onDone={() => router.refresh()} />)}
            </ul>
            {items.length === 0 && adding.length === 0 && <EmptyState title="No FAQs yet" hint="Add the questions customers ask most often." action={add} />}
        </div>
    );
}
