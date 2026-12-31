# Chix.dev

Personal portfolio for Chix, built with TanStack Start, React, TypeScript and Vite.

## Development

- `npm ci` installs the locked dependencies.
- `npm run dev` starts the website.
- `npm run build` builds the Vercel deployment.
- `npm run typecheck` checks TypeScript.

Project content lives in `src/lib/content.ts` (also feeds search, skills, case studies and the sitemap). Project images live in `public/work/`. The 2026 Wrap remains a separate historical page.

The portfolio has no active user-account or database features. Database migrations are not part of the website build. Unused UI, chart, form and state packages have been removed. Existing auth scaffolding and optional migration tools are retained for future use; `npm run db:migrate` is explicit rather than automatic.
