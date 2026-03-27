export interface BGGGame {
  id: number;
  name: string;
  yearPublished: number;
  thumbnail: string;
  image: string;
  minPlayers: number;
  maxPlayers: number;
  minPlayTime: number;
  maxPlayTime: number;
  playingTime: number;
  bggRating: number;
  bayesAverage: number;
  numPlays: number;
  description?: string;
  categories?: string[];
  mechanics?: string[];
  weight?: number;
}

export interface RulebookEntry {
  label: string;
  url: string;
}

export interface YouTubeEntry {
  label: string;
  url: string;
}

export interface GameMetadata {
  bgg_id: number;
  rulebook_urls: RulebookEntry[];
  youtube_urls: YouTubeEntry[];
  situation_tags: string[];
  notes: string;
  updated_at?: string;
}

export interface OwnedExpansion {
  id: number;
  name: string;
  thumbnail?: string;
  yearPublished?: number;
}

export interface EnrichedGame extends BGGGame {
  metadata?: GameMetadata;
  ownedExpansions?: OwnedExpansion[];
}

export const SITUATION_TAGS = [
  "가족게임",
  "파티게임",
  "2인 추천",
  "전략게임",
  "초보자 추천",
  "빠른게임 (30분↓)",
  "무거운게임",
  "협력게임",
  "경쟁게임",
  "카드게임",
  "추리/정체숨기기",
  "경매/협상",
] as const;

export type SituationTag = (typeof SITUATION_TAGS)[number];
