"use client";

import { useState, useMemo } from "react";
import { Search, SlidersHorizontal, X, LayoutGrid, List } from "lucide-react";
import { EnrichedGame, SITUATION_TAGS } from "@/lib/types";
import { cn } from "@/lib/utils";
import GameCard from "./GameCard";

interface SearchFilterProps {
  games: EnrichedGame[];
}

type SortKey = "name" | "rating" | "weight" | "players" | "playtime" | "numPlays";

export default function SearchFilter({ games }: SearchFilterProps) {
  const [query, setQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [minPlayers, setMinPlayers] = useState("");
  const [maxPlayTime, setMaxPlayTime] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("name");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let result = [...games];

    // 텍스트 검색
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter((g) => g.name.toLowerCase().includes(q));
    }

    // 인원 필터
    if (minPlayers) {
      const n = parseInt(minPlayers);
      result = result.filter((g) => g.minPlayers <= n && g.maxPlayers >= n);
    }

    // 플레이 시간 필터
    if (maxPlayTime) {
      const t = parseInt(maxPlayTime);
      result = result.filter((g) => (g.playingTime || g.maxPlayTime) <= t);
    }

    // 상황 태그 필터
    if (selectedTags.length > 0) {
      result = result.filter((g) =>
        selectedTags.every((tag) => g.metadata?.situation_tags?.includes(tag))
      );
    }

    // 정렬
    result.sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.bggRating - a.bggRating;
        case "weight":
          return (b.weight ?? 0) - (a.weight ?? 0);
        case "players":
          return a.minPlayers - b.minPlayers;
        case "playtime":
          return (a.playingTime || a.maxPlayTime) - (b.playingTime || b.maxPlayTime);
        case "numPlays":
          return b.numPlays - a.numPlays;
        default:
          return a.name.localeCompare(b.name, "ko");
      }
    });

    return result;
  }, [games, query, minPlayers, maxPlayTime, selectedTags, sortBy]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const clearFilters = () => {
    setQuery("");
    setSelectedTags([]);
    setMinPlayers("");
    setMaxPlayTime("");
    setSortBy("name");
  };

  const hasActiveFilters =
    query || selectedTags.length > 0 || minPlayers || maxPlayTime;

  return (
    <div>
      {/* 검색 & 컨트롤 바 */}
      <div className="flex gap-3 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-shelf-text-muted" />
          <input
            type="text"
            placeholder="게임 이름으로 검색..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-shelf-warm bg-white focus:outline-none focus:ring-2 focus:ring-shelf-accent focus:border-transparent text-sm text-shelf-text placeholder:text-shelf-text-muted"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-shelf-text-muted hover:text-shelf-text"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={cn(
            "flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors",
            showFilters || hasActiveFilters
              ? "bg-shelf-accent text-white border-shelf-accent"
              : "bg-white border-shelf-warm text-shelf-text-muted hover:text-shelf-text hover:border-shelf-wood-light"
          )}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">필터</span>
          {selectedTags.length > 0 && (
            <span className="bg-white/30 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              {selectedTags.length}
            </span>
          )}
        </button>

        {/* 뷰 토글 */}
        <div className="flex rounded-xl border border-shelf-warm overflow-hidden bg-white">
          <button
            onClick={() => setView("grid")}
            className={cn(
              "p-2.5 transition-colors",
              view === "grid"
                ? "bg-shelf-accent text-white"
                : "text-shelf-text-muted hover:text-shelf-text"
            )}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView("list")}
            className={cn(
              "p-2.5 transition-colors",
              view === "list"
                ? "bg-shelf-accent text-white"
                : "text-shelf-text-muted hover:text-shelf-text"
            )}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 확장 필터 패널 */}
      {showFilters && (
        <div className="bg-white rounded-xl border border-shelf-warm p-4 mb-4 space-y-4">
          {/* 인원 & 시간 */}
          <div className="flex flex-wrap gap-4">
            <div>
              <label className="block text-xs font-medium text-shelf-text-muted mb-1">
                인원 수
              </label>
              <select
                value={minPlayers}
                onChange={(e) => setMinPlayers(e.target.value)}
                className="px-3 py-2 rounded-lg border border-shelf-warm text-sm text-shelf-text bg-shelf-cream focus:outline-none focus:ring-2 focus:ring-shelf-accent"
              >
                <option value="">전체</option>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}인
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-shelf-text-muted mb-1">
                최대 플레이 시간
              </label>
              <select
                value={maxPlayTime}
                onChange={(e) => setMaxPlayTime(e.target.value)}
                className="px-3 py-2 rounded-lg border border-shelf-warm text-sm text-shelf-text bg-shelf-cream focus:outline-none focus:ring-2 focus:ring-shelf-accent"
              >
                <option value="">전체</option>
                <option value="30">30분 이하</option>
                <option value="60">60분 이하</option>
                <option value="90">90분 이하</option>
                <option value="120">2시간 이하</option>
                <option value="180">3시간 이하</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-shelf-text-muted mb-1">
                정렬
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="px-3 py-2 rounded-lg border border-shelf-warm text-sm text-shelf-text bg-shelf-cream focus:outline-none focus:ring-2 focus:ring-shelf-accent"
              >
                <option value="name">이름순</option>
                <option value="rating">BGG 평점순</option>
                <option value="weight">복잡도순</option>
                <option value="players">인원순</option>
                <option value="playtime">플레이 시간순</option>
                <option value="numPlays">플레이 횟수순</option>
              </select>
            </div>
          </div>

          {/* 상황 태그 */}
          <div>
            <label className="block text-xs font-medium text-shelf-text-muted mb-2">
              상황 태그
            </label>
            <div className="flex flex-wrap gap-2">
              {SITUATION_TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    "text-xs px-3 py-1.5 rounded-full border transition-all",
                    selectedTags.includes(tag)
                      ? "bg-shelf-accent text-white border-shelf-accent"
                      : "bg-shelf-cream text-shelf-wood border-shelf-warm hover:border-shelf-wood-light"
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-shelf-accent hover:text-shelf-accent-dark flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              필터 초기화
            </button>
          )}
        </div>
      )}

      {/* 결과 수 */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-shelf-text-muted">
          총{" "}
          <span className="font-semibold text-shelf-text">{filtered.length}</span>
          개의 게임
        </p>
      </div>

      {/* 게임 목록 */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-shelf-text-muted">
          <div className="text-5xl mb-3">🔍</div>
          <p className="text-lg font-medium">검색 결과가 없어요</p>
          <p className="text-sm mt-1">다른 검색어나 필터를 사용해보세요</p>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filtered.map((game) => (
            <GameCard key={game.id} game={game} view="grid" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((game) => (
            <GameCard key={game.id} game={game} view="list" />
          ))}
        </div>
      )}
    </div>
  );
}
