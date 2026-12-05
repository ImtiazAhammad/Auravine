'use client';

import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ConfirmDelete } from './ConfirmDelete';
import { FormStatus, SaveButton, type SaveState } from './fields';
import { Badge, StatusBadge, panelClass } from './ui';
import { useLeaveGuard } from './useUnsaved';

/** A short record (FAQ, tech item): one summary line that opens into its form. The form stays in
 *  the page while closed, so nothing typed is lost. */
export function RecordRow({
    title, meta, status, isNew, dirty, state, onSave, onDelete, hidden, children,
}: {
    title: string; meta?: string; status: string; isNew: boolean; dirty: boolean; state: SaveState;
    onSave: () => void; onDelete: () => void; hidden?: boolean; children: React.ReactNode;
}) {
    useLeaveGuard(dirty);
    return (
        <li hidden={hidden}>
            <details className={cn(panelClass, 'group')} open={isNew || undefined}>
                <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-accent group-open:rounded-b-none [&::-webkit-details-marker]:hidden">
                    <ChevronDown className="size-4 shrink-0 -rotate-90 text-muted-foreground transition-transform group-open:rotate-0" aria-hidden />
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{title}</span>
                        {meta && <span className="block truncate text-xs text-muted-foreground">{meta}</span>}
                    </span>
                    {dirty && <Badge tone="warn">Unsaved</Badge>}
                    <StatusBadge status={status} />
                </summary>
                <div className="space-y-4 border-t border-border p-4 md:p-5">
                    {children}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <SaveButton state={state} onSave={onSave} />
                        <FormStatus state={state} dirty={dirty} />
                        <div className="ml-auto"><ConfirmDelete onConfirm={onDelete} /></div>
                    </div>
                </div>
            </details>
        </li>
    );
}
