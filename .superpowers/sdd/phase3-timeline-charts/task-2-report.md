# Task 2 Report: Install Recharts & Create TrendChart Component

**Status:** DONE_WITH_CONCERNS

## What I implemented

1. Installed `recharts@2.10.0` (exact version, pinned in `web/package.json` with no caret) via
   `npm install recharts@2.10.0 --legacy-peer-deps` — plain `npm install` failed with an
   `ERESOLVE` conflict because recharts 2.10.0's peer dependency is `react ^16 || ^17 || ^18`
   while this project uses React 19.2.8. `--legacy-peer-deps` resolves this without changing
   the pinned recharts version.
2. Attempted `npm install -D recharts-types` as instructed in the brief — this package does
   **not exist** on the npm registry (404 Not Found). Skipped: recharts 2.10.0 ships its own
   bundled type declarations (`types/index.d.ts` per its package.json), so a separate types
   package was never actually needed.
3. Created `web/app/components/TrendChart.tsx` with the exact code from the brief (verbatim):
   `TrendDataPoint` / `TrendChartProps` interfaces, `'use client'` directive, `ComposedChart`
   with `Line`, reference-range `Area`/`ReferenceLine`s, `Tooltip`, `Legend`,
   `ResponsiveContainer`, Tailwind-styled status summary (normal/low/high counts), default
   export.
4. Fixed a build-breaking upstream packaging bug in recharts@2.10.0: its published
   `package.json` declares `"types": "types/index.d.ts"`, but the actual generated
   declaration file ships at `types/src/index.d.ts` (verified against the registry via
   `npm view recharts@2.10.0 types`, and against the installed package contents). Without a
   fix, `next build`'s TypeScript check fails with
   `TS7016: Could not find a declaration file for module 'recharts'`. Fixed via a `paths`
   mapping in `web/tsconfig.json`:
   `"recharts": ["../node_modules/recharts/types/src/index.d.ts"]` — no new dependency added
   (avoided reaching for `@types/recharts`), and the pinned 2.10.0 version is untouched.

## Build results

`npm run build` (Next.js 16.3.3 + Turbopack) — compiles successfully; TrendChart.tsx itself
type-checks cleanly with **zero errors**. The overall `npm run build` command still exits
non-zero because of **three pre-existing errors unrelated to this task**, confirmed via
`git stash` to exist in the working tree before any of my changes:

- `app/login/page.tsx(32,86): TS2304: Cannot find name 't'.`
- `app/signup/page.tsx(53,86): TS2304: Cannot find name 't'.`
- `app/reports/upload/page.tsx(8,21): TS2307: Cannot find module '@/lib/api-client'.`

These come from other in-progress work already present in the working tree (an in-progress
i18n/translations feature and an api-client module not yet added) — outside this task's scope
and not touched by my commit.

## Concerns

- `npm run build` does not exit 0 end-to-end, solely due to the three pre-existing unrelated
  errors above. TrendChart/Recharts integration itself is clean.
- `recharts-types` package from the brief does not exist on npm (404) — skipped as
  unnecessary; recharts 2.10.0 bundles its own types (once the tsconfig path fix works around
  its packaging bug).
- Had to use `--legacy-peer-deps` for install due to React 19 vs. recharts' React 16-18 peer
  range; this is not persisted anywhere (no `.npmrc` change), so a plain `npm install` by a
  later contributor without workspace state may need the same flag.
- `web/app/components/` and other files in `web/app/` had pre-existing uncommitted changes
  from other in-progress tasks (translations feature); I staged and committed only the three
  files belonging to this task (`web/package.json`, `web/tsconfig.json`,
  `web/app/components/TrendChart.tsx`) and left everything else untouched.

## Commits created

```
cbda849 feat: add TrendChart component with Recharts integration
```
