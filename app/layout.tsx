import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

const notoSansKR = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "GameNight-hub — 어떤 게임 해볼래",
  description: "GameNight-hub | 내 보드게임 컬렉션을 한눈에 — 설명서, 플레이 영상, 상황별 추천까지",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className={`min-h-screen bg-shelf-cream ${notoSansKR.className}`}>
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="mt-16 border-t border-shelf-warm py-8 text-center text-sm text-shelf-text-muted">
          <p>GameNight-hub &mdash; 어떤 게임 해볼래 &mdash; BGG 유저 <strong>david_bbu</strong>의 컬렉션</p>
        </footer>
      </body>
    </html>
  );
}
