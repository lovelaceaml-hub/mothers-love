import { describe, expect, it } from "vitest";
import {
  isDisplaySnapshot,
  parseDisplaySnapshotEtag,
  projectDisplaySnapshotHeartbeat,
} from "@/lib/display/snapshot-heartbeat";
import { projectPublicDisplaySnapshot } from "@/lib/server/public-display";

describe("display snapshot conditional response", () => {
  it("accepts only the compact heartbeat body", () => {
    const heartbeat = { unchanged: true, serverTime: "2026-10-12T12:00:00.000Z" };
    expect(projectDisplaySnapshotHeartbeat(heartbeat)).toEqual(heartbeat);
    expect(projectDisplaySnapshotHeartbeat({ ...heartbeat, recognitions: [] })).toBeNull();
    expect(projectDisplaySnapshotHeartbeat({ ...heartbeat, unchanged: false })).toBeNull();
    expect(projectDisplaySnapshotHeartbeat({ unchanged: true, serverTime: "invalid" })).toBeNull();
    expect(projectDisplaySnapshotHeartbeat(null)).toBeNull();
  });

  it("normalizes exact strong and weak content ETags and rejects malformed validators", () => {
    const tag = "a".repeat(32);
    expect(parseDisplaySnapshotEtag(`"${tag}"`)).toBe(tag);
    expect(parseDisplaySnapshotEtag(`W/"${tag}"`)).toBe(tag);
    expect(parseDisplaySnapshotEtag(tag)).toBeNull();
    expect(parseDisplaySnapshotEtag(`w/"${tag}"`)).toBeNull();
    expect(parseDisplaySnapshotEtag(`"${tag},${tag}"`)).toBeNull();
    expect(parseDisplaySnapshotEtag(`"${"A".repeat(32)}"`)).toBeNull();
    expect(parseDisplaySnapshotEtag(null)).toBeNull();
  });
});

describe("fallback TV snapshot guard", () => {
  const recognition = {
    id: "00000000-0000-4000-8000-000000000001",
    recipient: "Sample Recipient A.",
    message: "A synthetic public display message.",
    expressionIds: [2, 6],
    createdAt: "2026-09-08T10:00:00.000Z",
    firstPublishedAt: "2026-09-08T10:00:00.000Z",
    expiresAt: "2026-09-15T07:00:00.000Z",
    version: 1,
    status: "published",
    featured: true,
  };
  const raw = {
    ok: true,
    serverTime: "2026-09-08T10:01:00.000Z",
    revision: 4,
    recognitions: [recognition],
    aggregate: { periodStart: "2026-09-01", periodEnd: "2026-09-30", recognitions: 1, expressionCounts: [0, 1, 0, 0, 0, 1, 0, 0, 0], expressionTotal: 2, revision: 2 },
    settings: { version: 3, mode: "normal", motion: "standard", pauseArrivals: false, pauseRotation: false, collectionOpen: true, lowActivityMinutes: 20, readingSeconds: 20, maxBubbles: 4, showTrails: true, showConstellations: true },
    submissionUrl: "https://mothers-love.example/recognize",
    cursor: "12.1788861660",
    sync: "delta",
    arrivals: [{ eventId: "12", recognitionId: recognition.id, publishedAt: recognition.firstPublishedAt }],
  };

  it("accepts a snapshot the server projected", () => {
    const projected = projectPublicDisplaySnapshot(raw);
    expect(projected).not.toBeNull();
    expect(isDisplaySnapshot(projected)).toBe(true);
  });

  it("rejects bodies that are not a snapshot, such as a list reply", () => {
    const projected = projectPublicDisplaySnapshot(raw)!;
    expect(isDisplaySnapshot({ items: [] })).toBe(false);
    expect(isDisplaySnapshot({ unchanged: true, serverTime: projected.serverTime })).toBe(false);
    expect(isDisplaySnapshot({ ...projected, recognitions: undefined })).toBe(false);
    expect(isDisplaySnapshot({ ...projected, settings: null })).toBe(false);
    expect(isDisplaySnapshot({ ...projected, aggregate: { ...projected.aggregate, expressionCounts: "0,1" } })).toBe(false);
    expect(isDisplaySnapshot({ ...projected, serverTime: 0 })).toBe(false);
    expect(isDisplaySnapshot([projected])).toBe(false);
    expect(isDisplaySnapshot(null)).toBe(false);
    expect(isDisplaySnapshot("snapshot")).toBe(false);
  });
});
