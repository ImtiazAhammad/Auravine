'use client';

import { Check, Copy, Upload } from 'lucide-react';
import { useState } from 'react';
import { uploadImage } from '@/lib/admin/upload';
import { copyText } from '@/lib/admin/view';
import { cn } from '@/lib/utils';
import { EmptyState, PageHeader, button, errorText, inputClass, panelClass } from './ui';
import { IMAGE_TYPES } from './ImagePicker';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Media = Record<string, any>;

export function MediaLibrary({ items }: { items: Media[] }) {
    const [rows, setRows] = useState<Media[]>(items);
    const [alt, setAlt] = useState('');
    const [busy, setBusy] = useState(false);
    const [over, setOver] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState<{ url: string; ok: boolean } | null>(null);

    async function upload(file: File | undefined) {
        if (!file || busy) return;
        setBusy(true);
        setError(null);
        try {
            const uploaded = await uploadImage(file, { alt });
            setRows((all) => [uploaded as Media, ...all]);
            setAlt('');
        } catch (e) {
            setError((e as Error).message);
        }
        setBusy(false);
    }

    async function copy(url: string) {
        setCopied({ url, ok: await copyText(url, navigator.clipboard) });
    }

    return (
        <div className="space-y-6 pb-12">
            <PageHeader title="Media" description="Images you upload here can be picked in projects and blog posts. They cannot be deleted from this screen." />
            <div className={cn(panelClass, 'grid gap-5 p-5 md:grid-cols-2')}>
                <label className="block space-y-1.5">
                    <span className="block text-[13px] font-medium">Description of the next image</span>
                    <input className={cn(inputClass, 'h-10')} value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="What the image shows" />
                    <span className="block text-xs text-muted-foreground">Read aloud by screen readers. Write it before you upload.</span>
                </label>
                <label
                    onDragOver={(e) => { e.preventDefault(); setOver(true); }}
                    onDragLeave={() => setOver(false)}
                    onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files[0]); }}
                    className={cn(
                        'flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-4 py-6 text-center transition-colors has-[:focus-visible]:border-brand',
                        over ? 'border-brand bg-brand/5' : 'border-border hover:border-foreground/30',
                    )}
                >
                    <Upload className="size-5 text-brand" aria-hidden />
                    <span className="text-sm font-medium">{busy ? 'Uploading…' : 'Drop an image here, or choose a file'}</span>
                    <span className="text-xs text-muted-foreground">WebP, PNG, JPEG, GIF, SVG or AVIF, up to 5 MB</span>
                    <input type="file" className="sr-only" disabled={busy} accept={IMAGE_TYPES} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
                </label>
                {error && <p role="alert" className={cn('text-sm md:col-span-2', errorText)}>{error}</p>}
            </div>
            {rows.length === 0 ? <EmptyState title="No images yet" hint="Upload the first one above." /> : (
                <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {rows.map((m) => {
                        const mine = copied?.url === m.public_url ? copied : null;
                        return (
                            <li key={m.id ?? m.path} className={cn(panelClass, 'overflow-hidden')}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={m.public_url} alt={m.alt?.en ?? ''} className="aspect-[4/3] w-full border-b border-border bg-muted object-cover" loading="lazy" />
                                <div className="space-y-2 p-3">
                                    <div>
                                        <p className={cn('truncate text-sm font-medium', !m.alt?.en && 'text-muted-foreground')}>{m.alt?.en || 'No description'}</p>
                                        <p className="truncate text-xs text-muted-foreground" title={m.path}>{String(m.path).split('/').pop()}</p>
                                    </div>
                                    <button type="button" onClick={() => copy(m.public_url)} className={cn(button('secondary', 'sm'), 'w-full')}>
                                        {mine?.ok ? <Check className="size-3.5 text-brand" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                                        {mine ? (mine.ok ? 'Copied' : 'Copy failed') : 'Copy link'}
                                    </button>
                                    {mine && !mine.ok && <input readOnly aria-label="Image link" className={cn(inputClass, 'text-xs')} value={m.public_url} onFocus={(e) => e.target.select()} />}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
