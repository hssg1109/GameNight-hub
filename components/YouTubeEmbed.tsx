"use client";

import { getYouTubeId } from "@/lib/bgg";
import { Youtube } from "lucide-react";

interface YouTubeEmbedProps {
  url: string;
  label?: string;
}

export default function YouTubeEmbed({ url, label }: YouTubeEmbedProps) {
  const videoId = getYouTubeId(url);

  if (!videoId) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 text-red-600 hover:text-red-700 text-sm underline"
      >
        <Youtube className="w-4 h-4" />
        {label ?? "영상 보기"}
      </a>
    );
  }

  return (
    <div className="space-y-2">
      {label && (
        <p className="text-sm font-medium text-shelf-text flex items-center gap-1.5">
          <Youtube className="w-4 h-4 text-red-600" />
          {label}
        </p>
      )}
      <div className="relative aspect-video rounded-xl overflow-hidden bg-black shadow-md">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}`}
          title={label ?? "YouTube video"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
        />
      </div>
    </div>
  );
}
