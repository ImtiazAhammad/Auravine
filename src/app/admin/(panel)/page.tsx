import { unstable_rethrow } from 'next/navigation';
import { DashboardView } from '@/components/admin/DashboardView';
import { adminGet } from '@/lib/admin/server';

type Row = Record<string, unknown>;

async function items(path: string): Promise<Row[] | null> {
    try {
        return (await adminGet<{ items: Row[] }>(path, '/admin')).items;
    } catch (error) {
        unstable_rethrow(error); // let a session redirect through
        return null;
    }
}

export default async function Dashboard() {
    const [projects, posts, messages] = await Promise.all([items('/projects'), items('/blog-posts'), items('/messages')]);
    return <DashboardView projects={projects} posts={posts} messages={messages} />;
}
