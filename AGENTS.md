Keep the managed Next.js block verbatim; `next dev` replaces only the text between its markers, so keep repo notes outside them (generator: `node_modules/next/dist/server/lib/generate-agent-files.js`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Verification

- `npm run lint` (`eslint`) and `npm run build`; no CI workflows, pre-commit hooks, or task runner.
- No `typecheck` script: run `npx next typegen` then `npx tsc --noEmit`. `next-env.d.ts` and `.next` route types are generated/gitignored, so typechecking a fresh checkout without typegen fails.
- `npm test` is `vitest run` but currently fails at startup: `vitest@5.1.2` requires `vite`, which is absent from `package.json`/lockfile. No test files exist yet; single-file form once fixed: `npx vitest run <path>`.

## App structure

- App Router lives in `src/app`; `@/*` maps to `src/*`. `LayoutProps<"/">` in `src/app/layout.tsx` is a generated global helper, not an import.
- `next.config.ts` enables `cacheComponents` and `partialPrefetching`; use `use cache`/`cacheLife`/`<Suspense>` and avoid removed `dynamic`, `revalidate`, `fetchCache`, and `runtime` segment exports.
- Tailwind 4 has no config file: `src/app/globals.css` is the CSS entry and `next.config.ts` loads `@tailwindcss/turbopack`.
- UI is shadcn v4 `base-nova` on `@base-ui/react` (not Radix), with lucide icons and aliases in `components.json`; add primitives with `npx shadcn add <name>` instead of inventing wrappers.

## Product and data

- `docs/PRD.md` is a draft: `ASSUMPTION`/`TODO` items are unresolved founder decisions, not requirements. Confirm commission model, currency, pricing basis, and staff/admin ownership before encoding them.
- Supabase is schema-only (`supabase/schema.sql`); no migration runner or data-access layer exists. The app expects gitignored `.env*` keys `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`; never commit values.
- The current schema's `anon full access` policies grant anon full CRUD on listings, vendors, offers, and submissions, exposing private commercial fields and customer data. The PRD requires published-only public data and staff-only admin/private records; do not build on these policies unchanged.




## MVP Guardrails

- **No Auth:** Do not implement login, signup, or Supabase Auth. Treat the app as a single-user demo.
- **Database:** Always read `supabase/schema.sql` before writing any Supabase queries or TypeScript types. Never guess table or column names. If a feature needs a new column or table, update `supabase/schema.sql` first and tell the user to run the SQL in Supabase.
- **Stack:** Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, `@supabase/supabase-js`.
- **Testing:** Use Vitest (`npm test`). Do NOT install Playwright or Cypress. Write unit tests for pure business logic
- **Scope:** Keep solutions simple, clean, and demo-ready. Avoid over-engineering.

## UI Guidelines

- **Components:** Use shadcn/ui first (`npx shadcn@latest add <component>`). Don't hand-build buttons, inputs, dialogs, etc. Use `lucide-react` for icons.
- **Styling:** Tailwind utility classes only. No custom CSS or inline styles. Use theme tokens (`bg-background`, `text-muted-foreground`), not hardcoded colors, and `cn()` for conditional classes.
- **Layout:** Mobile-first and responsive. Keep spacing and typography consistent across pages.
- **States:** Every data-driven view must handle loading, empty, and error states. Use toasts (`sonner`) for action feedback.
- **Components architecture:** Server Components by default. Add `"use client"` only when you need state, effects, or event handlers.
- **Accessibility:** Semantic HTML, labels on all inputs, alt text on images.
