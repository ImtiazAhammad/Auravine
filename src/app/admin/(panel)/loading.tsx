export default function Loading() {
    return (
        <div className="space-y-6 pb-12" role="status" aria-label="Loading">
            <div className="h-8 w-48 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
            <div className="divide-y divide-border rounded-xl border border-border bg-card">
                {[0, 1, 2, 3, 4].map((n) => (
                    <div key={n} className="flex items-center gap-4 px-4 py-4">
                        <div className="h-10 w-16 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
                        <div className="flex-1 space-y-2">
                            <div className="h-3.5 w-2/5 animate-pulse rounded bg-muted motion-reduce:animate-none" />
                            <div className="h-3 w-1/4 animate-pulse rounded bg-muted motion-reduce:animate-none" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
