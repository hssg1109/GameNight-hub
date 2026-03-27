"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Dice5, Lightbulb, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "책장", icon: BookOpen },
  { href: "/recommend", label: "상황별 추천", icon: Lightbulb },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-shelf-wood-dark/95 backdrop-blur-sm border-b border-shelf-wood/40 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* 로고 */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-shelf-accent rounded-lg flex items-center justify-center shadow-md group-hover:bg-shelf-accent-dark transition-colors">
              <Dice5 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-shelf-cream font-bold text-lg leading-tight block">
                GameNight-hub
              </span>
              <span className="text-shelf-wood-light text-xs">
                어떤 게임 해볼래
              </span>
            </div>
          </Link>

          {/* 네비게이션 */}
          <nav className="flex items-center gap-1">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  pathname === href
                    ? "bg-shelf-accent text-white shadow-sm"
                    : "text-shelf-wood-light hover:text-shelf-cream hover:bg-white/10"
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            ))}

            <Link
              href="/admin"
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ml-2",
                pathname.startsWith("/admin")
                  ? "bg-shelf-accent text-white shadow-sm"
                  : "text-shelf-wood-light hover:text-shelf-cream hover:bg-white/10"
              )}
              title="관리자"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">관리</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
