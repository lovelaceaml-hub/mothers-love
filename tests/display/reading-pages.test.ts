import { describe, expect, it } from 'vitest';

import type { Recognition } from '@/lib/contracts';
import { readingTotalDuration, recognitionReadingPageCount, splitVerbatimMessage } from '@/lib/display/reading-pages';

function recognition(overrides: Partial<Recognition> = {}): Recognition {
  return {
    id: 'synthetic-reading',
    recipient: 'Synthetic recipient',
    message: 'Synthetic appreciation message.',
    expressionIds: [1, 2],
    createdAt: '2026-09-08T12:00:00.000Z',
    firstPublishedAt: '2026-09-08T12:00:00.000Z',
    expiresAt: '2126-09-08T12:00:00.000Z',
    version: 1,
    status: 'published',
    featured: false,
    ...overrides,
  };
}

describe('reading pages', () => {
  it('splits a long message verbatim into pages of at most seven lines', () => {
    const message = Array.from({ length: 24 }, (_, index) => `Line ${index + 1}: preserve this exact appreciation.\n`).join('').slice(0, 500);
    const pages = splitVerbatimMessage(message);
    expect(pages.join('')).toBe(message);
    expect(pages.length).toBeGreaterThan(1);
    const denseLines = `${'A\n'.repeat(249)}A`;
    const densePages = splitVerbatimMessage(denseLines);
    expect(densePages.join('')).toBe(denseLines);
    expect(Math.max(...densePages.map((page) => (page.match(/\n/g) ?? []).length))).toBeLessThanOrEqual(7);
  });

  it('keeps a short message on one page and adds an expressions page only when needed', () => {
    expect(splitVerbatimMessage('')).toEqual(['']);
    expect(recognitionReadingPageCount(recognition())).toBe(1);
    expect(recognitionReadingPageCount(recognition({ expressionIds: [1, 2, 3, 4, 5] }))).toBe(2);
    const long = recognition({ message: 'Synthetic words. '.repeat(30) });
    expect(recognitionReadingPageCount(long)).toBe(splitVerbatimMessage(long.message).length + 1);
  });

  it('reads longer messages for longer, within 12 seconds and 2 minutes', () => {
    expect(readingTotalDuration(recognition({ message: '', expressionIds: [] }))).toBe(12_000);
    expect(readingTotalDuration(recognition({ message: 'x'.repeat(500) }))).toBeGreaterThan(readingTotalDuration(recognition()));
    expect(readingTotalDuration(recognition({ message: 'x'.repeat(10_000) }))).toBe(120_000);
  });
});
