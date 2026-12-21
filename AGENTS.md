# Hop UI: handoff notes for coding agents

Read this first, then README.md.

## What this is

A copy-paste React component pack (React 18, TypeScript, Tailwind v4, Motion, lucide-react) plus a demo site that builds to one self-contained `dist/index.html`.

- `npm install`, then `npm run dev` for local dev, `npm run build` for typecheck + build.
- Components live in `src/components/ui/`, one file each, depending only on `react`, `motion/react` and `lucide-react`.
- The demo site is a docs layout (modelled on agentation.com's structure) in `src/App.tsx`: a sticky sidebar with Getting started (Overview, Install, Principles) and Components (one page each), plain `#name` hash routing, and a scrolling pill row instead of the sidebar on phones.
- Each component page is generated from `src/docs/registry.tsx`: name, summary, live preview, caption, usage snippet, props table, notes and the real source (Vite `?raw`). **To add a component: create the file in `src/components/ui/`, add a preview to `src/docs/previews.tsx`, add an entry to `COMPONENTS` in the registry (with a sidebar `group`), and an item in `registry.json`, then run `npm run registry:build`.** The sidebar, Overview grid and prev/next links update themselves.
- `src/docs/previews.tsx` holds the small products that host each live component (checkout, wallet, activity, transfer, events, referral).
- The animated hero is `src/hero/WalletHero.tsx` (+ `hero.css`), built on the Stageshow kit in `src/stageshow-kit/` (MIT, Benji Taylor; brand marks and app icons removed). Its loop: pick ₹500 in a quick-send card → Send → Sending → Sent → balance rolls ₹48,250 → ₹47,750 → Rahul's payment lands at the top of Activity → visible reset.

## Design rules

The full guide is the `unfold-ui-craft` skill if your agent has it. The short form:

1. **Simplicity:** one decision at a time; reveal more only on request.
2. **Fluidity:** nothing pops in or out; persistent elements travel; direction means something.
3. **Delight:** celebrate rare moments only; everyday actions stay quick.

Motion: springs (`{ type: "spring", bounce: 0.2, duration: 0.45 }` for state changes, `bounce: 0.15` for large surfaces). Measure animated heights with `offsetHeight`, not `contentRect`. Focus opened elements with `focus({ preventScroll: true })`, never `autoFocus`. The app is wrapped in `<MotionConfig reducedMotion="user">`.

Tokens (CSS variables in `src/styles.css`): `--hop-page #fdfdfc`, `--hop-mist #f5f5f5`, `--hop-ink #111111`, `--hop-body #333333`, `--hop-muted #737373`, `--hop-line rgba(0,0,0,0.06)`, `--hop-accent #2480ed`, `--hop-success #12a66a`, `--hop-danger #e5484d`. Font: Inter Variable, body 14px/22px weight 450; mono: SF Mono stack. The docs look follows agentation.com's type and palette (not its wordmark).

Demo copy is local and believable: ₹ with en-IN grouping, UPI, Bengaluru places. Write original code and visuals; never copy another library's components or signature looks.

## Known gaps / next steps

- [ ] **Check the hero's compact (phone) layout on a real narrow screen.** It switches below 640px: the send card moves above the window and straddles its title bar. It has not been seen on screen yet.
- [ ] Check every component at 360px wide and with reduced motion on.
- [ ] The hero's idle send button reads "Send money" (same as the header button); consider "Choose an amount" until a chip is picked.
- [ ] Add 2–3 more components (ideas in README: segmented control, morphing icon button, status pill, pricing toggle).
- [ ] Decide the name (Hop UI is the chosen name) and a paid tier (templates/blocks, like Aceternity's model).
- [ ] Use the full Stageshow skill for launch visuals: `npx skills add benjitaylor/skills --skill stageshow`.

## Before calling any change done

Click through every state in a browser, check nothing clips after height changes, open/close overlays without the page jumping, tab through with a keyboard, check 360px, and run `npm run build` with no errors.

## Distribution

- `registry.json` (shadcn format) builds to `public/r/*.json` and `public/llms.txt` with `npm run registry:build`.
- `cli/` is the `hop-ui` npm package: `npx hop-ui add <name>` reads `public/r` from GitHub raw. Test locally with `--registry ./public/r`.
- Sidebar groups: Getting started, Actions, Feedback, Data, Layout (icons in `GROUP_ICONS` in `App.tsx`).
