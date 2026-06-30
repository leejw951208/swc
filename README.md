# SWC

프라이빗한 1:1 채팅 웹 서비스. Nx 모노레포로 구성합니다.

## 스택

- **모노레포**: Nx 23 (pnpm)
- **백엔드**: NestJS (`apps/api`)
- **프론트엔드**: Next.js App Router (`apps/web`)
- **공유 코드**: 타입/DTO 라이브러리 (`libs/shared`, import 별칭 `@swc/shared`)
- **DB/ORM**: Prisma 7 + PostgreSQL (driver adapter `@prisma/adapter-pg`)
- **WebRTC**: LiveKit (SDK 연동 준비 — `livekit-server-sdk`, `livekit-client`, `@livekit/components-react`)
- **런타임/패키지 매니저**: Node 24 / pnpm 11 (`mise.toml`로 핀)

## 사전 준비

```bash
mise install          # node 24, pnpm 11 설치
pnpm install          # 의존성 설치
```

## 로컬 개발

```bash
# 1) PostgreSQL 기동
docker-compose up -d

# 2) 환경 변수 준비 (예시 파일 복사 후 값 채우기)
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

# 3) Prisma 클라이언트 생성 (apps/api/.env 의 DATABASE_URL 필요)
pnpm --filter @swc/api prisma:generate

# 4) 개발 서버
pnpm nx serve @swc/api      # NestJS
pnpm nx serve @swc/web      # Next.js
```

## 자주 쓰는 명령

```bash
pnpm nx run-many -t build       # 전체 빌드
pnpm nx run-many -t lint        # 전체 린트
pnpm nx run-many -t typecheck   # 전체 타입체크
pnpm nx graph                   # 프로젝트 의존성 그래프

# Prisma (apps/api)
pnpm --filter @swc/api prisma:migrate   # 마이그레이션 생성/적용
pnpm --filter @swc/api prisma:studio    # Prisma Studio
```

## 디렉터리

```
apps/api      NestJS 백엔드 (Prisma schema: apps/api/prisma/schema.prisma)
apps/web      Next.js 프론트엔드
libs/shared   프론트/백엔드 공유 타입·DTO (@swc/shared)
```

## 메모

- LiveKit 운영 방식(Cloud vs self-host)은 미정 — 현재는 SDK 의존성과 `.env` 플레이스홀더만 준비.
- Prisma 7은 연결 URL을 `apps/api/prisma.config.ts`(`DATABASE_URL`)에서 읽고, 런타임에는 driver adapter를 사용합니다.
- 생성된 Prisma 클라이언트(`apps/api/src/generated`)는 커밋하지 않습니다(스키마에서 재생성).
