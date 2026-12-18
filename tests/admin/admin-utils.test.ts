import { describe, expect, it } from 'vitest';
import type { AdminRecognition } from '@/lib/contracts';
import {
  actionExplanation,
  graphemeLength,
  isExpired,
  numberRecognitions,
  validateEditorDraft,
} from '@/components/admin/admin-utils';

const recognition = (overrides: Partial<AdminRecognition> = {}): AdminRecognition => ({
  id: 'synthetic-recognition',
  recipient: 'Mina K.',
  message: 'Thank you for being there.',
  expressionIds: [2, 8],
  createdAt: '2026-09-07T10:00:00.000Z',
  firstPublishedAt: '2026-09-07T10:00:00.000Z',
  expiresAt: '2026-09-14T10:00:00.000Z',
  version: 3,
  status: 'published',
  featured: false,
  submittedName: 'Synthetic Sender',
  reason: null,
  ...overrides,
});

describe('admin editor safety helpers', () => {
  it('clears eligibility at expiry', () => {
    const expiresAt = '2026-09-07T10:00:00.000Z';
    expect(isExpired(expiresAt, Date.parse('2026-09-07T10:00:01.000Z'))).toBe(true);
  });

  it('counts graphemes at the 500 boundary instead of UTF-16 code units', () => {
    const message = '🙂'.repeat(500);
    expect(graphemeLength(message)).toBe(500);
    expect(validateEditorDraft({ recipient: 'Mina K.', submittedName: 'Synthetic Sender', message, expressionIds: [1] })).toEqual([]);
    expect(validateEditorDraft({ recipient: 'Mina K.', submittedName: 'Synthetic Sender', message: `${message}a`, expressionIds: [1] })).toContain('Messages must be 500 characters or fewer.');
  });

  it('explains restore based on prior publication', () => {
    expect(actionExplanation('restore', recognition({ status: 'invalid', firstPublishedAt: null }))).toBe('Return this message to review.');
    expect(actionExplanation('restore', recognition({ status: 'hidden', firstPublishedAt: null }))).toBe('Return this message to review.');
    expect(actionExplanation('restore', recognition({ status: 'invalid' }))).toBe('Return this message to the display and campaign totals.');
    expect(actionExplanation('restore', recognition({ status: 'hidden' }))).toBe('Return this message to the display.');
  });
});

describe('numberRecognitions', () => {
  const rows = [recognition({ id: 'a' }), recognition({ id: 'b' }), recognition({ id: 'c' })];

  it('counts up from 1 in arrival order when oldest first', () => {
    expect(numberRecognitions(rows, 164, 1, 'oldest').map((row) => row.sequence)).toEqual([1, 2, 3]);
    expect(numberRecognitions(rows, 164, 4, 'oldest').map((row) => row.sequence)).toEqual([151, 152, 153]);
  });

  it('counts down from the total when newest first so the number still means arrival order', () => {
    expect(numberRecognitions(rows, 164, 1, 'newest').map((row) => row.sequence)).toEqual([164, 163, 162]);
    expect(numberRecognitions(rows, 164, 4, 'newest').map((row) => row.sequence)).toEqual([14, 13, 12]);
  });

  it('never numbers below 1 when the total is stale', () => {
    expect(numberRecognitions(rows, 1, 1, 'newest').map((row) => row.sequence)).toEqual([1, 1, 1]);
  });

  it('keeps every field of the recognition', () => {
    expect(numberRecognitions(rows, 3, 1, 'oldest')[0]).toMatchObject({ id: 'a', submittedName: 'Synthetic Sender', sequence: 1 });
  });
});
