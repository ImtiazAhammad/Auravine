'use client';

import { useState } from 'react';
import { button } from './ui';

export function ConfirmDelete({ onConfirm, label = 'Delete', size }: { onConfirm: () => void; label?: string; size?: 'sm' }) {
    const [asking, setAsking] = useState(false);
    if (!asking) {
        return <button type="button" onClick={() => setAsking(true)} className={button('danger', size)}>{label}</button>;
    }
    return (
        <span className="inline-flex flex-wrap items-center gap-2 text-sm" role="alert">
            Delete permanently?
            <button type="button" onClick={onConfirm} className={button('destroy', size)}>Yes, delete</button>
            <button type="button" autoFocus onClick={() => setAsking(false)} className={button('secondary', size)}>Cancel</button>
        </span>
    );
}
