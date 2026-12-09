import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/server/auth";
import { actorPayload, databaseAction } from "@/lib/server/operations";
import { errorResult } from "@/lib/server/response";
import { requireConfigured } from "@/lib/server/http";
import { reportBounds } from "@/lib/server/report-bounds";

export async function GET(request: NextRequest) {
  const unavailable = requireConfigured();
  if (unavailable) return unavailable;
  const verified = await verifyAdmin(request, true);
  if (!verified.actor) return errorResult(verified.result?.status || 401, verified.result?.code || "UNAUTHENTICATED");
  const bounds = reportBounds(request);
  if (!bounds) return errorResult(400, "INVALID_REQUEST");
  // The export has always sent only the dates, not the period name.
  const result = await databaseAction("admin_report", { actor: actorPayload(verified.actor), from: bounds.from, to: bounds.to });
  if (result.error || !result.data || result.data.ok !== true) return errorResult(Number(result.data?.status) || 503, String(result.data?.code || "DATABASE_ERROR"));
  const aggregate = result.data.aggregate as Record<string, unknown>;
  const expressionCounts = Array.isArray(aggregate.expressionCounts) ? aggregate.expressionCounts : [];
  const rows = [
    ["periodStart", aggregate.periodStart],
    ["periodEnd", aggregate.periodEnd],
    ["recognitions", aggregate.recognitions],
    ["expression1", expressionCounts[0] ?? 0],
    ["expression2", expressionCounts[1] ?? 0],
    ["expression3", expressionCounts[2] ?? 0],
    ["expression4", expressionCounts[3] ?? 0],
    ["expression5", expressionCounts[4] ?? 0],
    ["expression6", expressionCounts[5] ?? 0],
    ["expression7", expressionCounts[6] ?? 0],
    ["expression8", expressionCounts[7] ?? 0],
    ["expression9", expressionCounts[8] ?? 0],
    ["expressionTotal", aggregate.expressionTotal],
    ["revision", aggregate.revision],
  ];
  const csv = rows.map(([key, value]) => `${key},${JSON.stringify(value ?? "")}`).join("\n") + "\n";
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=mother-love-aggregate.csv", "Cache-Control": "no-store" } });
}

