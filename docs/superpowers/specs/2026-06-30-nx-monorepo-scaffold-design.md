# SWC nx 모노레포 스캐폴딩 설계

- 작성일: 2026-06-30
- 상태: 구현 완료 (build · lint · typecheck 전체 통과)

## 1. 목적

SWC(프라이빗 1:1 채팅 웹 서비스)의 **모노레포 뼈대**를 nx로 구성한다.
이번 범위는 구조·툴링·의존성 준비까지이며, 실제 채팅/LiveKit 기능 구현은 다음 단계다.

## 2. 결정 사항

| 항목 | 결정 |
| --- | --- |
| 작업 범위 | 모노레포 뼈대만 (앱 스캐폴딩 + 공유 lib + 툴링) |
| 백엔드 | NestJS (`apps/api`) |
| 프론트엔드 | Next.js App Router (`apps/web`) |
| 공유 라이브러리 | `libs/shared` — 공유 타입/DTO, 경로 별칭 `@swc/shared` |
| DB/ORM | Prisma + PostgreSQL, 로컬은 docker-compose |
| WebRTC | LiveKit — 운영 방식 **미정** → 의존성 + env 플레이스홀더까지만 |
| 패키지 매니저 | pnpm 11 (mise로 핀) |
| 런타임 | Node 24 (mise로 핀) |
| nx | v23, 통합형(integrated), Nx Cloud 미사용 |
| 스캐폴딩 방식 | 방식 A — 임시 디렉터리에 create-nx-workspace 후 저장소 루트로 이동 |

## 3. 최종 디렉터리 구조

```
swc/
├─ apps/
│  ├─ api/                  # NestJS
│  │  ├─ src/
│  │  ├─ prisma/
│  │  │  └─ schema.prisma   # PostgreSQL 데이터소스 골격
│  │  └─ .env.example       # DATABASE_URL, LIVEKIT_* 플레이스홀더
│  └─ web/                  # Next.js (App Router)
│     ├─ src/
│     └─ .env.example       # NEXT_PUBLIC_LIVEKIT_URL 등
├─ libs/
│  └─ shared/               # 공유 타입/DTO (@swc/shared)
│     └─ src/index.ts
├─ docker-compose.yml       # 로컬 PostgreSQL
├─ mise.toml                # node=24, pnpm=11
├─ nx.json
├─ tsconfig.base.json       # 경로 별칭 (@swc/shared)
├─ package.json             # pnpm workspace 루트
├─ pnpm-lock.yaml
├─ .prettierrc / eslint 설정
├─ CLAUDE.md                # (기존 유지)
└─ .git/                    # (기존 유지)
```

## 4. 컴포넌트별 설계

### 4.1 apps/api (NestJS)
- `@nx/nest:app` 제너레이터로 생성.
- Prisma 통합: `apps/api/prisma/schema.prisma`에 PostgreSQL 데이터소스 + generator 골격.
  실제 모델/마이그레이션은 다음 단계 (CLAUDE.md 규칙: 기존 마이그레이션 수정 금지, 새 migration 생성).
- LiveKit: `livekit-server-sdk` 의존성만 추가, 토큰 발급 코드는 미작성.
- `.env.example`: `DATABASE_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `LIVEKIT_URL`.

### 4.2 apps/web (Next.js)
- `@nx/next:app` 제너레이터로 생성 (App Router).
- LiveKit: `livekit-client`, `@livekit/components-react` 의존성만 추가.
- `.env.example`: `NEXT_PUBLIC_LIVEKIT_URL`, API 베이스 URL.

### 4.3 libs/shared
- `@nx/js:lib` 제너레이터로 생성.
- `tsconfig.base.json` 경로 별칭 `@swc/shared` → `libs/shared/src/index.ts`.
- 초기에는 공유 DTO/인터페이스 골격(빈 export)만.

### 4.4 인프라
- `docker-compose.yml`: PostgreSQL 1개 서비스 (로컬 개발용).
- `mise.toml`:
  ```toml
  [tools]
  node = "24"
  pnpm = "11"
  ```
- LiveKit 서버는 운영 방식 미정이므로 docker-compose에 **미포함**.

## 5. 스캐폴딩 실행 절차 (방식 A)

1. 루트에 `mise.toml` 작성 → `mise install`로 node 24 / pnpm 11 확보.
2. 스크래치패드에서 `create-nx-workspace`로 nx 23 워크스페이스 생성 (pnpm, Nx Cloud skip).
3. 제너레이터 실행: `@nx/nest:app api`, `@nx/next:app web`, `@nx/js:lib shared`.
4. `node_modules` 제외 전부를 저장소 루트로 이동 → 루트에서 `pnpm install`.
5. Prisma·docker-compose·LiveKit 의존성·`.env.example` 추가.
6. `pnpm nx run-many -t build lint` 로 동작 검증.

## 6. 범위 밖 (다음 단계)
- 인증/세션, 1:1 채팅 도메인 로직, 메시지 영속화.
- LiveKit 토큰 발급 엔드포인트 및 룸 연결 UI.
- Prisma 실제 모델 정의 및 첫 migration.
- CI 파이프라인.

## 7. 검증 기준
- `pnpm nx build api`, `pnpm nx build web`, `pnpm nx build shared` 성공.
- `pnpm nx lint` 통과.
- `mise.toml` 기준 node 24 / pnpm 11로 동작.
- 기존 `.git`, `CLAUDE.md` 보존.

## 8. 구현 노트 (설계 대비 실제)
- npm 스코프를 `@org` → `@swc`로 통일 (`@swc/api`, `@swc/web`, `@swc/shared`).
- 런타임: Node 24.18.0 / pnpm 11.9.0, Nx 23.0.1. pnpm 11의 빌드 스크립트 차단은
  `pnpm-workspace.yaml`의 `allowBuilds`로 허용.
- Prisma 7: 설계의 단순 `datasource.url` 대신 Prisma 7 방식을 적용 —
  연결 URL은 `apps/api/prisma.config.ts`, 런타임은 `@prisma/adapter-pg` + `pg` driver adapter,
  generator는 `prisma-client`(output `apps/api/src/generated/prisma`, 미커밋).
- ESLint flat config 추가(`eslint.config.mjs` + 프로젝트별 설정) — nx 23 empty 프리셋은
  기본 미포함이라 `@nx/eslint` + `@nx/eslint-plugin`으로 구성.
- 스켈레톤 단계라 각 앱 e2e 프로젝트는 생성하지 않음(`--e2eTestRunner=none`).
- nx 23이 함께 생성한 타 AI 도구 설정(`.cursor`, `.gemini`, `.codex`, `.opencode`,
  `AGENTS.md` 등)과 Nx Cloud/npm 기반 CI(`.github`)는 본 작업 범위 밖이라 제외.
- 검증 결과: `nx run-many -t build lint typecheck` 3개 프로젝트 모두 통과
  (web `/api/hello` 데모 라우트의 미사용 파라미터 경고 1건은 무해).
