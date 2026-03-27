import { NextResponse } from "next/server";
import { fetchUserCollection } from "@/lib/bgg";
import { getAllMetadata } from "@/lib/supabase";
import { EnrichedGame } from "@/lib/types";
import { MOCK_GAMES } from "@/data/mock-games";

export const runtime = "nodejs";
export const revalidate = 3600; // 1시간 캐시

export async function GET() {
  // ── 강제 Mock 모드 ───────────────────────────────────────────────────────
  if (process.env.USE_MOCK_DATA === "true") {
    return NextResponse.json({
      games: MOCK_GAMES,
      total: MOCK_GAMES.length,
      mock: true,
    });
  }

  // ── BGG API 시도 (토큰 없어도 public 컬렉션은 접근 가능) ────────────────────
  try {
    const username = process.env.BGG_USERNAME || "david_bbu";

    const [games, allMetadata] = await Promise.all([
      fetchUserCollection(username),
      getAllMetadata().catch(() => []),
    ]);

    const metadataMap = new Map(allMetadata.map((m) => [m.bgg_id, m]));

    const enrichedGames: EnrichedGame[] = games
      .map((game) => ({
        ...game,
        metadata: metadataMap.get(game.id),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "ko"));

    return NextResponse.json({ games: enrichedGames, total: enrichedGames.length });
  } catch (error) {
    // ── BGG 실패 시 Mock 폴백 ─────────────────────────────────────────────
    console.warn("BGG API 접근 실패, mock 데이터로 폴백:", error instanceof Error ? error.message : error);
    return NextResponse.json({
      games: MOCK_GAMES,
      total: MOCK_GAMES.length,
      mock: true,
      bggError: error instanceof Error ? error.message : "BGG API 접근 불가",
    });
  }
}
