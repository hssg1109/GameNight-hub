import { NextRequest, NextResponse } from "next/server";
import { getAllMetadata } from "@/lib/supabase";
import { cookies } from "next/headers";

export const runtime = "nodejs";

function isAdminAuthenticated(): boolean {
  const cookieStore = cookies();
  const token = cookieStore.get("admin_token")?.value;
  return token === process.env.ADMIN_PASSWORD;
}

export async function GET(_req: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }
  const data = await getAllMetadata();
  return NextResponse.json({ data });
}
