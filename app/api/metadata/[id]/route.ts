import { NextRequest, NextResponse } from "next/server";
import { upsertGameMetadata, deleteGameMetadata } from "@/lib/supabase";
import { GameMetadata } from "@/lib/types";
import { cookies } from "next/headers";

export const runtime = "nodejs";

function isAdminAuthenticated(): boolean {
  const cookieStore = cookies();
  const token = cookieStore.get("admin_token")?.value;
  return token === process.env.ADMIN_PASSWORD;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }

  const id = parseInt(params.id);
  if (isNaN(id)) {
    return NextResponse.json({ error: "잘못된 게임 ID" }, { status: 400 });
  }

  try {
    const body = (await req.json()) as Omit<GameMetadata, "bgg_id">;
    const metadata: GameMetadata = { bgg_id: id, ...body };
    await upsertGameMetadata(metadata);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "저장 실패";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }

  const id = parseInt(params.id);
  if (isNaN(id)) {
    return NextResponse.json({ error: "잘못된 게임 ID" }, { status: 400 });
  }

  try {
    await deleteGameMetadata(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "삭제 실패";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
