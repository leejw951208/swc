# User 모델 + Prisma 연결 설계

- 작성일: 2026-06-30
- 상태: 구현 완료 (migration 적용 + /api/health DB 왕복 확인, build·lint·typecheck 통과)
- 선행: [nx 모노레포 스캐폴딩](2026-06-30-nx-monorepo-scaffold-design.md)

## 1. 목적
NestJS(`apps/api`)에 Prisma 7을 연결하고, privacy-first 1:1 화상 채팅의 토대가 될
**최소 `User` 모델**과 첫 migration을 만든다.

## 2. 원칙
- **개인정보 최소 보존(privacy-first)**: 신원을 묶어 남기는 데이터는 지양. User는 PII 없이 최소 식별자만.
- **YAGNI**: 연결 방식(등록 상대/초대 링크/ad-hoc)이 미정이므로 관계·세션 모델은 만들지 않는다.
- ID는 **UUID v7**(시간 정렬 PK, Prisma `@default(uuid(7))`, v5.18+ 지원).

## 3. 컴포넌트

### 3.1 Prisma 연결 (NestJS 통합)
- `apps/api/src/prisma/prisma.service.ts`
  - `PrismaClient`(생성물 `../generated/prisma/client`)를 확장.
  - 생성자에서 `@prisma/adapter-pg`의 `PrismaPg`에 `DATABASE_URL` 주입(driver adapter).
  - `OnModuleInit` → `$connect()`, `OnModuleDestroy` → `$disconnect()`.
- `apps/api/src/prisma/prisma.module.ts`
  - `@Global()` 모듈. `PrismaService` provide/export.
- `@nestjs/config`
  - `AppModule`에서 `ConfigModule.forRoot({ isGlobal: true })`로 `apps/api/.env` 로드.
  - 향후 LiveKit·auth 환경변수의 표준 자리.
- `apps/api/src/main.ts`
  - `app.enableShutdownHooks()` 추가(graceful disconnect).

### 3.2 생성물(Prisma client) 의존성
- `PrismaService`가 생성된 클라이언트를 import → **build/serve 전에 `prisma generate` 필요**.
- nx `@swc/api`의 `build`·`serve` 타깃이 `prisma generate`를 선행하도록 의존 구성.
- 생성물(`apps/api/src/generated`)은 계속 **미커밋**(`.gitignore`).

### 3.3 User 스키마
```prisma
model User {
  id          String   @id @default(uuid(7))
  displayName String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```
- email·비밀번호 등 PII 없음(인증은 다음 단계). 식별은 `id`.

### 3.4 첫 migration
- `pnpm --filter @swc/api prisma:migrate -- --name init`
- 결과: `apps/api/prisma/migrations/<ts>_init/` 생성·적용.

## 4. 검증
- `docker-compose up -d` → `apps/api/.env`(DATABASE_URL) 준비 → `prisma:generate` → `prisma:migrate`.
- 임시 헬스 엔드포인트 `GET /api/health`에서 `prisma.user.count()` 호출해 DB 왕복 확인.
- `nx run-many -t build lint typecheck` 통과.

## 5. 범위 밖 (다음 단계)
- 인증/세션, 연결 방식 결정, Conversation·CallSession 등 관계·세션 모델, LiveKit 연동.

## 6. 검증 기준
- 앱 부팅 시 Prisma가 Postgres에 연결.
- `User` 테이블이 migration으로 생성됨.
- `GET /api/health`가 user count를 반환(연결 확인 후 정리 가능).
- build·lint·typecheck 통과, 생성물 미커밋.
