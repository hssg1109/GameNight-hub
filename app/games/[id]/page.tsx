import { notFound } from "next/navigation";
import Link from "next/link";
import GameThumbnail from "@/components/GameThumbnail";
import {
  ArrowLeft,
  Users,
  Clock,
  Star,
  BookOpen,
  ExternalLink,
  Tag,
  BarChart3,
  ChevronRight,
} from "lucide-react";
import YouTubeEmbed from "@/components/YouTubeEmbed";
import { BGGGame, GameMetadata } from "@/lib/types";
import {
  formatPlayers,
  formatPlayTime,
  formatRating,
  formatWeight,
  getWeightColor,
  getWeightLabel,
} from "@/lib/utils";
import { cn } from "@/lib/utils";

async function getGameData(
  id: number
): Promise<{ game: BGGGame; metadata: GameMetadata | null } | null> {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

    const res = await fetch(`${baseUrl}/api/bgg/game/${id}`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function GameDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const id = parseInt(params.id);
  if (isNaN(id)) notFound();

  const data = await getGameData(id);
  if (!data) notFound();

  const { game, metadata } = data;
  const bggUrl = `https://boardgamegeek.com/boardgame/${game.id}`;

  return (
    <div>
      {/* 뒤로가기 */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-shelf-text-muted hover:text-shelf-accent mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        책장으로 돌아가기
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 왼쪽: 이미지 + 기본 정보 */}
        <div className="lg:col-span-1 space-y-4">
          {/* 게임 이미지 */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-shelf-warm shadow-lg">
            <GameThumbnail
              src={game.image || game.thumbnail}
              alt={game.name}
              className="object-contain p-2"
              sizes="(max-width: 1024px) 100vw, 33vw"
            />
          </div>

          {/* 스탯 카드 */}
          <div className="bg-white rounded-2xl border border-shelf-warm p-4 space-y-3">
            <h3 className="text-sm font-semibold text-shelf-text-muted uppercase tracking-wide">
              게임 정보
            </h3>

            {[
              {
                icon: <Users className="w-4 h-4" />,
                label: "플레이 인원",
                value: formatPlayers(game.minPlayers, game.maxPlayers),
              },
              {
                icon: <Clock className="w-4 h-4" />,
                label: "플레이 시간",
                value: formatPlayTime(game.minPlayTime, game.maxPlayTime, game.playingTime),
              },
              {
                icon: <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />,
                label: "BGG 평점",
                value: formatRating(game.bggRating),
              },
              {
                icon: <BarChart3 className="w-4 h-4" />,
                label: "복잡도 (BGG Weight)",
                value: game.weight ? (
                  <span className={cn("px-2 py-0.5 rounded text-xs font-medium", getWeightColor(game.weight))}>
                    {formatWeight(game.weight)} / 5 &nbsp;({getWeightLabel(game.weight)})
                  </span>
                ) : (
                  "-"
                ),
              },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm text-shelf-text-muted">
                  {item.icon}
                  {item.label}
                </span>
                <span className="text-sm font-medium text-shelf-text">{item.value}</span>
              </div>
            ))}

            <div className="pt-2 border-t border-shelf-warm">
              <a
                href={bggUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-shelf-warm hover:bg-shelf-wood-light/30 text-sm text-shelf-wood font-medium transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                BGG에서 보기
              </a>
            </div>
          </div>

          {/* 상황 태그 */}
          {(metadata?.situation_tags?.length ?? 0) > 0 && (
            <div className="bg-white rounded-2xl border border-shelf-warm p-4">
              <h3 className="text-sm font-semibold text-shelf-text-muted uppercase tracking-wide mb-3">
                추천 상황
              </h3>
              <div className="flex flex-wrap gap-2">
                {metadata!.situation_tags.map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1 text-xs bg-shelf-warm text-shelf-wood px-2.5 py-1.5 rounded-full"
                  >
                    <Tag className="w-3 h-3" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 오른쪽: 상세 정보 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 제목 */}
          <div>
            <h1 className="text-3xl font-bold text-shelf-text">{game.name}</h1>
            {game.yearPublished > 0 && (
              <p className="text-shelf-text-muted mt-1">{game.yearPublished}년 출판</p>
            )}
          </div>

          {/* 설명 */}
          {game.description && (
            <div className="bg-white rounded-2xl border border-shelf-warm p-5">
              <h2 className="text-lg font-semibold text-shelf-text mb-3">게임 소개</h2>
              <div
                className="text-sm text-shelf-text-muted leading-relaxed line-clamp-5"
                dangerouslySetInnerHTML={{
                  __html: game.description
                    .replace(/&#10;/g, "<br/>")
                    .replace(/&amp;/g, "&")
                    .replace(/&mdash;/g, "—"),
                }}
              />
            </div>
          )}

          {/* 설명서 */}
          {(metadata?.rulebook_urls?.length ?? 0) > 0 && (
            <div className="bg-white rounded-2xl border border-shelf-warm p-5">
              <h2 className="text-lg font-semibold text-shelf-text mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-500" />
                설명서
              </h2>
              <div className="space-y-2">
                {metadata!.rulebook_urls.map((entry, i) => (
                  <a
                    key={i}
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-100 transition-colors group"
                  >
                    <span className="flex items-center gap-2 text-sm font-medium text-blue-700">
                      <BookOpen className="w-4 h-4" />
                      {entry.label || `설명서 ${i + 1}`}
                    </span>
                    <ChevronRight className="w-4 h-4 text-blue-400 group-hover:translate-x-0.5 transition-transform" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* 유튜브 영상 */}
          {(metadata?.youtube_urls?.length ?? 0) > 0 && (
            <div className="bg-white rounded-2xl border border-shelf-warm p-5">
              <h2 className="text-lg font-semibold text-shelf-text mb-4 flex items-center gap-2">
                <span className="text-red-500">▶</span>
                플레이 영상 / 리뷰
              </h2>
              <div className="space-y-6">
                {metadata!.youtube_urls.map((entry, i) => (
                  <YouTubeEmbed key={i} url={entry.url} label={entry.label} />
                ))}
              </div>
            </div>
          )}

          {/* 메모 */}
          {metadata?.notes && (
            <div className="bg-shelf-warm rounded-2xl border border-shelf-wood-light/30 p-5">
              <h2 className="text-sm font-semibold text-shelf-text-muted uppercase tracking-wide mb-2">
                메모
              </h2>
              <p className="text-sm text-shelf-text whitespace-pre-wrap leading-relaxed">
                {metadata.notes}
              </p>
            </div>
          )}

          {/* 카테고리 & 메카닉 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(game.categories?.length ?? 0) > 0 && (
              <div className="bg-white rounded-2xl border border-shelf-warm p-4">
                <h3 className="text-sm font-semibold text-shelf-text-muted mb-2">카테고리</h3>
                <div className="flex flex-wrap gap-1.5">
                  {game.categories!.map((c) => (
                    <span key={c} className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded-lg">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {(game.mechanics?.length ?? 0) > 0 && (
              <div className="bg-white rounded-2xl border border-shelf-warm p-4">
                <h3 className="text-sm font-semibold text-shelf-text-muted mb-2">메카닉</h3>
                <div className="flex flex-wrap gap-1.5">
                  {game.mechanics!.map((m) => (
                    <span key={m} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
