import { describe, expect, it } from "vitest";
import {
  parseDisplaySnapshotEtag,
  projectDisplaySnapshotHeartbeat,
} from "@/lib/display/snapshot-heartbeat";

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
