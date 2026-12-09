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
