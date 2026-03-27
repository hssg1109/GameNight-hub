import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPlayers(min: number, max: number): string {
  if (min === max) return `${min}인`;
  return `${min}~${max}인`;
}

export function formatPlayTime(min: number, max: number, playing: number): string {
  if (min === max || min === 0) return `${playing || max}분`;
  return `${min}~${max}분`;
}

export function formatWeight(weight: number): string {
  if (!weight) return "-";
  return weight.toFixed(1);
}

export function formatRating(rating: number): string {
  if (!rating || rating < 1) return "-";
  return rating.toFixed(1);
}

export function getWeightLabel(weight: number): string {
  if (weight < 1.5) return "매우 쉬움";
  if (weight < 2.5) return "쉬움";
  if (weight < 3.5) return "보통";
  if (weight < 4.0) return "어려움";
  return "매우 어려움";
}

export function getWeightColor(weight: number): string {
  if (weight < 1.5) return "bg-green-100 text-green-800";
  if (weight < 2.5) return "bg-lime-100 text-lime-800";
  if (weight < 3.5) return "bg-yellow-100 text-yellow-800";
  if (weight < 4.0) return "bg-orange-100 text-orange-800";
  return "bg-red-100 text-red-800";
}
