import { describe, expect, it } from "vitest";
import { screenRecognition } from "@/lib/server/filter";
import { addVectors, expressionTotal, vectorDiff, vectorForExpressions, zeroVector } from "@/lib/server/vectors";
import { graphemeLength, startOfLosAngelesWeek } from "@/lib/server/time";
import { validateAdminListQuery, validateEditablePatch, validateRecognitionInput } from "@/lib/server/validation";

describe("backend input validation", () => {
  const base = { submittedName: "Sender A.", recipient: "Friend M.", message: "Thank you for your kindness.", expressionIds: [2, 6, 8], requestKey: "request-1234" };

  it("accepts the 500 grapheme boundary and rejects 501", () => {
    expect(validateRecognitionInput({ ...base, message: "🙂".repeat(500) }).issues).toHaveLength(0);
    expect(validateRecognitionInput({ ...base, message: "🙂".repeat(501) }).issues.some((issue) => issue.field === "message")).toBe(true);
  });

  it("counts combining and emoji text by grapheme", () => {
    expect(graphemeLength("e\u0301")).toBe(1);
    expect(graphemeLength("👩‍👩‍👧‍👦")).toBe(1);
  });

  it("accepts single, full, nickname, and Unicode names after trimming", () => {
    const cases = [
      ["Cher", "Mary Jane"],
      ["  Maya Rodriguez  ", "  张 伟  "],
      ["M.", "Jean-Luc E\u0301"],
      ["A\u0301", "👩‍👩‍👧‍👦"],
    ] as const;

    for (const [submittedName, recipient] of cases) {
      const result = validateRecognitionInput({ ...base, submittedName, recipient });
      expect(result.issues).toEqual([]);
      expect(result.value).toMatchObject({ submittedName: submittedName.trim(), recipient: recipient.trim() });
    }
  });

  it("rejects blank names after trimming", () => {
    expect(validateRecognitionInput({ ...base, submittedName: "   " }).issues).toContainEqual({ field: "submittedName", code: "required" });
    expect(validateRecognitionInput({ ...base, recipient: "\t\n" }).issues).toContainEqual({ field: "recipient", code: "required" });
  });

  it("rejects zero-width, joiner, variation-selector, and control-only names as required", () => {
    for (const value of ["\u200B", "\u200D", "\uFE0F", "\u0000"]) {
      const result = validateRecognitionInput({ ...base, submittedName: value, recipient: value });
      expect(result.issues).toContainEqual({ field: "submittedName", code: "required" });
      expect(result.issues).toContainEqual({ field: "recipient", code: "required" });
    }
  });

  it("keeps the 80-grapheme name boundary and rejects 81", () => {
    const nameAtLimit = `${"a".repeat(78)} B`;
    const nameOverLimit = `${"a".repeat(79)} B`;
    expect(validateRecognitionInput({ ...base, submittedName: nameAtLimit }).issues).toEqual([]);
    expect(validateRecognitionInput({ ...base, submittedName: nameOverLimit }).issues).toContainEqual({ field: "submittedName", code: "too_long" });
    expect(validateRecognitionInput({ ...base, recipient: nameOverLimit }).issues).toContainEqual({ field: "recipient", code: "too_long" });
  });

  it("accepts flexible editable names and preserves trimmed values", () => {
    expect(validateEditablePatch({ submittedName: " Sender Fullname ", recipient: " Friend Fullname " }).value).toEqual({ submittedName: "Sender Fullname", recipient: "Friend Fullname" });
    expect(validateEditablePatch({ submittedName: "   " }).issues).toContainEqual({ field: "submittedName", code: "required" });
    expect(validateEditablePatch({ submittedName: "\u200D" }).issues).toContainEqual({ field: "submittedName", code: "required" });
    expect(validateEditablePatch({ recipient: "\uFE0F" }).issues).toContainEqual({ field: "recipient", code: "required" });
    expect(validateEditablePatch({ recipient: "🙂".repeat(81) }).issues).toContainEqual({ field: "recipient", code: "too_long" });
  });

  it("keeps editable requestKey immutable while accepting partial fields", () => {
    expect(validateEditablePatch({ message: "A corrected message", requestKey: "ignored" }).value).toEqual({ message: "A corrected message" });
  });

  it("holds explicit unsafe categories and publishes ordinary thanks", () => {
    expect(screenRecognition(base.submittedName, base.recipient, base.message).disposition).toBe("publish");
    expect(screenRecognition(base.submittedName, base.recipient, "Please call me at 555-555-5555").disposition).toBe("publish");
    expect(screenRecognition(base.submittedName, base.recipient, "The hospital diagnosis was difficult").disposition).toBe("publish");
    expect(screenRecognition(base.submittedName, base.recipient, "Please keep this private matter between us").disposition).toBe("publish");
    expect(screenRecognition(base.submittedName, base.recipient, "What the shit").categories).toEqual(["profanity"]);
  });
});

describe("contribution vectors", () => {
  it("calculates first publication, edit deltas and totals", () => {
    const original = vectorForExpressions([2, 6, 8]);
    const edited = vectorForExpressions([2, 8]);
    expect(original[0]).toBe(1);
    expect(expressionTotal(original)).toBe(3);
    expect(vectorDiff(edited, original)).toEqual([0, 0, 0, 0, 0, 0, -1, 0, 0, 0]);
    expect(addVectors(original, vectorDiff(edited, original))).toEqual(edited);
    expect(zeroVector()).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });
});

describe("reporting time", () => {
  it("uses Sunday-start Los Angeles weeks", () => {
    expect(startOfLosAngelesWeek(new Date("2026-09-07T12:00:00Z"))).toMatch(/^2026-09-0[67]$/);
  });
});

describe("admin list query validation", () => {
  it("defaults to newest first when no order is asked for", () => {
    expect(validateAdminListQuery(null, null, null, null)).toEqual({ status: null, expression: null, from: null, to: null, sort: "newest" });
    expect(validateAdminListQuery(null, null, null, null, "")).toMatchObject({ sort: "newest" });
  });

  it("accepts oldest first, the order submissions came in", () => {
    expect(validateAdminListQuery("held", "2", "2026-09-01", "2026-09-30", "oldest")).toEqual({ status: "held", expression: 2, from: "2026-09-01", to: "2026-09-30", sort: "oldest" });
  });

  it("rejects any other order word", () => {
    expect(validateAdminListQuery(null, null, null, null, "random")).toBeNull();
    expect(validateAdminListQuery(null, null, null, null, "created_at DESC")).toBeNull();
  });
});
