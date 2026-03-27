"use client";

import { useState } from "react";
import Image from "next/image";

interface GameThumbnailProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
}

export default function GameThumbnail({ src, alt, className, sizes }: GameThumbnailProps) {
  const [error, setError] = useState(false);

  if (!src || error) {
    return (
      <div className="w-full h-full flex items-center justify-center text-3xl select-none bg-shelf-warm">
        🎲
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      onError={() => setError(true)}
      className={className ?? "object-cover"}
      sizes={sizes ?? "100px"}
    />
  );
}
