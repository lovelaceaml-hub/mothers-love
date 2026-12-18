import type { Aggregate, DisplayGardenAmount, Recognition } from '@/lib/contracts';

/**
 * The Garden deliberately accepts a smaller public projection than a full
 * recognition record. Submitted names, moderation reasons, and other private
 * fields cannot be passed to these components by type.
 */
export type GardenRecognition = Pick<
  Recognition,
  'id' | 'recipient' | 'message' | 'expressionIds' | 'createdAt' | 'firstPublishedAt' | 'featured'
>;

/** Aggregate values used by the public summary scenes. */
export type GardenAggregate = Pick<Aggregate, 'periodStart' | 'periodEnd' | 'recognitions' | 'expressionCounts' | 'expressionTotal'>;

export type GardenDetailTier = 'compact' | 'standard' | 'detailed';
export type GardenEntryTreatment = 'seed' | 'ribbon' | 'bloom';
export type GardenDecorationLevel = 'full' | 'soft' | 'minimal';

export const GARDEN_POOL_CAP = 12;
export const GARDEN_NEWEST_WINDOW_MS = 8_000;

export interface GardenDecoration {
  sparkles: boolean;
  background: boolean;
  trails: boolean;
  constellations: boolean;
}

export const GARDEN_ENTRY_TREATMENTS: readonly GardenEntryTreatment[] = ['seed', 'ribbon', 'bloom'];

function graphemeUnits(text: string): string[] {
  const Segmenter = (Intl as typeof Intl & {
    Segmenter?: new (
      locales?: string | string[],
      options?: { granularity: 'grapheme' },
    ) => { segment(input: string): Iterable<{ segment: string }> };
  }).Segmenter;

  if (Segmenter) {
    return Array.from(new Segmenter(undefined, { granularity: 'grapheme' }).segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

function publishedTime(record: GardenRecognition): number {
  const published = Date.parse(record.firstPublishedAt ?? record.createdAt);
  return Number.isFinite(published) ? published : 0;
}

export function projectGardenRecognition(record: Recognition): GardenRecognition {
  return {
    id: record.id,
    recipient: record.recipient,
    message: record.message,
    expressionIds: [...record.expressionIds],
    createdAt: record.createdAt,
    firstPublishedAt: record.firstPublishedAt,
    featured: record.featured,
  };
}

export function projectGardenAggregate(aggregate: Aggregate): GardenAggregate {
  return {
    periodStart: aggregate.periodStart,
    periodEnd: aggregate.periodEnd,
    recognitions: aggregate.recognitions,
    expressionCounts: [...aggregate.expressionCounts],
    expressionTotal: aggregate.expressionTotal,
  };
}

/**
 * Resolve the requested amount without allocating one browser node per
 * active record. The caller may still keep a larger server-side collection.
 */
export function resolveGardenAmount(amount: DisplayGardenAmount | undefined, availableCount: number): number {
  const available = Math.max(0, Math.floor(availableCount));
  if (amount === 'all-active' || amount === undefined) return Math.min(available, GARDEN_POOL_CAP);
  if (!Number.isSafeInteger(amount) || amount < 1) return Math.min(available, GARDEN_POOL_CAP);
  return Math.min(amount, available, GARDEN_POOL_CAP);
}

/** Fair ordering favors records shown least often, then newest records. */
export function fairGardenOrder(
  records: readonly GardenRecognition[],
  presentationHistory: Readonly<Record<string, number>> = {},
): GardenRecognition[] {
  return [...records].sort((left, right) => {
    const leftPresented = presentationHistory[left.id] ?? -1;
    const rightPresented = presentationHistory[right.id] ?? -1;
    if (leftPresented !== rightPresented) return leftPresented - rightPresented;
    const publishedDifference = publishedTime(right) - publishedTime(left);
    if (publishedDifference !== 0) return publishedDifference;
    return left.id.localeCompare(right.id);
  });
}

function uniqueRecords(records: readonly GardenRecognition[]): GardenRecognition[] {
  const seen = new Set<string>();
  return records.filter((record) => {
    if (seen.has(record.id)) return false;
    seen.add(record.id);
    return true;
  });
}

/** Choose a bounded, fair Garden pool for a display transition. */
export function selectFairGarden(
  records: readonly GardenRecognition[],
  amount: DisplayGardenAmount | undefined = 'all-active',
  presentationHistory: Readonly<Record<string, number>> = {},
): GardenRecognition[] {
  const unique = uniqueRecords(records);
  return fairGardenOrder(unique, presentationHistory).slice(0, resolveGardenAmount(amount, unique.length));
}

export function detailTierFor(record: GardenRecognition): GardenDetailTier {
  const length = graphemeUnits(record.message).length;
  if (length <= 120) return 'compact';
  if (length <= 300) return 'standard';
  return 'detailed';
}

export function newestGardenId(records: readonly GardenRecognition[]): string | null {
  return records.reduce<string | null>((newest, record) => {
    if (!newest) return record.id;
    const current = records.find((candidate) => candidate.id === newest);
    if (!current) return record.id;
    const difference = publishedTime(record) - publishedTime(current);
    return difference > 0 || (difference === 0 && record.id.localeCompare(current.id) > 0) ? record.id : newest;
  }, null);
}

export function isNewestGardenCard(
  record: GardenRecognition,
  records: readonly GardenRecognition[],
  nowMs: number,
  introducedAtMs?: number,
): boolean {
  const newestId = newestGardenId(records);
  const age = nowMs - (introducedAtMs ?? publishedTime(record));
  return record.id === newestId && age >= 0 && age <= GARDEN_NEWEST_WINDOW_MS;
}

export function entryTreatmentFor(index: number, rotation = 0): GardenEntryTreatment {
  const safeIndex = Number.isFinite(index) ? Math.max(0, Math.floor(index)) : 0;
  const safeRotation = Number.isFinite(rotation) ? Math.max(0, Math.floor(rotation)) : 0;
  return GARDEN_ENTRY_TREATMENTS[(safeIndex + safeRotation) % GARDEN_ENTRY_TREATMENTS.length];
}

/** Disable decoration in a content-preserving order when the frame budget tightens. */
export function adaptGardenDecoration(
  level: GardenDecorationLevel,
  requested: GardenDecoration = { sparkles: true, background: true, trails: true, constellations: true },
): GardenDecoration {
  if (level === 'minimal') return { ...requested, sparkles: false, background: false };
  if (level === 'soft') return { ...requested, sparkles: false };
  return { ...requested };
}
