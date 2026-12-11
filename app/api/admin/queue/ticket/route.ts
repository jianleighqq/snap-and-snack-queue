import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireOperatorSession } from "@/lib/auth-server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  const isAuthorized = await requireOperatorSession(request);
  if (!isAuthorized) {
    return NextResponse.json(
      { error: "Unauthorized. Operator session required." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const url = new URL(request.url);
    const queueId = url.searchParams.get("queueId");

    if (!queueId || typeof queueId !== "string" || !queueId.trim()) {
      return NextResponse.json(
        { error: "queueId query parameter is required" },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const guestToken = await db.getGuestTokenByQueueId(queueId.trim());

    if (!guestToken) {
      return NextResponse.json(
        { error: "Guest or ticket token not found" },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    const rawBaseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const baseUrl = rawBaseUrl.replace(/\/$/, "");
    const ticketUrl = `${baseUrl}/guest?token=${encodeURIComponent(guestToken)}`;

    return NextResponse.json(
      {
        success: true,
        ticketUrl,
        guestToken,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("GET /api/admin/queue/ticket error:", error);
    return NextResponse.json(
      { error: "Failed to generate ticket URL" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
