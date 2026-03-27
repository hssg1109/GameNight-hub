# 나의 보드게임 책장 🎲

BGG(BoardGameGeek) 컬렉션을 기반으로 한 개인 보드게임 책장 웹 서비스입니다.

## 주요 기능

- **BGG 컬렉션 자동 동기화** — BGG 유저명만 설정하면 소장 게임 목록 자동 반영
- **게임 검색 & 필터** — 이름, 인원 수, 플레이 시간, 복잡도, 상황 태그로 필터링
- **설명서 링크** — 각 게임별 PDF 룰북 링크 저장 및 표시
- **유튜브 영상 연동** — 플레이 영상/리뷰 임베드
- **상황별 게임 추천** — 인원·시간·상황 태그 기반 추천
- **관리자 페이지** — 설명서, 영상, 태그, 메모 편집 (비밀번호 보호)

## 기술 스택

- **프레임워크**: Next.js 14 (App Router)
- **언어**: TypeScript
- **스타일**: Tailwind CSS
- **데이터베이스**: Supabase (PostgreSQL)
- **외부 API**: BGG XML API2
- **배포**: Vercel

---

## 설치 및 실행

### 1. 저장소 클론

```bash
git clone <your-repo-url>
cd boardgame-shelf
npm install
```

### 2. Supabase 설정

1. [supabase.com](https://supabase.com)에서 새 프로젝트 생성 (무료)
2. **SQL Editor**에서 아래 쿼리 실행:

```sql
CREATE TABLE game_metadata (
  bgg_id INTEGER PRIMARY KEY,
  rulebook_urls JSONB DEFAULT '[]',
  youtube_urls JSONB DEFAULT '[]',
  situation_tags TEXT[] DEFAULT '{}',
  notes TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS 비활성화 (관리자만 사용하는 경우)
ALTER TABLE game_metadata DISABLE ROW LEVEL SECURITY;
```

3. **Settings → API**에서 아래 값 복사:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY`

### 3. 환경 변수 설정

`.env.example`을 복사해서 `.env.local` 생성:

```bash
cp .env.example .env.local
```

`.env.local` 내용 채우기:

```env
BGG_USERNAME=david_bbu

NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

ADMIN_PASSWORD=원하는비밀번호
```

### 4. 로컬 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 접속

---

## Vercel 배포

1. [vercel.com](https://vercel.com)에서 GitHub 저장소 연결
2. **Settings → Environment Variables**에서 위 환경 변수 4개 모두 입력
3. `NEXT_PUBLIC_APP_URL`도 추가: `https://your-project.vercel.app`
4. **Deploy** 클릭

---

## 사용법

### 일반 방문자
- **책장 (`/`)**: 전체 게임 목록, 검색/필터 사용
- **게임 상세 (`/games/[id]`)**: 설명서, 영상, 게임 정보 확인
- **추천 (`/recommend`)**: 상황별 게임 추천 받기

### 관리자
1. `/admin` 접속 후 비밀번호 입력 (`.env`의 `ADMIN_PASSWORD`)
2. 게임 목록에서 편집할 게임 클릭
3. 설명서 URL, 유튜브 링크, 상황 태그, 메모 입력 후 저장

---

## 폴더 구조

```
boardgame-shelf/
├── app/
│   ├── page.tsx              # 메인 책장 페이지
│   ├── games/[id]/           # 게임 상세 페이지
│   ├── recommend/            # 상황별 추천 페이지
│   ├── admin/                # 관리자 페이지
│   └── api/
│       ├── bgg/              # BGG API 프록시
│       ├── metadata/         # Supabase CRUD API
│       └── admin/login/      # 인증 API
├── components/               # 재사용 컴포넌트
├── lib/
│   ├── types.ts              # TypeScript 타입
│   ├── bgg.ts                # BGG API 파싱
│   ├── supabase.ts           # Supabase 클라이언트
│   └── utils.ts              # 유틸리티 함수
└── .env.example              # 환경 변수 예시
```

---

## BGG API 참고

- 컬렉션: `https://boardgamegeek.com/xmlapi2/collection?username=<username>&own=1`
- 게임 상세: `https://boardgamegeek.com/xmlapi2/thing?id=<id>&stats=1`
- BGG API는 첫 요청 시 202 응답 후 재시도 필요 (자동 처리됨)

---

Made with ❤️ for board game lovers
