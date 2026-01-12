```markdown
# Item Analysis System — Website (Ready to upload)

This repository contains a Next.js website that performs automated item analysis (difficulty, discrimination, reliability), stores items in an item bank, provides dashboards and a printable report (PDF), and supports SSO (NextAuth). A "dev auth" mode is available for testing the site without configuring OAuth.

Quick overview
- Upload student responses CSV + answer key CSV → run analysis → results stored as an Exam and items in the item bank
- Dashboard with charts and item table
- Printable, print-ready report page and server-side PDF endpoint
- NextAuth (GitHub provider) for SSO — optional
- Dev mode: set `NEXT_PUBLIC_DEV_AUTH=true` (for testing without SSO)

Files included: Next.js app, Prisma schema, sample CSVs, tests.

If you need help creating the GitHub repo or deploying to Vercel I provide step-by-step instructions below.

Basic file structure
- prisma/
  - schema.prisma
- src/
  - lib/analysis.ts
  - pages/
    - _app.tsx
    - index.tsx
    - upload.tsx
    - dashboard.tsx
    - report/[id].tsx
    - api/
      - analyze.ts
      - exam/[id].ts
      - reports/pdf.ts
      - auth/[...nextauth].ts
  - components/Layout.tsx
  - styles/globals.css
- samples/
  - student_responses.csv
  - answer_key.csv
- package.json
- tailwind.config.js
- postcss.config.js
- next.config.js
- tsconfig.json
- .gitignore
- README.md (this file)

Quick "what to do" summary (high-level)
1. Create a new empty GitHub repository (name it e.g., `item-analysis-website`).
2. Upload all files and folders from this listing to the repo (via GitHub web UI upload or GitHub Desktop).
3. Connect the repository to Vercel (import project), add environment variables (see below), and deploy.
4. Visit the website URL provided by Vercel and test the Upload → Analyze → Dashboard flow.

Environment variables (for Vercel / production)
- DATABASE_URL = (Postgres connection string) e.g. `postgresql://user:pass@host:5432/dbname?schema=public`
- NEXTAUTH_URL = `https://your-production-domain.com`
- NEXTAUTH_SECRET = (secure random string)
- GITHUB_ID / GITHUB_SECRET (if using GitHub SSO)
- APP_URL = `https://your-production-domain.com`
- NEXT_PUBLIC_DEV_AUTH = "true" (optional for testing without SSO)
- (If you keep SQLite for simple demos, `DATABASE_URL="file:./dev.db"` is fine for local/dev only)

Detailed upload & deploy instructions are at the end of this README.

```