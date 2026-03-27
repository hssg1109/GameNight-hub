import { NextRequest, NextResponse } from "next/server";
import { fetchGameDetail } from "@/lib/bgg";
import { getGameMetadata } from "@/lib/supabase";
import { MOCK_GAMES, OWNED_EXPANSIONS } from "@/data/mock-games";

export const runtime = "nodejs";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = parseInt(params.id);
  if (isNaN(id)) {
    return NextResponse.json({ error: "잘못된 게임 ID" }, { status: 400 });
  }

  // ── 강제 Mock 모드 ───────────────────────────────────────────────────────
  if (process.env.USE_MOCK_DATA === "true") {
    const mockGame = MOCK_GAMES.find((g) => g.id === id);
    if (mockGame) {
      return NextResponse.json({ game: mockGame, metadata: mockGame.metadata ?? null, mock: true });
    }
    return NextResponse.json({ error: "샘플 데이터에 없는 게임입니다." }, { status: 404 });
  }

  // ── BGG API 시도 (토큰 없어도 public 게임은 접근 가능) ──────────────────────
  try {
    const [game, metadata] = await Promise.all([
      fetchGameDetail(id),
      getGameMetadata(id).catch(() => null),
    ]);

    return NextResponse.json({ game, metadata });
  } catch (error) {
    // ── BGG 실패 시 Mock 폴백 ─────────────────────────────────────────────
    console.warn("BGG 게임 상세 실패, mock 폴백:", id, error instanceof Error ? error.message : error);
    const mockGame = MOCK_GAMES.find((g) => g.id === id);
    if (mockGame) {
      return NextResponse.json({
        game: mockGame,
        metadata: mockGame.metadata ?? null,
        mock: true,
        bggError: error instanceof Error ? error.message : "BGG API 접근 불가",
      });
    }
    return NextResponse.json({ error: "게임을 찾을 수 없습니다." }, { status: 404 });
  }
}
