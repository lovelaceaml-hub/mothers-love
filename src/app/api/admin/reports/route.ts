import { NextRequest } from "next/server";
import { verifyAdmin } from "@/lib/server/auth";
import { actorPayload, databaseAction } from "@/lib/server/operations";
import { databaseResult, errorResult } from "@/lib/server/response";
import { requireConfigured } from "@/lib/server/http";
import { reportBounds } from "@/lib/server/report-bounds";

export async function GET(request: NextRequest) {
  const unavailable = requireConfigured();
  if (unavailable) return unavailable;
  const verified = await verifyAdmin(request, true);
  if (!verified.actor) return errorResult(verified.result?.status || 401, verified.result?.code || "UNAUTHENTICATED");
  const bounds = reportBounds(request);
  if (!bounds) return errorResult(400, "INVALID_REQUEST");
  const result = await databaseAction("admin_report", { actor: actorPayload(verified.actor), ...bounds });
  if (result.error || !result.data || result.data.ok !== true || !result.data.aggregate || typeof result.data.aggregate !== "object") return databaseResult(result.data, result.error);
  return databaseResult({ ok: true, ...(result.data.aggregate as Record<string, unknown>) });
}
