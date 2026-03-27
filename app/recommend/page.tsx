"use client";

import { useState, useEffect, useMemo } from "react";
import { Lightbulb, Users, Clock, RefreshCw } from "lucide-react";
import { EnrichedGame, SITUATION_TAGS } from "@/lib/types";
import GameCard from "@/components/GameCard";
import { cn } from "@/lib/utils";

export default function RecommendPage() {
  const [games, setGames] = useState<EnrichedGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [players, setPlayers] = useState("");
  const [maxTime, setMaxTime] = useState("");

  useEffect(() => {
    fetch("/api/bgg/collection")
      .then((r) => r.json())
      .then((d) => {
        setGames(d.games ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const recommended = useMemo(() => {
    if (selectedTags.length === 0 && !players && !maxTime) return [];

    return games
      .filter((g) => {
        // 인원
        if (players) {
          const n = parseInt(players);
          if (g.minPlayers > n || g.maxPlayers < n) return false;
        }
        // 시간
        if (maxTime) {
          const t = parseInt(maxTime);
          if ((g.playingTime || g.maxPlayTime) > t) return false;
        }
        // 태그
        if (selectedTags.length > 0) {
          if (!selectedTags.every((tag) => g.metadata?.situation_tags?.includes(tag)))
            return false;
        }
        return true;
      })
      .sort((a, b) => b.bggRating - a.bggRating);
  }, [games, selectedTags, players, maxTime]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const reset = () => {
    setSelectedTags([]);
    setPlayers("");
    setMaxTime("");
  };

  const hasFilter = selectedTags.length > 0 || players || maxTime;

  return (
    <div>
      {/* 헤더 */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-yellow-500 rounded-xl flex items-center justify-center">
            <Lightbulb className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-shelf-text">상황별 게임 추천</h1>
        </div>
        <p className="text-shelf-text-muted text-sm">
          오늘 어떤 게임을 할까요? 상황에 맞게 필터를 설정하면 맞는 게임을 추천해드려요.
        </p>
      </div>

      {/* 필터 카드 */}
      <div className="bg-white rounded-2xl border border-shelf-warm p-6 mb-8 space-y-5">
        {/* 인원 & 시간 */}
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-shelf-text mb-2">
              <Users className="w-4 h-4 text-shelf-accent" />
              몇 명이서 하나요?
            </label>
            <div className="flex gap-2">
              {["", "1", "2", "3", "4", "5", "6"].map((n) => (
                <button
                  key={n}
                  onClick={() => setPlayers(n)}
                  className={cn(
                    "w-9 h-9 rounded-lg text-sm font-medium border transition-all",
                    players === n
                      ? "bg-shelf-accent text-white border-shelf-accent shadow-sm"
                      : "bg-shelf-cream text-shelf-wood border-shelf-warm hover:border-shelf-wood-light"
                  )}
                >
                  {n === "" ? "전체" : `${n}인`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-shelf-text mb-2">
              <Clock className="w-4 h-4 text-shelf-accent" />
              플레이 시간이 얼마나 있나요?
            </label>
            <div className="flex gap-2 flex-wrap">
              {[
                { label: "전체", value: "" },
                { label: "30분↓", value: "30" },
                { label: "1시간↓", value: "60" },
                { label: "90분↓", value: "90" },
                { label: "2시간↓", value: "120" },
              ].map(({ label, value }) => (
                <button
                  key={value}
                  onClick={() => setMaxTime(value)}
                  className={cn(
                    "px-3 h-9 rounded-lg text-sm font-medium border transition-all",
                    maxTime === value
                      ? "bg-shelf-accent text-white border-shelf-accent shadow-sm"
                      : "bg-shelf-cream text-shelf-wood border-shelf-warm hover:border-shelf-wood-light"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 상황 태그 */}
        <div>
          <p className="text-sm font-medium text-shelf-text mb-2">어떤 상황인가요? (중복 선택 가능)</p>
          <div className="flex flex-wrap gap-2">
            {SITUATION_TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={cn(
                  "text-sm px-4 py-2 rounded-full border transition-all",
                  selectedTags.includes(tag)
                    ? "bg-shelf-accent text-white border-shelf-accent shadow-sm"
                    : "bg-shelf-cream text-shelf-wood border-shelf-warm hover:border-shelf-wood-light"
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {hasFilter && (
          <button
            onClick={reset}
            className="flex items-center gap-1.5 text-sm text-shelf-text-muted hover:text-shelf-accent transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            초기화
          </button>
        )}
      </div>

      {/* 결과 */}
      {loading ? (
        <div className="text-center py-16 text-shelf-text-muted">
          <div className="text-4xl mb-3 animate-bounce">🎲</div>
          <p>게임 목록을 불러오는 중...</p>
        </div>
      ) : !hasFilter ? (
        <div className="text-center py-16 text-shelf-text-muted">
          <div className="text-5xl mb-4">💡</div>
          <p className="text-lg font-medium text-shelf-text">위 조건을 설정해주세요</p>
          <p className="text-sm mt-1">상황에 맞는 게임을 추천해드릴게요!</p>
        </div>
      ) : recommended.length === 0 ? (
        <div className="text-center py-16 text-shelf-text-muted">
          <div className="text-5xl mb-4">😅</div>
          <p className="text-lg font-medium text-shelf-text">조건에 맞는 게임이 없어요</p>
          <p className="text-sm mt-1">조건을 조금 완화해보세요</p>
        </div>
      ) : (
        <div>
          <p className="text-sm text-shelf-text-muted mb-4">
            조건에 맞는 게임{" "}
            <span className="font-semibold text-shelf-text">{recommended.length}개</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {recommended.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
