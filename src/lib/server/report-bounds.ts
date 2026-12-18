import type { NextRequest } from "next/server";
import { endOfLosAngelesMonth, endOfLosAngelesWeek, isoDateInLosAngeles, startOfLosAngelesMonth, startOfLosAngelesWeek } from "./time";
import { validateReportQuery } from "./validation";

export type ReportBounds = { period: "week" | "month" | "all" | "custom"; from: string; to: string };

/** The report period a request names, as Los Angeles dates. Shared by the report and its CSV export. */
export function reportBounds(request: NextRequest): ReportBounds | null {
  const period = validateReportQuery(request.nextUrl.searchParams.get("period"), request.nextUrl.searchParams.get("from"), request.nextUrl.searchParams.get("to"));
  if (!period) return null;
  const now = new Date();
  if (period.period === "week") return { period: period.period, from: startOfLosAngelesWeek(now), to: endOfLosAngelesWeek(now) };
  if (period.period === "month") return { period: period.period, from: startOfLosAngelesMonth(now), to: endOfLosAngelesMonth(now) };
  if (period.period === "all") return { period: period.period, from: "1970-01-01", to: isoDateInLosAngeles(now) };
  const end = endOfLosAngelesMonth(new Date(`${period.to}T12:00:00Z`));
  return { period: period.period, from: period.from!, to: end };
}
