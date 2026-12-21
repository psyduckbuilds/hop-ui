# Hop UI: handoff notes for coding agents

Read this first, then README.md.

## What this is

**Hop is UI only.** It never moves money, doesn't replace a payment gateway or UPI provider, and must never collect UPI PINs, ATM PINs or card numbers or OTPs. `SendMoneyFlow` hands approval off through `authorize()` (PSP SDK or UPI intent). `OtpInput` is for sign-in codes and app passcodes only.

Hop UI: animated React components for the moments money moves (payment, wallet and checkout screens), India-first. React 18, TypeScript, Tailwind v4, Motion, lucide-react, plus Hop Sound (Web Audio, no files). A docs site builds to one self-contained `dist/index.html`.

- `npm install`, then `npm run dev` for local dev, `npm run build` for typecheck + build.
- Components live in `src/components/ui/`, one file each, depending only on `react`, `motion/react` and `lucide-react`.
- The demo site is a docs layout (modelled on agentation.com's structure) in `src/App.tsx`: a sticky rail sidebar with Getting started (Overview, Install, Principles, Sounds) and component groups Flows, Money, Confirm, Feedback, Layout, Growth, plain `#name` hash routing, and a scrolling pill row instead of the sidebar on phones.
- Each component page is generated from `src/docs/registry.tsx`: name, group, summary, live preview, caption, usage snippet, sound map (`sounds`), props table, notes and the real source (Vite `?raw`). **To add a component: create the file in `src/components/ui/`, add a preview to `src/docs/previews.tsx`, add an entry to `COMPONENTS` in the registry (with a sidebar `group`), and an item in `registry.json`, then run `npm run registry:build`.** The sidebar, Overview grid and prev/next links update themselves.
- `src/docs/previews.tsx` holds the small products that host each live component (checkout, wallet, activity, transfer, events, referral).
- The animated hero is `src/hero/WalletHero.tsx` (+ `hero.css`), built on the Stageshow kit in `src/stageshow-kit/` (MIT, Benji Taylor; brand marks and app icons removed). Its loop: pick ₹500 in a quick-send card → Send → Sending → Sent → balance rolls ₹48,250 → ₹47,750 → Rahul's payment lands at the top of Activity → visible reset.

## Design rules

The full guide is the `unfold-ui-craft` skill if your agent has it. The short form:

1. **Simplicity:** one decision at a time; reveal more only on request.
2. **Fluidity:** nothing pops in or out; persistent elements travel; direction means something.
3. **Delight:** celebrate rare moments only; everyday actions stay quick.

Motion: springs (`{ type: "spring", bounce: 0.2, duration: 0.45 }` for state changes, `bounce: 0.15` for large surfaces). Measure animated heights with `offsetHeight`, not `contentRect`. Focus opened elements with `focus({ preventScroll: true })`, never `autoFocus`. The app is wrapped in `<MotionConfig reducedMotion="user">`.

Tokens (CSS variables in `src/styles.css`): `--hop-page #fdfdfc`, `--hop-mist #f5f5f5`, `--hop-ink #111111`, `--hop-body #333333`, `--hop-muted #6b6b6b`, `--hop-line rgba(0,0,0,0.06)`, `--hop-accent #2480ed`, `--hop-success #12a66a`, `--hop-danger #e5484d`, plus `--hop-accent-text #1a6fd6` and `--hop-success-text #0b7a4c` for coloured text. Font: Inter Variable, body 14px/22px weight 450; mono: SF Mono stack. The docs look follows agentation.com's type and palette (not its wordmark).

Demo copy is local and believable: ₹ with en-IN grouping, UPI, Bengaluru places. Write original code and visuals; never copy another library's components or signature looks.

## Known gaps / next steps

- [ ] Publish `cli/` to npm as `hop-ui` (name was free on 21 Dec 2026). The site already serves the registry, so it works as soon as it's published.
- [ ] Ready-made flows (Checkout, Split bill, Subscription upgrade, Request money): interest is collected on the `#request-flows` page (`src/docs/FlowsInterest.tsx`), which posts to a Google Form in the background (no redirect). Hop is free; nothing is sold.
- [ ] Check the hero's compact (phone) layout on a real narrow screen, and every component at 360px with reduced motion on.

## Responsive and accessible by default

- Scrollbars are hidden with `tailwind-scrollbar-hide` (`scrollbar-hide`), and every hidden-scrollbar scroller shows a hint instead: `scroll-fade-x` for rows and code, `scroll-shadow-y` for the sidebar and phone menu (styles.css), with `useScrollHints()` as the fallback. Code blocks that overflow become focusable regions.
- Phones get a native-popover page menu from the top bar (`DocsMenu`); the sidebar rail shows from `md`.
- Components adapt with container queries (`@container`) rather than viewport breakpoints. Drag gestures use `touch-pan-*`, never `touch-none`.
- Page changes update `document.title` and move focus to `#page-title`; there's a skip link. Use `--hop-accent-text` for accent-coloured text.
- Audits used: axe-core at 375 and 1280 px, overflow checks from 320 to 1536 px, a keyboard walk-through. The Modern Web Guidance plugin (GoogleChrome) informed the patterns.

## Before calling any change done

Click through every state in a browser, check nothing clips after height changes, open/close overlays without the page jumping, tab through with a keyboard, check 360px, and run `npm run build` with no errors.

## Distribution

- `registry.json` (shadcn format) builds to `public/r/*.json` and `public/llms.txt` with `npm run registry:build`.
- The repo is private. The site (Cloudflare Pages, https://hop-ui.pages.dev) serves the registry at `/r/*.json`; `cli/` is the `hop-ui` npm package and `npx hop-ui add <name>` reads from there. Test locally with `--registry ./public/r`.
- Sidebar groups: Getting started, Flows, Money, Confirm, Feedback, Layout, Growth (icons in `GROUP_ICONS` in `App.tsx`).
- Sound: `src/components/ui/hop-sound.tsx`. Components call `useHopSound()`; add new events to the component's `sounds` entry in `src/docs/registry.tsx`. `npm run sounds` regenerates `sounds/*.wav|mp3`. Keep the rules on the Sounds page (off by default, quieter when frequent, passcode digits share one note, nothing on hover or scroll).
- README screenshots live in `docs/screenshots/`.
