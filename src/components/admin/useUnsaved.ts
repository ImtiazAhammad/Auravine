'use client';

import { useEffect, useRef } from 'react';
import { safeToLeaveFor } from '@/lib/admin/view';

/* One set of listeners however many forms have unsaved edits, so the question is asked once. */
let dirtyForms = 0;

const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();

function guardLinks(event: MouseEvent) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!link || safeToLeaveFor(link, window.location.href)) return;
    if (!window.confirm('You have unsaved changes. Leave without saving?')) event.preventDefault();
}

export function useLeaveGuard(dirty: boolean) {
    useEffect(() => {
        if (!dirty) return;
        if (dirtyForms++ === 0) {
            window.addEventListener('beforeunload', beforeUnload);
            document.addEventListener('click', guardLinks, true);
        }
        return () => {
            if (--dirtyForms === 0) {
                window.removeEventListener('beforeunload', beforeUnload);
                document.removeEventListener('click', guardLinks, true);
            }
        };
    }, [dirty]);
}

/** Ctrl+S or Cmd+S saves the page's form. */
export function useSaveShortcut(onSave: () => void, enabled: boolean) {
    const latest = useRef(onSave);
    useEffect(() => { latest.current = onSave; });
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
                event.preventDefault();
                if (enabled) latest.current();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [enabled]);
}
