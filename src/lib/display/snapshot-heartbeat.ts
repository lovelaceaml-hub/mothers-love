import type { DisplaySnapshot } from "@/lib/contracts";
import { parseContentEtag } from "@/lib/etag";

export type DisplaySnapshotHeartbeat = {
  unchanged: true;
  serverTime: string;
};

export function projectDisplaySnapshotHeartbeat(value: unknown): DisplaySnapshotHeartbeat | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (Object.keys(record).length !== 2 || record.unchanged !== true) return null;
  if (typeof record.serverTime !== "string" || record.serverTime.length > 64 || !Number.isFinite(Date.parse(record.serverTime))) return null;
  return { unchanged: true, serverTime: record.serverTime };
}

export function parseDisplaySnapshotEtag(value: string | null): string | null {
  return parseContentEtag(value);
}

/**
 * The fields the fallback TV view reads before anything else. A response body without them
 * is a failed read (the TV marks itself stale), never a snapshot.
 */
export function isDisplaySnapshot(value: unknown): value is DisplaySnapshot {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const candidate = value as Partial<Record<keyof DisplaySnapshot, unknown>>;
  const aggregate = candidate.aggregate as Record<string, unknown> | null | undefined;
  return typeof candidate.serverTime === "string"
    && Array.isArray(candidate.recognitions)
    && Boolean(candidate.settings) && typeof candidate.settings === "object"
    && Boolean(aggregate) && typeof aggregate === "object"
    && typeof aggregate?.periodStart === "string" && Array.isArray(aggregate?.expressionCounts);
}
