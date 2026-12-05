import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DashboardView } from './DashboardView';

const projects = [
    { id: 'p1', status: 'draft', title: { en: 'Draft project' }, slug: 'd' },
    { id: 'p2', status: 'published', title: { en: 'Live project' }, slug: 'l' },
];
const messages = [
    { id: 'm1', name: 'Farhana', subject: 'Voice agent', message: 'Hi', handled: false, created_at: '2026-12-04T11:01:00Z' },
    { id: 'm2', name: 'Old Sender', subject: 'Done', message: 'x', handled: true, created_at: '2026-11-01T00:00:00Z' },
];

describe('DashboardView', () => {
    const html = renderToStaticMarkup(<DashboardView projects={projects} posts={[]} messages={messages} />);
    it('puts unanswered messages up front and leaves handled ones out', () => {
        expect(html).toContain('Farhana');
        expect(html).not.toContain('Old Sender');
    });
    it('links each draft straight to its editor, not published items', () => {
        expect(html).toContain('href="/admin/projects/p1"');
        expect(html).not.toContain('href="/admin/projects/p2"');
    });
    it('says when a list could not be loaded instead of showing zero', () => {
        const broken = renderToStaticMarkup(<DashboardView projects={null} posts={[]} messages={null} />);
        expect(broken).toContain('Could not load messages');
        expect(broken).toContain('Could not load projects');
    });
});
