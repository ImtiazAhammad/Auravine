'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Logo } from '@/components/layout/Logo';
import { cn } from '@/lib/utils';
import { button, errorText, inputClass, panelClass } from './ui';

export function LoginForm() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [reveal, setReveal] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    async function submit(event: React.FormEvent) {
        event.preventDefault();
        setBusy(true);
        setError(null);
        try {
            const response = await fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            if (response.ok) {
                router.push('/admin');
                router.refresh();
                return;
            }
            const data = await response.json().catch(() => ({}));
            setError(data?.error ?? 'Could not sign in');
        } catch {
            setError('Could not reach the server. Check your connection and try again.');
        }
        setBusy(false);
    }

    return (
        <div className="w-full max-w-sm space-y-6">
            <div className="flex justify-center"><Logo height={28} priority /></div>
            <form onSubmit={submit} className={cn(panelClass, 'space-y-4 p-6')}>
                <div className="space-y-1">
                    <h1 className="text-xl font-bold tracking-tight">Admin sign in</h1>
                    <p className="text-sm text-muted-foreground">Manage the content of the Auravine website.</p>
                </div>
                <label className="block space-y-1.5">
                    <span className="block text-[13px] font-medium">Email</span>
                    <input className={cn(inputClass, 'h-10')} type="email" autoComplete="username" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} required />
                </label>
                <div className="space-y-1.5">
                    <label htmlFor="admin-password" className="block text-[13px] font-medium">Password</label>
                    <div className="relative">
                        <input id="admin-password" className={cn(inputClass, 'h-10 pr-11')} type={reveal ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                        <button type="button" onClick={() => setReveal(!reveal)} aria-pressed={reveal} aria-label="Show password" className="absolute right-1 top-1 grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
                            {reveal ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                        </button>
                    </div>
                </div>
                {error && <p role="alert" className={cn('text-sm', errorText)}>{error}</p>}
                <button type="submit" disabled={busy} className={cn(button('primary'), 'w-full')}>{busy ? 'Signing in…' : 'Sign in'}</button>
            </form>
            <p className="text-center text-sm"><a href="/" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Back to the website</a></p>
        </div>
    );
}
