"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import GameThumbnail from "@/components/GameThumbnail";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  BookOpen,
  Youtube,
  Tag,
  MessageSquare,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { BGGGame, GameMetadata, SITUATION_TAGS, RulebookEntry, YouTubeEntry } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function AdminGameEditPage() {
  const params = useParams();
  const router = useRouter();
  const id = parseInt(params.id as string);

  const [game, setGame] = useState<BGGGame | null>(null);
  const [metadata, setMetadata] = useState<GameMetadata>({
    bgg_id: id,
    rulebook_urls: [],
    youtube_urls: [],
    situation_tags: [],
    notes: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const showToast = (type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = useCallback(async () => {
    const res = await fetch(`/api/bgg/game/${id}`);
    if (res.status === 401) {
      router.push("/admin");
      return;
    }
    if (!res.ok) return;
    const data = await res.json();
    setGame(data.game);
    if (data.metadata) {
      setMetadata({
        bgg_id: id,
        rulebook_urls: data.metadata.rulebook_urls ?? [],
        youtube_urls: data.metadata.youtube_urls ?? [],
        situation_tags: data.metadata.situation_tags ?? [],
        notes: data.metadata.notes ?? "",
      });
    }
    setLoading(false);
  }, [id, router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch(`/api/metadata/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rulebook_urls: metadata.rulebook_urls,
        youtube_urls: metadata.youtube_urls,
        situation_tags: metadata.situation_tags,
        notes: metadata.notes,
      }),
    });

    if (res.ok) {
      showToast("success", "저장되었습니다!");
    } else if (res.status === 401) {
      router.push("/admin");
    } else {
      showToast("error", "저장에 실패했습니다.");
    }
    setSaving(false);
  };

  // 설명서 관리
  const addRulebook = () => {
    setMetadata((p) => ({
      ...p,
      rulebook_urls: [...p.rulebook_urls, { label: "", url: "" }],
    }));
  };
  const updateRulebook = (i: number, field: keyof RulebookEntry, value: string) => {
    setMetadata((p) => {
      const arr = [...p.rulebook_urls];
      arr[i] = { ...arr[i], [field]: value };
      return { ...p, rulebook_urls: arr };
    });
  };
  const removeRulebook = (i: number) => {
    setMetadata((p) => ({ ...p, rulebook_urls: p.rulebook_urls.filter((_, j) => j !== i) }));
  };

  // 유튜브 관리
  const addYouTube = () => {
    setMetadata((p) => ({
      ...p,
      youtube_urls: [...p.youtube_urls, { label: "", url: "" }],
    }));
  };
  const updateYouTube = (i: number, field: keyof YouTubeEntry, value: string) => {
    setMetadata((p) => {
      const arr = [...p.youtube_urls];
      arr[i] = { ...arr[i], [field]: value };
      return { ...p, youtube_urls: arr };
    });
  };
  const removeYouTube = (i: number) => {
    setMetadata((p) => ({ ...p, youtube_urls: p.youtube_urls.filter((_, j) => j !== i) }));
  };

  // 태그 토글
  const toggleTag = (tag: string) => {
    setMetadata((p) => ({
      ...p,
      situation_tags: p.situation_tags.includes(tag)
        ? p.situation_tags.filter((t) => t !== tag)
        : [...p.situation_tags, tag],
    }));
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-shelf-text-muted">
        <div className="text-4xl mb-3 animate-spin">⚙️</div>
        <p>불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* 토스트 */}
      {toast && (
        <div
          className={cn(
            "fixed top-20 right-4 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-white text-sm z-50 transition-all",
            toast.type === "success" ? "bg-green-500" : "bg-red-500"
          )}
        >
          {toast.type === "success" ? (
            <CheckCircle className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          {toast.msg}
        </div>
      )}

      {/* 뒤로가기 */}
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-sm text-shelf-text-muted hover:text-shelf-accent mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        관리자 목록으로
      </Link>

      {/* 게임 헤더 */}
      {game && (
        <div className="flex items-center gap-4 bg-white rounded-2xl border border-shelf-warm p-4 mb-6">
          <div className="w-16 h-16 relative rounded-xl overflow-hidden bg-shelf-warm flex-shrink-0">
            <GameThumbnail src={game.thumbnail} alt={game.name} sizes="64px" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-shelf-text">{game.name}</h1>
            <p className="text-sm text-shelf-text-muted">{game.yearPublished || ""} • BGG ID: {id}</p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* 설명서 */}
        <div className="bg-white rounded-2xl border border-shelf-warm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-shelf-text flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-500" />
              설명서 링크
            </h2>
            <button
              onClick={addRulebook}
              className="flex items-center gap-1 text-sm text-shelf-accent hover:text-shelf-accent-dark transition-colors"
            >
              <Plus className="w-4 h-4" />
              추가
            </button>
          </div>

          {metadata.rulebook_urls.length === 0 ? (
            <p className="text-sm text-shelf-text-muted text-center py-4">
              설명서 링크가 없습니다. 추가 버튼을 눌러 추가하세요.
            </p>
          ) : (
            <div className="space-y-3">
              {metadata.rulebook_urls.map((entry, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="레이블 (예: 한국어 룰북)"
                    value={entry.label}
                    onChange={(e) => updateRulebook(i, "label", e.target.value)}
                    className="w-36 px-3 py-2 rounded-lg border border-shelf-warm text-sm focus:outline-none focus:ring-2 focus:ring-shelf-accent flex-shrink-0"
                  />
                  <input
                    type="url"
                    placeholder="https://..."
                    value={entry.url}
                    onChange={(e) => updateRulebook(i, "url", e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-shelf-warm text-sm focus:outline-none focus:ring-2 focus:ring-shelf-accent"
                  />
                  <button
                    onClick={() => removeRulebook(i)}
                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 유튜브 영상 */}
        <div className="bg-white rounded-2xl border border-shelf-warm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-shelf-text flex items-center gap-2">
              <Youtube className="w-5 h-5 text-red-500" />
              유튜브 영상
            </h2>
            <button
              onClick={addYouTube}
              className="flex items-center gap-1 text-sm text-shelf-accent hover:text-shelf-accent-dark transition-colors"
            >
              <Plus className="w-4 h-4" />
              추가
            </button>
          </div>

          {metadata.youtube_urls.length === 0 ? (
            <p className="text-sm text-shelf-text-muted text-center py-4">
              유튜브 링크가 없습니다. 추가 버튼을 눌러 추가하세요.
            </p>
          ) : (
            <div className="space-y-3">
              {metadata.youtube_urls.map((entry, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="레이블 (예: 플레이 영상)"
                    value={entry.label}
                    onChange={(e) => updateYouTube(i, "label", e.target.value)}
                    className="w-36 px-3 py-2 rounded-lg border border-shelf-warm text-sm focus:outline-none focus:ring-2 focus:ring-shelf-accent flex-shrink-0"
                  />
                  <input
                    type="text"
                    placeholder="YouTube URL 또는 영상 주소"
                    value={entry.url}
                    onChange={(e) => updateYouTube(i, "url", e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-shelf-warm text-sm focus:outline-none focus:ring-2 focus:ring-shelf-accent"
                  />
                  <button
                    onClick={() => removeYouTube(i)}
                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 상황 태그 */}
        <div className="bg-white rounded-2xl border border-shelf-warm p-5">
          <h2 className="text-lg font-semibold text-shelf-text flex items-center gap-2 mb-4">
            <Tag className="w-5 h-5 text-orange-500" />
            상황 태그
          </h2>
          <div className="flex flex-wrap gap-2">
            {SITUATION_TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={cn(
                  "text-sm px-3 py-1.5 rounded-full border transition-all",
                  metadata.situation_tags.includes(tag)
                    ? "bg-shelf-accent text-white border-shelf-accent"
                    : "bg-shelf-cream text-shelf-wood border-shelf-warm hover:border-shelf-wood-light"
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* 메모 */}
        <div className="bg-white rounded-2xl border border-shelf-warm p-5">
          <h2 className="text-lg font-semibold text-shelf-text flex items-center gap-2 mb-4">
            <MessageSquare className="w-5 h-5 text-purple-500" />
            메모
          </h2>
          <textarea
            value={metadata.notes}
            onChange={(e) => setMetadata((p) => ({ ...p, notes: e.target.value }))}
            placeholder="게임에 대한 개인 메모를 작성하세요..."
            rows={4}
            className="w-full px-4 py-3 rounded-xl border border-shelf-warm text-sm focus:outline-none focus:ring-2 focus:ring-shelf-accent resize-none"
          />
        </div>

        {/* 저장 버튼 */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-4 bg-shelf-accent hover:bg-shelf-accent-dark disabled:opacity-50 text-white rounded-2xl font-semibold text-base flex items-center justify-center gap-2 transition-colors shadow-md"
        >
          <Save className="w-5 h-5" />
          {saving ? "저장 중..." : "변경사항 저장"}
        </button>
      </div>
    </div>
  );
}
