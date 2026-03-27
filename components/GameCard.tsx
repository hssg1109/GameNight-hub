"use client";

import Link from "next/link";
import { Users, Clock, Star, BookOpen, Youtube, Tag } from "lucide-react";
import { EnrichedGame } from "@/lib/types";
import { cn, formatPlayers, formatPlayTime, formatRating, formatWeight, getWeightColor } from "@/lib/utils";
import GameThumbnail from "./GameThumbnail";

interface GameCardProps {
  game: EnrichedGame;
  view?: "grid" | "list";
}

export default function GameCard({ game, view = "grid" }: GameCardProps) {
  const hasRulebook = (game.metadata?.rulebook_urls?.length ?? 0) > 0;
  const hasVideo = (game.metadata?.youtube_urls?.length ?? 0) > 0;
  const tags = game.metadata?.situation_tags ?? [];

  if (view === "list") {
    return (
      <Link href={`/games/${game.id}`} className="block group">
        <div className="flex gap-4 bg-white rounded-xl p-4 shadow-card hover:shadow-card-hover transition-all border border-shelf-warm hover:border-shelf-wood-light">
          {/* 썸네일 */}
          <div className="flex-shrink-0 w-16 h-16 relative rounded-lg overflow-hidden bg-shelf-warm">
            <GameThumbnail
              src={game.thumbnail}
              alt={game.name}
              className="object-cover group-hover:scale-105 transition-transform"
              sizes="64px"
            />
          </div>

          {/* 정보 */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-shelf-text group-hover:text-shelf-accent transition-colors truncate">
                  {game.name}
                </h3>
                <p className="text-xs text-shelf-text-muted">{game.yearPublished || "-"}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                {hasRulebook && (
                  <span title="설명서 있음" className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center">
                    <BookOpen className="w-3 h-3 text-blue-600" />
                  </span>
                )}
                {hasVideo && (
                  <span title="영상 있음" className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center">
                    <Youtube className="w-3 h-3 text-red-600" />
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 mt-1 text-xs text-shelf-text-muted flex-wrap">
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {formatPlayers(game.minPlayers, game.maxPlayers)}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatPlayTime(game.minPlayTime, game.maxPlayTime, game.playingTime)}
              </span>
              {game.bggRating > 0 && (
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  {formatRating(game.bggRating)}
                </span>
              )}
              {(game.weight ?? 0) > 0 && (
                <span className={cn("px-1.5 py-0.5 rounded text-xs font-medium", getWeightColor(game.weight!))}>
                  {formatWeight(game.weight!)}
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/games/${game.id}`} className="block group">
      <div className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all border border-shelf-warm hover:border-shelf-wood-light overflow-hidden h-full flex flex-col">
        {/* 이미지 */}
        <div className="relative aspect-square bg-shelf-warm overflow-hidden">
          <GameThumbnail
            src={game.thumbnail}
            alt={game.name}
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />

          {/* 배지 */}
          <div className="absolute top-2 right-2 flex flex-col gap-1">
            {hasRulebook && (
              <span title="설명서 있음" className="w-7 h-7 rounded-full bg-blue-500/90 backdrop-blur-sm flex items-center justify-center shadow-md">
                <BookOpen className="w-3.5 h-3.5 text-white" />
              </span>
            )}
            {hasVideo && (
              <span title="영상 있음" className="w-7 h-7 rounded-full bg-red-500/90 backdrop-blur-sm flex items-center justify-center shadow-md">
                <Youtube className="w-3.5 h-3.5 text-white" />
              </span>
            )}
          </div>

          {/* 플레이 횟수 */}
          {game.numPlays > 0 && (
            <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full backdrop-blur-sm">
              {game.numPlays}회 플레이
            </div>
          )}
        </div>

        {/* 내용 */}
        <div className="p-3 flex flex-col flex-1">
          <h3 className="font-semibold text-shelf-text text-sm leading-snug group-hover:text-shelf-accent transition-colors line-clamp-2">
            {game.name}
          </h3>
          <p className="text-xs text-shelf-text-muted mt-0.5">{game.yearPublished || ""}</p>

          <div className="mt-2 flex flex-wrap gap-1.5 text-xs text-shelf-text-muted">
            <span className="flex items-center gap-0.5">
              <Users className="w-3 h-3" />
              {formatPlayers(game.minPlayers, game.maxPlayers)}
            </span>
            <span className="flex items-center gap-0.5">
              <Clock className="w-3 h-3" />
              {formatPlayTime(game.minPlayTime, game.maxPlayTime, game.playingTime)}
            </span>
            {game.bggRating > 0 && (
              <span className="flex items-center gap-0.5">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                {formatRating(game.bggRating)}
              </span>
            )}
          </div>

          {(game.weight ?? 0) > 0 && (
            <div className="mt-2">
              <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", getWeightColor(game.weight!))}>
                복잡도 {formatWeight(game.weight!)}
              </span>
            </div>
          )}

          {/* 상황 태그 */}
          {tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {tags.slice(0, 2).map((tag) => (
                <span key={tag} className="flex items-center gap-0.5 text-xs bg-shelf-warm text-shelf-wood px-1.5 py-0.5 rounded-full">
                  <Tag className="w-2.5 h-2.5" />
                  {tag}
                </span>
              ))}
              {tags.length > 2 && (
                <span className="text-xs text-shelf-text-muted">+{tags.length - 2}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
