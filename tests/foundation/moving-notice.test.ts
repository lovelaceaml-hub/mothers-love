import { describe, expect, it } from "vitest";
import { NEW_ADDRESS, movingDay, showsNotice } from "@/components/campaign/moving-notice";

describe("moving notice", () => {
  it("stays hidden until a real day is set", () => {
    expect(movingDay(undefined)).toBeNull();
    expect(movingDay("")).toBeNull();
    expect(movingDay("2027-02-30")).toBeNull();
    expect(movingDay("soon")).toBeNull();
    expect(movingDay("2027-01-10")).toBe("Sunday, January 10");
  });
  it("never covers the TV", () => {
    expect(showsNotice("/")).toBe(true);
    expect(showsNotice("/recognize")).toBe(true);
    expect(showsNotice("/admin")).toBe(true);
    expect(showsNotice("/display")).toBe(false);
    expect(showsNotice("/display/v6")).toBe(false);
    expect(showsNotice("/world")).toBe(false);
  });
  it("points to the new address", () => {
    expect(NEW_ADDRESS).toBe("https://lvz.app/mothers-love");
  });
});
