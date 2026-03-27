"use client";

import { useState, useEffect, useRef } from "react";
import SearchFilter from "@/components/SearchFilter";
import { BookOpen, Dice5, Star, Users, RefreshCw, CheckCircle, AlertCircle, FlaskConical } from "lucide-react";
import { EnrichedGame } from "@/lib/types";

type Status = "idle" | "loading" | "retrying" | "success" | "error";

export default function HomePage() {
  const [games, setGames] = useState<EnrichedGame[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [retryCount, setRetryCount] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [isMock, setIsMock] = useState(false);
  const hasFetched = useRef(false);

  const loadCollection = async (manual = false) => {
    if (status === "loading" || status === "retrying") return;
    setStatus("loading");
    setErrorMsg("");
    if (manual) setGames([]);

    // BGG API는 처음 요청 시 202(대기)를 반환하므로 최대 6회 재시도
    const MAX_RETRIES = 6;
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      if (attempt > 0) {
        setStatus("retrying");
        setRetryCount(attempt);
        await sleep(3000);
      }

      try {
        const res = await fetch("/api/bgg/collection");

        if (res.status === 202) {
          // BGG가 아직 처리 중 → 재시도
          continue;
        }

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? `HTTP ${res.status}`);
        }

        const data = await res.json();
        const loaded: EnrichedGame[] = data.games ?? [];
        setGames(loaded);
        setIsMock(data.mock === true);
        setStatus("success");
        setRetryCount(0);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 4000);
        return;
      } catch (e) {
        if (attempt === MAX_RETRIES - 1) {
          setStatus("error");
          setErrorMsg(e instanceof Error ? e.message : "알 수 없는 오류");
        }
      }
    }
  };

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      loadCollection();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isLoading = status === "loading" || status === "retrying";

  const totalGames = games.length;
  const avgRating =
    games.filter((g) => g.bggRating > 0).reduce((s, g) => s + g.bggRating, 0) /
    (games.filter((g) => g.bggRating > 0).length || 1);
  const withRulebook = games.filter(
    (g) => (g.metadata?.rulebook_urls?.length ?? 0) > 0
  ).length;
  const totalPlays = games.reduce((s, g) => s + g.numPlays, 0);

  return (
    <div>
      {/* Mock 모드 안내 배너 */}
      {isMock && status === "success" && (
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-sm px-4 py-3 rounded-xl mb-6">
          <FlaskConical className="w-4 h-4 flex-shrink-0 text-amber-500" />
          <span>
            <strong>미리보기 모드</strong> — BGG API 토큰 승인 대기 중입니다.
            BGG에서 직접 수집한 david_bbu의 실제 컬렉션 26개로 UI를 확인할 수 있어요.
            승인 후 <code className="bg-amber-100 px-1 rounded">.env.local</code>에 <code className="bg-amber-100 px-1 rounded">BGG_API_TOKEN</code>을 입력하면 실시간 연동됩니다.
          </span>
        </div>
      )}

      {/* 성공 토스트 */}
      {showToast && (
        <div className="fixed top-20 right-4 z-50 flex items-center gap-2 bg-green-500 text-white text-sm px-4 py-3 rounded-xl shadow-lg animate-fade-in">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>
            BGG 컬렉션 로드 완료 &mdash;{" "}
            <strong>{totalGames}개</strong> 게임을 가져왔습니다!
          </span>
        </div>
      )}

      {/* 헤더 */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-shelf-accent rounded-xl flex items-center justify-center">
              <Dice5 className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-shelf-text">GameNight-hub</h1>
          </div>
          <p className="text-shelf-text-muted text-sm">
            어떤 게임 해볼래 — 게임을 클릭하면 설명서와 영상을 확인할 수 있어요.
          </p>
        </div>

        {/* 새로고침 버튼 */}
        <button
          onClick={() => loadCollection(true)}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-shelf-warm bg-white text-sm text-shelf-text-muted hover:text-shelf-text hover:border-shelf-wood-light disabled:opacity-50 transition-colors flex-shrink-0"
          title="컬렉션 새로고침"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">{isLoading ? "로딩 중..." : "새로고침"}</span>
        </button>
      </div>

      {/* ─── 로딩 상태 ─── */}
      {isLoading && (
        <div className="mb-8">
          {/* 프로그레스 바 */}
          <div className="w-full bg-shelf-warm rounded-full h-2 overflow-hidden mb-3">
            <div
              className="h-2 bg-shelf-accent rounded-full transition-all"
              style={{
                width: status === "loading" && retryCount === 0 ? "30%" : `${Math.min(30 + retryCount * 12, 90)}%`,
                animation: "progress-pulse 1.5s ease-in-out infinite",
              }}
            />
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-shelf-text-muted flex items-center gap-2">
              <span className="inline-block w-2 h-2 bg-shelf-accent rounded-full animate-pulse" />
              {status === "loading" && retryCount === 0
                ? "BGG 컬렉션을 요청하는 중..."
                : `BGG 처리 대기 중... (재시도 ${retryCount}/5)`}
            </span>
            <span className="text-xs text-shelf-text-muted">
              첫 요청은 최대 20초 걸릴 수 있어요
            </span>
          </div>

          {/* 스켈레톤 카드 */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 mt-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-shelf-warm overflow-hidden animate-pulse">
                <div className="aspect-square bg-shelf-warm" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-shelf-warm rounded w-4/5" />
                  <div className="h-2 bg-shelf-warm rounded w-2/5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── 오류 상태 ─── */}
      {status === "error" && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="w-7 h-7 text-red-500" />
          </div>
          <h2 className="text-lg font-semibold text-shelf-text mb-1">
            컬렉션을 불러오지 못했어요
          </h2>
          <p className="text-sm text-shelf-text-muted mb-1">{errorMsg}</p>
          <p className="text-xs text-shelf-text-muted mb-5">
            BGG 서버가 일시적으로 응답하지 않을 수 있어요.
          </p>
          <button
            onClick={() => loadCollection(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-shelf-accent hover:bg-shelf-accent-dark text-white rounded-xl text-sm font-medium transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            다시 시도
          </button>
        </div>
      )}

      {/* ─── 성공 상태 ─── */}
      {status === "success" && totalGames > 0 && (
        <>
          {/* 통계 카드 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {[
              {
                icon: <Dice5 className="w-5 h-5" />,
                label: "보유 게임",
                value: `${totalGames}개`,
                color: "text-shelf-accent",
                bg: "bg-orange-50",
              },
              {
                icon: <Star className="w-5 h-5" />,
                label: "평균 BGG 평점",
                value: avgRating.toFixed(1),
                color: "text-yellow-600",
                bg: "bg-yellow-50",
              },
              {
                icon: <BookOpen className="w-5 h-5" />,
                label: "설명서 보유",
                value: `${withRulebook}개`,
                color: "text-blue-600",
                bg: "bg-blue-50",
              },
              {
                icon: <Users className="w-5 h-5" />,
                label: "총 플레이 횟수",
                value: `${totalPlays}회`,
                color: "text-shelf-green",
                bg: "bg-green-50",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className={`${stat.bg} rounded-xl p-4 flex items-center gap-3`}
              >
                <div className={stat.color}>{stat.icon}</div>
                <div>
                  <p className="text-xs text-shelf-text-muted">{stat.label}</p>
                  <p className={`text-lg font-bold ${stat.color}`}>{stat.value}</p>
                </div>
              </div>
            ))}
          </div>

          <SearchFilter games={games} />
        </>
      )}

      <style jsx global>{`
        @keyframes progress-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
