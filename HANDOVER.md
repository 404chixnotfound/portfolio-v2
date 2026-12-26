# Handover: renovation in progress

Run: `npm install`, then `npm run dev` (http://localhost:8080).

## Built
- Paint wordmark: `src/lib/wordmark/` (geometry + WebGL coats), `src/components/wordmark.tsx`
- Shell: `studio.tsx`, `nav.tsx`, `footer.tsx`, `search.tsx`; theme in `src/lib/theme.ts`
- Home sections: `src/components/home/`; case studies: `work-view.tsx`; exhibits: `src/components/exhibits/`
- Styles: `src/styles/`; page metadata: `src/lib/seo.ts`

## Still to do
1. Look at every section below the hero, all case studies, dark theme, tablet and phone. Only the desktop light hero has been seen rendered.
2. Click-test menu, search, theme, page wipe, exhibits, keyboard, reduced motion.
3. `/wrap` (`src/wrap/wrap.html`) still has its old design.
4. New favicon, share image (`public/og.jpg`) and app icon (`public/__grok/icon-180.png`).
5. The installed app is named "Grok App": `renderWebManifest` in `scripts/grok-pwa-shared.mjs`.
6. Re-run lint and tests against the baseline: lint 1 error, scripts tests 16 of 197 failing, src tests 59 of 59 passing, all before this work.
