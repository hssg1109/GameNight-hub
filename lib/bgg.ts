import { XMLParser } from "fast-xml-parser";
import { BGGGame } from "./types";

const BGG_API_BASE = "https://boardgamegeek.com/xmlapi2";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  isArray: (name) => ["item", "name", "link", "poll", "results", "result"].includes(name),
  textNodeName: "#text",
});

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ── Static Bearer Token (BGG Applications 페이지에서 발급받은 UUID 토큰) ──────
// BGG는 OAuth2 client_credentials 흐름이 아닌, 앱 등록 후 발급받는 정적 토큰을 사용합니다.
// boardgamegeek.com/applications → Tokens 탭 → 생성 후 BGG_API_TOKEN 환경변수에 입력
function getStaticToken(): string | null {
  return process.env.BGG_API_TOKEN ?? null;
}

function buildHeaders(token: string | null): HeadersInit {
  const headers: Record<string, string> = {
    "Accept-Encoding": "gzip",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

// ── 컬렉션 불러오기 ──────────────────────────────────────────────────────────
export async function fetchUserCollection(
  username: string,
  retries = 5
): Promise<BGGGame[]> {
  const url = `${BGG_API_BASE}/collection?username=${encodeURIComponent(
    username
  )}&subtype=boardgame&excludesubtype=boardgameexpansion&stats=1&own=1`;

  const token = getStaticToken();

  for (let i = 0; i < retries; i++) {
    const res = await fetch(url, {
      next: { revalidate: 3600 },
      headers: buildHeaders(token),
    });

    if (res.status === 202) {
      // BGG 서버 처리 대기 → 재시도
      await sleep(3000 + i * 1000);
      continue;
    }

    if (!res.ok) {
      throw new Error(`BGG API error: ${res.status}`);
    }

    const xml = await res.text();
    const data = parser.parse(xml);
    const items: unknown[] = data?.items?.item || [];

    return items.map((item) => parseCollectionItem(item as Record<string, unknown>));
  }

  throw new Error("BGG 컬렉션 요청 시간 초과. 잠시 후 다시 시도해주세요.");
}

// ── 확장판 컬렉션 불러오기 ─────────────────────────────────────────────────────
export async function fetchUserExpansions(
  username: string,
  retries = 5
): Promise<Pick<BGGGame, "id" | "name" | "yearPublished" | "thumbnail">[]> {
  const url = `${BGG_API_BASE}/collection?username=${encodeURIComponent(
    username
  )}&subtype=boardgameexpansion&own=1`;

  const token = getStaticToken();

  for (let i = 0; i < retries; i++) {
    const res = await fetch(url, {
      next: { revalidate: 3600 },
      headers: buildHeaders(token),
    });

    if (res.status === 202) {
      await sleep(3000 + i * 1000);
      continue;
    }
    if (!res.ok) throw new Error(`BGG expansions API error: ${res.status}`);

    const xml = await res.text();
    const data = parser.parse(xml);
    const items: unknown[] = data?.items?.item || [];

    return items.map((item) => {
      const it = item as Record<string, unknown>;
      return {
        id: parseInt(String(it["@_objectid"])),
        name: getName(it.name as unknown[]),
        yearPublished: parseInt(String(it.yearpublished)) || 0,
        thumbnail: it.thumbnail ? `https:${it.thumbnail}` : "",
      };
    });
  }
  throw new Error("확장판 컬렉션 요청 시간 초과");
}

// ── 게임 상세 정보 ────────────────────────────────────────────────────────────
export async function fetchGameDetail(id: number): Promise<BGGGame> {
  const url = `${BGG_API_BASE}/thing?id=${id}&stats=1`;
  const token = getStaticToken();

  const res = await fetch(url, {
    next: { revalidate: 86400 },
    headers: buildHeaders(token),
  });

  if (!res.ok) throw new Error(`BGG API error: ${res.status}`);

  const xml = await res.text();
  const data = parser.parse(xml);
  const item = data?.items?.item?.[0];

  if (!item) throw new Error("게임을 찾을 수 없습니다.");
  return parseGameDetail(item as Record<string, unknown>);
}

// ── XML 파싱 헬퍼 ─────────────────────────────────────────────────────────────
function getName(names: unknown[]): string {
  if (!Array.isArray(names)) return String(names ?? "");
  const primary =
    names.find(
      (n: unknown) =>
        (n as Record<string, unknown>)["@_type"] === "primary" ||
        (n as Record<string, unknown>)["@_sortindex"] === "1"
    ) ?? names[0];
  if (!primary) return "";
  if (typeof primary === "string") return primary;
  const p = primary as Record<string, unknown>;
  return String(p["@_value"] ?? p["#text"] ?? "");
}

function parseCollectionItem(item: Record<string, unknown>): BGGGame {
  const stats = (item.stats ?? {}) as Record<string, unknown>;
  const rating = (stats.rating ?? {}) as Record<string, unknown>;
  const average = (rating.average ?? {}) as Record<string, unknown>;
  const bayesaverage = (rating.bayesaverage ?? {}) as Record<string, unknown>;

  return {
    id: parseInt(String(item["@_objectid"])),
    name: getName(item.name as unknown[]),
    yearPublished: parseInt(String(item.yearpublished)) || 0,
    thumbnail: item.thumbnail ? `https:${item.thumbnail}` : "",
    image: item.image ? `https:${item.image}` : "",
    minPlayers: parseInt(String((stats as Record<string, unknown>)["@_minplayers"])) || 1,
    maxPlayers: parseInt(String((stats as Record<string, unknown>)["@_maxplayers"])) || 1,
    minPlayTime: parseInt(String((stats as Record<string, unknown>)["@_minplaytime"])) || 0,
    maxPlayTime: parseInt(String((stats as Record<string, unknown>)["@_maxplaytime"])) || 0,
    playingTime: parseInt(String((stats as Record<string, unknown>)["@_playingtime"])) || 0,
    bggRating: parseFloat(String(average["@_value"])) || 0,
    bayesAverage: parseFloat(String(bayesaverage["@_value"])) || 0,
    numPlays: parseInt(String(item.numplays)) || 0,
  };
}

function parseGameDetail(item: Record<string, unknown>): BGGGame {
  const links = (Array.isArray(item.link) ? item.link : item.link ? [item.link] : []) as Record<string, unknown>[];
  const categories = links
    .filter((l) => l["@_type"] === "boardgamecategory")
    .map((l) => String(l["@_value"]));
  const mechanics = links
    .filter((l) => l["@_type"] === "boardgamemechanic")
    .map((l) => String(l["@_value"]));

  const stats =
    ((item.statistics ?? {}) as Record<string, unknown>).ratings as Record<string, unknown> ?? {};

  return {
    id: parseInt(String(item["@_id"])),
    name: getName(item.name as unknown[]),
    yearPublished:
      parseInt(String((item.yearpublished as Record<string, unknown>)?.["@_value"])) || 0,
    thumbnail: item.thumbnail ? `https:${item.thumbnail}` : "",
    image: item.image ? `https:${item.image}` : "",
    minPlayers:
      parseInt(String((item.minplayers as Record<string, unknown>)?.["@_value"])) || 1,
    maxPlayers:
      parseInt(String((item.maxplayers as Record<string, unknown>)?.["@_value"])) || 1,
    minPlayTime:
      parseInt(String((item.minplaytime as Record<string, unknown>)?.["@_value"])) || 0,
    maxPlayTime:
      parseInt(String((item.maxplaytime as Record<string, unknown>)?.["@_value"])) || 0,
    playingTime:
      parseInt(String((item.playingtime as Record<string, unknown>)?.["@_value"])) || 0,
    bggRating:
      parseFloat(String((stats.average as Record<string, unknown>)?.["@_value"])) || 0,
    bayesAverage:
      parseFloat(String((stats.bayesaverage as Record<string, unknown>)?.["@_value"])) || 0,
    weight:
      parseFloat(String((stats.averageweight as Record<string, unknown>)?.["@_value"])) || 0,
    numPlays: 0,
    description: String(item.description ?? ""),
    categories,
    mechanics,
  };
}

export function getYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/
  );
  return match ? match[1] : null;
}
