"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import GameThumbnail from "@/components/GameThumbnail";
import { Settings, LogOut, BookOpen, Youtube, Tag, Search, ChevronRight, RefreshCw } from "lucide-react";
import { EnrichedGame } from "@/lib/types";

export default function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [games, setGames] = useState<EnrichedGame[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");

  // 로그인 시도
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setIsLoggedIn(true);
      loadGames();
    } else {
      setLoginError("비밀번호가 올바르지 않습니다.");
    }
  };

  // 로그아웃
  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    setIsLoggedIn(false);
    setGames([]);
  };

  // 게임 목록 로드
  const loadGames = async () => {
    setLoading(true);
    const res = await fetch("/api/bgg/collection");
    const data = await res.json();
    setGames(data.games ?? []);
    setLoading(false);
  };

  useEffect(() => {
    // 쿠키가 이미 있을 경우 자동 로그인 상태 확인
    fetch("/api/metadata")
      .then((r) => {
        if (r.status === 200) {
          setIsLoggedIn(true);
          loadGames();
        }
      })
      .catch(() => {});
  }, []);

  const filtered = games.filter((g) =>
    g.name.toLowerCase().includes(query.toLowerCase())
  );

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto pt-16">
        <div className="bg-white rounded-2xl border border-shelf-warm p-8 shadow-card">
          <div className="flex justify-center mb-6">
            <div className="w-14 h-14 bg-shelf-wood-dark rounded-2xl flex items-center justify-center">
              <Settings className="w-7 h-7 text-white" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-shelf-text text-center mb-1">관리자 로그인</h1>
          <p className="text-sm text-shelf-text-muted text-center mb-6">
            게임 설명서, 영상, 태그를 관리합니다
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-shelf-text mb-1">비밀번호</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="관리자 비밀번호 입력"
                className="w-full px-4 py-3 rounded-xl border border-shelf-warm focus:outline-none focus:ring-2 focus:ring-shelf-accent text-sm"
                required
              />
            </div>
            {loginError && (
              <p className="text-sm text-red-500">{loginError}</p>
            )}
            <button
              type="submit"
              className="w-full py-3 bg-shelf-accent hover:bg-shelf-accent-dark text-white rounded-xl font-medium transition-colors"
            >
              로그인
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-shelf-text flex items-center gap-2">
            <Settings className="w-6 h-6 text-shelf-accent" />
            관리자 대시보드
          </h1>
          <p className="text-sm text-shelf-text-muted mt-1">
            게임별 설명서, 영상, 상황 태그를 편집하세요
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadGames}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-shelf-warm text-sm text-shelf-text-muted hover:text-shelf-text hover:border-shelf-wood-light transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            새로고침
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 text-sm text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            로그아웃
          </button>
        </div>
      </div>

      {/* 검색 */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-shelf-text-muted" />
        <input
          type="text"
          placeholder="게임 검색..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-shelf-warm bg-white focus:outline-none focus:ring-2 focus:ring-shelf-accent text-sm"
        />
      </div>

      {/* 게임 목록 */}
      {loading ? (
        <div className="text-center py-16 text-shelf-text-muted">
          <div className="text-4xl mb-3 animate-bounce">⚙️</div>
          <p>게임 목록 불러오는 중...</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((game) => {
            const hasRulebook = (game.metadata?.rulebook_urls?.length ?? 0) > 0;
            const hasVideo = (game.metadata?.youtube_urls?.length ?? 0) > 0;
            const tagCount = game.metadata?.situation_tags?.length ?? 0;

            return (
              <Link
                key={game.id}
                href={`/admin/games/${game.id}`}
                className="flex items-center gap-4 bg-white rounded-xl p-4 border border-shelf-warm hover:border-shelf-wood-light hover:shadow-card transition-all group"
              >
                {/* 썸네일 */}
                <div className="w-12 h-12 relative rounded-lg overflow-hidden bg-shelf-warm flex-shrink-0">
                  <GameThumbnail src={game.thumbnail} alt={game.name} sizes="48px" />
                </div>

                {/* 이름 */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-shelf-text truncate group-hover:text-shelf-accent transition-colors">
                    {game.name}
                  </p>
                  <p className="text-xs text-shelf-text-muted">{game.yearPublished || ""}</p>
                </div>

                {/* 메타 상태 배지 */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span
                    title="설명서"
                    className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                      hasRulebook
                        ? "bg-blue-100 text-blue-600"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <BookOpen className="w-3 h-3" />
                    {hasRulebook ? game.metadata!.rulebook_urls.length : "없음"}
                  </span>
                  <span
                    title="영상"
                    className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                      hasVideo
                        ? "bg-red-100 text-red-600"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <Youtube className="w-3 h-3" />
                    {hasVideo ? game.metadata!.youtube_urls.length : "없음"}
                  </span>
                  <span
                    title="태그"
                    className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                      tagCount > 0
                        ? "bg-orange-100 text-orange-600"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <Tag className="w-3 h-3" />
                    {tagCount > 0 ? tagCount : "없음"}
                  </span>
                </div>

                <ChevronRight className="w-4 h-4 text-shelf-text-muted group-hover:text-shelf-accent transition-colors" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
