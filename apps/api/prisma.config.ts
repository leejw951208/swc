import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

// prisma CLI는 apps/api 디렉터리에서 실행하는 것을 전제로 합니다.
// 예) pnpm --filter @swc/api exec prisma migrate dev
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
