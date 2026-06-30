import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// prisma CLI는 apps/api 디렉터리에서 실행하는 것을 전제로 합니다.
// 예) pnpm --filter @swc/api exec prisma migrate dev
//
// DATABASE_URL이 없을 때도 `prisma generate`(빌드 선행 단계)가 실패하지 않도록
// 로컬 기본값으로 폴백합니다. migrate 등 실제 DB 접속은 apps/api/.env 의 값을 사용합니다.
const databaseUrl =
  process.env.DATABASE_URL ??
  'postgresql://swc:swc@localhost:5432/swc?schema=public';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: databaseUrl,
  },
});
