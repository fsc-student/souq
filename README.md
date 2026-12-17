# سوق (Souq)

سوق موقع إعلانات مبوّبة: الناس بتنشر إعلانات مع صور، وغيرهم بيدوّروا، وبيحفظوا بالمفضّلة، وبيراسلوا البائع.
مشروع تعليمي، وكل الأشخاص والبيانات فيه تجريبية.

Souq is a classifieds marketplace built step by step in the course. Every person and listing in it is fictional.

## التشغيل محلياً

المتطلبات: Node.js 22.12 أو أحدث، و Docker.

```bash
cp .env.example .env && npm install
docker compose up -d
npx prisma migrate dev && npm run seed && npm run dev
```

وبعدين افتحوا http://localhost:3000

## الأوامر

| الأمر               | شو بيعمل                      |
| ------------------- | ----------------------------- |
| `npm run dev`       | تشغيل الموقع للتطوير          |
| `npm run lint`      | فحص الكود بـESLint            |
| `npm run typecheck` | فحص الأنواع بـTypeScript      |
| `npm test`          | الـtests بـVitest             |
| `npm run build`     | نسخة الإنتاج                  |
| `npm run seed`      | بيانات تجريبية (بتنعاد بأمان) |

## التقنيات

Next.js (App Router)، TypeScript، Tailwind CSS، PostgreSQL مع Prisma، Redis، Docker Compose، Vitest، GitHub Actions.

## الخدمات المحلية (Docker Compose)

| الخدمة     | شو هي                              | العنوان                |
| ---------- | ---------------------------------- | ---------------------- |
| `db`       | PostgreSQL 18                      | `localhost:5432`       |
| `db-test`  | PostgreSQL منفصلة للـtests         | `localhost:5433`       |
| `redis`    | Redis 8                            | `localhost:6379`       |
| `s3`       | مخزن ملفات متوافق مع S3 (تجريبي)   | http://localhost:9090  |
| `oidc`     | مزوّد دخول تجريبي بيشتغل متل Google | http://localhost:4300  |
| `realtime` | خدمة المحادثة (Socket.IO)          | http://localhost:4000  |
| `stripe`   | stripe-mock، خادم Stripe التجريبي  | http://localhost:12111 |
| `mail`     | Mailpit، كل الإيميلات بتوصل هون    | http://localhost:8025  |
| `worker`   | الشغلات بالخلفية (BullMQ)          | -                      |

حسابات تجريبية (كلها خيالية)، كلمة السر لكلهم `demo-pass-2026`:
`leila@example.com` (ليلى، بائعة)، `omar@example.com` (عمر، مشتري)، `sara@example.com` (سارة، أدمن).

## الـtests

```bash
npm test                      # unit (Vitest)
docker compose up -d db-test
npm run test:integration      # مع database منفصلة
npm run test:e2e              # Playwright (الموقع والخدمات شغّالين، و seed)
```

## الإنتاج

- `Dockerfile` و `realtime/Dockerfile` و `worker/Dockerfile`: images على مراحل، بمستخدم مش root.
- `compose.prod.yaml` و `.env.production.example` (على السيرفر بس، أسرار حقيقية ما بتنحط بالـrepo).
- `deploy/nginx/souq.conf`: Nginx مع HTTPS و WebSockets لـ`/socket.io/`.
- `.github/workflows/cd.yml`: بعد ما ينجح الـCI على `main`، بيبني الـimages وبيرفعها على GHCR.
- `deploy/deploy.sh`: بيسحب الـimages، بيشغّل الـmigrations، وبيستنّى `/api/health`.
- `deploy/backup.sh` و `deploy/restore-test.sh` و `deploy/souq.cron`: نسخ احتياطي كل ليلة، وتجربة الإرجاع.
