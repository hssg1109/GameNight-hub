import { NextResponse } from "next/server";
import { fetchUserCollection } from "@/lib/bgg";
import { getAllMetadata } from "@/lib/supabase";
import { EnrichedGame } from "@/lib/types";
import { MOCK_GAMES, OWNED_EXPANSIONS } from "@/data/mock-games";

export const runtime = "nodejs";
export const revalidate = 3600; // 1시간 캐시

export async function GET() {
  // ── 강제 Mock 모드 ───────────────────────────────────────────────────────
  if (process.env.USE_MOCK_DATA === "true") {
    const gamesWithExpansions = MOCK_GAMES.map((g) => ({
      ...g,
      ownedExpansions: OWNED_EXPANSIONS[g.id] ?? [],
    }));
    return NextResponse.json({
      games: gamesWithExpansions,
      total: gamesWithExpansions.length,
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

    // 확장판 컬렉션 fetch (BGG API mock 폴백 포함)
    const expansionData = await fetchExpansionMap(username).catch(() => OWNED_EXPANSIONS);

    const finalGames = enrichedGames.map((g) => ({
      ...g,
      ownedExpansions: expansionData[g.id] ?? [],
    }));

    return NextResponse.json({ games: finalGames, total: finalGames.length });
  } catch (error) {
    // ── BGG 실패 시 Mock 폴백 ─────────────────────────────────────────────
    console.warn("BGG API 접근 실패, mock 데이터로 폴백:", error instanceof Error ? error.message : error);
    const gamesWithExpansions = MOCK_GAMES.map((g) => ({
      ...g,
      ownedExpansions: OWNED_EXPANSIONS[g.id] ?? [],
    }));
    return NextResponse.json({
      games: gamesWithExpansions,
      total: gamesWithExpansions.length,
      mock: true,
      bggError: error instanceof Error ? error.message : "BGG API 접근 불가",
    });
  }
}

/**
 * BGG에서 확장판 컬렉션을 가져와 본판 ID → 확장판 목록으로 매핑
 * 실패 시 mock 데이터로 폴백
 */
async function fetchExpansionMap(
  username: string
): Promise<Record<number, import("@/lib/types").OwnedExpansion[]>> {
  const { fetchUserExpansions } = await import("@/lib/bgg");
  const expansions = await fetchUserExpansions(username);

  const map: Record<number, import("@/lib/types").OwnedExpansion[]> = {};
  await Promise.all(
    expansions.map(async (exp) => {
      try {
        const res = await fetch(
          `https://boardgamegeek.com/api/geekitems?objecttype=thing&objectid=${exp.id}&nosession=1`,
          { next: { revalidate: 86400 } }
        );
        if (!res.ok) return;
        const data = await res.json();
        const links: { objecttype?: string; objectid?: string; name?: string }[] =
          data?.item?.links?.boardgameexpansion ?? [];
        // inbound 링크(이 확장판이 확장하는 본판)
        for (const link of links) {
          const baseId = link.objectid ? parseInt(link.objectid) : NaN;
          if (!isNaN(baseId)) {
            if (!map[baseId]) map[baseId] = [];
            map[baseId].push({
              id: exp.id,
              name: exp.name,
              yearPublished: exp.yearPublished,
              thumbnail: exp.thumbnail,
            });
          }
        }
      } catch {
        // 개별 확장판 fetch 실패 무시
      }
    })
  );

  return map;
}
