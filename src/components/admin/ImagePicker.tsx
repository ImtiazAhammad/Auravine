'use client';

import { Images, Upload } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { uploadImage } from '@/lib/admin/upload';
import { button, errorText, inputClass } from './ui';
import { useAdminApi } from './useAdminApi';

interface MediaItem { id: string; path: string; public_url: string; alt?: { en?: string } | null }

export const IMAGE_TYPES = 'image/webp,image/png,image/jpeg,image/gif,image/svg+xml,image/avif';

/** Upload a new image or pick one from the library; calls onPick with its URL or path. */
export function LibraryPicker({ onPick }: { onPick: (url: string) => void }) {
    const api = useAdminApi();
    const [items, setItems] = useState<MediaItem[] | null>(null);
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function toggle() {
        setOpen(!open);
        if (!open && items === null) {
            try {
                setItems(((await api.get('/media')) as { items: MediaItem[] }).items);
            } catch (e) {
                setError((e as Error).message);
            }
        }
    }

    async function upload(file: File | undefined) {
        if (!file) return;
        setBusy(true);
        setError(null);
        try {
            const uploaded = await uploadImage(file);
            setItems((current) => [uploaded as MediaItem, ...(current ?? [])]);
            onPick(uploaded.public_url);
        } catch (e) {
            setError((e as Error).message);
        }
        setBusy(false);
    }

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
                <label className={cn(button('secondary', 'sm'), 'cursor-pointer has-[:focus-visible]:border-brand')}>
                    <Upload className="size-3.5" aria-hidden />{busy ? 'Uploading…' : 'Upload image'}
                    <input type="file" accept={IMAGE_TYPES} className="sr-only" disabled={busy} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
                </label>
                <button type="button" onClick={toggle} aria-expanded={open} className={button('ghost', 'sm')}>
                    <Images className="size-3.5" aria-hidden />{open ? 'Hide library' : 'Choose from library'}
                </button>
            </div>
            {error && <p role="alert" className={cn('text-sm', errorText)}>{error}</p>}
            {open && (
                <ul className="grid max-h-64 grid-cols-3 gap-2 overflow-y-auto rounded-lg border border-border bg-background p-2 sm:grid-cols-5">
                    {items === null && !error && <li className="col-span-full px-1 py-2 text-sm text-muted-foreground">Loading images…</li>}
                    {(items ?? []).map((item) => (
                        <li key={item.id ?? item.path}>
                            <button type="button" onClick={() => onPick(item.public_url)} className="block w-full overflow-hidden rounded-md border border-border transition-shadow hover:ring-2 hover:ring-brand" title={item.alt?.en || item.path} aria-label={`Use ${item.alt?.en || item.path}`}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={item.public_url} alt="" className="aspect-square w-full object-cover" loading="lazy" />
                            </button>
                        </li>
                    ))}
                    {items?.length === 0 && <li className="col-span-full px-1 py-2 text-sm text-muted-foreground">No images yet.</li>}
                </ul>
            )}
        </div>
    );
}

export function ImagePicker({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
    return (
        <div className="space-y-2">
            <label className="block space-y-1.5">
                <span className="block text-[13px] font-medium">{label}</span>
                <input className={cn(inputClass, 'h-10')} type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://… or /path/in/public.webp" />
            </label>
            {value && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={value} alt="" className="aspect-video w-full max-w-sm rounded-lg border border-border bg-muted object-cover" />
            )}
            <LibraryPicker onPick={onChange} />
        </div>
    );
}
