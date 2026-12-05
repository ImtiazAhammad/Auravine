import { describe, expect, it, vi } from 'vitest';
import { copyText, filterRows, formatWhen, isChanged, safeToLeaveFor } from './view';

const rows = [
    { id: '1', slug: 'shefa', status: 'published', title: { en: 'Shefa front desk', bn: 'শেফা' } },
    { id: '2', slug: 'clinic-saas', status: 'draft', title: { en: 'Clinic management' } },
];

describe('filterRows', () => {
    it('matches the English title, Bangla title or slug, ignoring case and spaces', () => {
        expect(filterRows(rows, '  FRONT ', 'all').map((r) => r.id)).toEqual(['1']);
        expect(filterRows(rows, 'শেফা', 'all').map((r) => r.id)).toEqual(['1']);
        expect(filterRows(rows, 'clinic-s', 'all').map((r) => r.id)).toEqual(['2']);
    });
    it('narrows by status and combines with the search', () => {
        expect(filterRows(rows, '', 'draft').map((r) => r.id)).toEqual(['2']);
        expect(filterRows(rows, 'shefa', 'draft')).toEqual([]);
    });
});

describe('formatWhen', () => {
    it('writes Dhaka time the same way on server and browser', () => {
        expect(formatWhen('2026-12-04T11:01:00Z')).toBe('4 Dec 2026, 17:01');
    });
    it('is empty for a missing or unreadable date', () => {
        expect(formatWhen(undefined)).toBe('');
        expect(formatWhen('not a date')).toBe('');
    });
});

describe('isChanged', () => {
    it('is false for equal form values and true after an edit', () => {
        expect(isChanged({ a: 'x', b: { en: '' } }, { a: 'x', b: { en: '' } })).toBe(false);
        expect(isChanged({ a: 'x' }, { a: 'y' })).toBe(true);
    });
});

describe('copyText', () => {
    it('reports success only when the clipboard accepted the text', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        expect(await copyText('u', { writeText })).toBe(true);
        expect(writeText).toHaveBeenCalledWith('u');
        expect(await copyText('u', { writeText: vi.fn().mockRejectedValue(new Error('denied')) })).toBe(false);
        expect(await copyText('u', undefined)).toBe(false);
    });
});

describe('safeToLeaveFor', () => {
    const here = 'https://site.test/admin/projects/1';
    it('does not warn for links that keep the page open', () => {
        expect(safeToLeaveFor({ href: 'mailto:a@b.c', target: '' }, here)).toBe(true);
        expect(safeToLeaveFor({ href: 'https://site.test/', target: '_blank' }, here)).toBe(true);
        expect(safeToLeaveFor({ href: `${here}#images`, target: '' }, here)).toBe(true);
    });
    it('warns for links that replace the page', () => {
        expect(safeToLeaveFor({ href: 'https://site.test/admin/blog', target: '' }, here)).toBe(false);
    });
});
