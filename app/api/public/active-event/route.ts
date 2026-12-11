import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

export async function GET(request: Request) {
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`public_active_event:${clientIp}`, 60, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a minute." },
      { status: 429, headers: { "Retry-After": "60", ...NO_STORE_HEADERS } }
    );
  }

  try {
    const { data, error } = await supabaseServer
      .from("events")
      .select("name")
      .eq("status", "ACTIVE")
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ name: null }, { headers: NO_STORE_HEADERS });
    }

    return NextResponse.json({ name: data.name }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("GET /api/public/active-event error:", err);
    return NextResponse.json(
      { name: null },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
