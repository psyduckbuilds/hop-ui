# Hop UI

**Animated React components for the moments money moves.**

**[Docs and live demos](https://hop-ui.pages.dev)** · [Send money flow](https://hop-ui.pages.dev/#send-money-flow) · [Checkout](https://hop-ui.pages.dev/#checkout-flow) · [Install](https://hop-ui.pages.dev/#install) · [Sounds](https://hop-ui.pages.dev/#sounds) · [Request a flow](https://hop-ui.pages.dev/#request-flows) · [llms.txt](https://hop-ui.pages.dev/llms.txt) · [@psyduck_senpai on X](https://x.com/psyduck_senpai)

Amount keypads, slide to pay, a UPI approval handoff, payment status, receipts, balances and a complete send money flow, each with every state designed from ready to failed. Plus Hop Sound: small sounds made in code for those same moments.

![Hop UI docs overview](docs/screenshots/overview.png)

---

## What Hop is, and isn't

**Hop is UI only.** It's the screens around a payment, not the payment itself.

- It **doesn't move money.** It isn't a payment gateway, UPI app, PSP or wallet.
- It **doesn't replace** Razorpay, Stripe, Cashfree, Juspay or your UPI provider. It works alongside them, and they still process every payment.
- It **never collects card details or UPI PINs.** Card numbers go into your gateway's secure fields (for example Stripe's Payment Element or Razorpay's checkout). UPI PINs are entered only on NPCI's secure screen, opened by your PSP SDK or the person's UPI app.
- You connect it to your stack through props like `authorize` and `onPay`. Hop handles what people see and feel around the payment: entering the amount, reviewing, waiting, receipts, balances and recovering from failures.

```
your app → Hop UI (amount, review, waiting, receipt) → your gateway or PSP → bank / UPI
                                                        ↑
                               card fields and the UPI PIN screen live here, never in Hop
```

---

## Why Hop

Most animated component libraries are built for landing pages: marquees, glowing borders, text effects. Hop is built for the screens where people are nervous: when they're about to send money.

| | |
|---|---|
| **Made for money screens** | Amount entry, slide to pay, UPI approval, payment status, receipts, balances. Not decoration. |
| **Every state, not just the happy one** | Ready, working, done, pending, failed and cancelled each have their own motion and copy. |
| **Whole flows, not just parts** | Send money, Checkout, Plan upgrade and Wallet home ship as components built from the others. |
| **India-first defaults** | ₹, lakh and crore grouping (2,48,250) and UPI wording out of the box. Pass `$` and `en-US` for anywhere else. |
| **Sound, if you want it** | A coin that settles and rings when money lands, a note per keypad digit, soft notes when something goes wrong. Generated in code, off by default. |
| **You own the code** | One file per component, copied into your project by the CLI. Only `react`, `motion` and `lucide-react`. |
| **Agent-ready** | `llms.txt`, a Copy prompt button on every component, and a shadcn-compatible registry so coding agents can install by name. |

---

## Send money, end to end

`<SendMoneyFlow />` chains amount, review and slide to pay, a handoff to the secure UPI PIN screen, a live status pill and a receipt. Every step slides in the direction you're going, Back works until the money leaves, and a failed payment gets its own calm receipt.

![Send money flow: amount, review, UPI approval, receipt](docs/screenshots/send-money-flow.png)

```tsx
<SendMoneyFlow
  recipient={{ name: "Priya Sharma", handle: "priya@okhdfc" }}
  balance={48250}
  fromAccount="HDFC ••4417"
  // Opens the secure UPI PIN screen through your PSP SDK or a UPI intent
  authorize={(amount) => upi.requestApproval({ to: "priya@okhdfc", amount })}
  // Confirms the result with your backend and returns the reference
  onPay={(amount) => api.confirmPayment()}
/>
```

---

## Components

![Amount input, OTP input, balance reveal, payment receipt, scrub chart and status pill](docs/screenshots/components.png)

| Group | Component | What it does |
|---|---|---|
| **Flows** | `send-money-flow` | Amount → review + slide to pay → UPI approval handoff → paying status → receipt. |
| | `checkout-flow` | Order summary + payment method → slide to pay → approval status → receipt, with a calm failed state. |
| | `upgrade-flow` | Plan and billing period with rolling prices → pay with the renewal spelled out → receipt. |
| | `wallet-home` | Hidden balance, quick actions, savings goal and live activity on one screen. |
| **Money** | `amount-input` | Big amount with its own keypad, en-IN grouping as you type, quick-amount chips, a limit that shakes and explains. |
| | `balance-reveal` | Balance behind dots; the eye reveals digits one by one and hides them again after a few seconds. |
| | `payment-receipt` | Self-drawing status mark, a small burst for success only, details with a copyable reference. Paid, pending, failed. |
| | `number-ticker` | Numbers roll digit by digit like an odometer. |
| | `scrub-chart` | Drag across a price chart; the value rolls to the point under your finger. |
| | `savings-goal` | A ring that fills toward a goal; milestones light up and reaching it gets a small burst. |
| | `transaction-feed` | Activity list where new payments slide in at the top; money in is green. |
| | `card-stack` | Saved cards as a stack; the one you tap slides to the top and opens. Masked numbers only. |
| | `autopay-list` | UPI AutoPay and subscriptions with what's due this month; pausing one rolls the total down. |
| **Confirm** | `otp-input` | Sign-in code or app passcode boxes. Paste and SMS autofill work, wrong shakes and clears, right goes green box by box. Not for UPI PINs or card OTPs. |
| | `swipe-button` | Slide to confirm, springs back if you let go early. Enter or Space for keyboard users. |
| | `payment-approval` | A request to spend money (an AI agent, family, a UPI collect) that waits for a yes, counts down, then folds into one row. |
| | `payment-picker` | Choose how to pay, UPI first; the chosen method opens to say what happens next. |
| | `action-button` | One button for ready → working → done or error. |
| | `status-pill` | Dark pill that follows a task through its states, reshaping to fit each. |
| **Feedback** | `toast-stack` | Stacked toasts that fan out on hover. |
| | `copy-button` | Copy icon that morphs into a check. |
| **Layout** | `segmented-tabs` | Sliding pill tabs; content slides in the same direction. |
| | `step-tray` | Bottom tray for multi-step decisions; height follows content. |
| | `expand-card` | A row grows into a full card in place. |
| | `reorder-list` | Drag rows by a handle; Alt + arrow keys move them too. |
| | `quick-actions` | A row of icon actions; the one you point at grows to show its name and confirms in place. |
| **Growth** | `waitlist-input` | Email field that shakes on a bad address and folds into its own confirmation. |
| | `pricing-toggle` | Monthly / yearly switch with a sliding pill and a savings badge that pops; pair with number-ticker. |

### Accessibility and screen sizes

![Docs on a phone: page menu, rail navigation and stacked props](docs/screenshots/mobile.png)

- Works from 320 px phones to wide desktops; components adapt to the space they're given (container queries), not just the window.
- Everything works with a keyboard: real buttons and inputs, visible focus rings, arrow keys for tabs, chart and reordering, Enter or Space to slide to pay, Escape to close overlays.
- The amount field is a real read-only input with `inputMode="none"`, so screen readers announce the amount and phones keep their own keyboard closed in favour of the keypad.
- Text meets WCAG AA contrast; state changes are announced with live regions; `prefers-reduced-motion` is respected through `<MotionConfig reducedMotion="user">`.
- Drag gestures only claim the axis they use, so pages still scroll on touch screens.
- Checked with axe-core at 375 and 1280 px and a keyboard walk-through on every page.

---

## Hop Sound

18 short sounds designed for money moments, synthesised with the Web Audio API. No audio files to host, nothing to license, a few kilobytes in total. Off until people turn it on.

![Sounds page](docs/screenshots/sounds.png)

| Sound | Meaning | Character |
|---|---|---|
| `paid` | Money arrived or left | A coin spins down on a counter and rings. The signature, success only. |
| `tick` | Keypad digit | Glassy; each digit has its own note, so typing ₹2,500 plays a tiny phrase. |
| `pin` | Passcode digit | One fixed note for every digit, so the sound never gives a passcode away. |
| `wrong` | Wrong code, over the limit, cancelled | Two soft falling notes. Never a buzzer. |
| `detent` | Scrubbing the chart | A dial click; higher prices click higher. |
| `ratchet` / `latch` | Sliding to pay | Clicks that climb as the handle travels, then a small lock. |
| `pending` / `failed` / `success` | Bank states | A held calm note, a muffled thud, two quick rising notes. |
| `reveal` / `hide` | Balance | A paper slide out of and back into a wallet. |
| `pop` `slot` `snap` `drip` `tap` `tock` | Tabs, reorder, copy, toasts, presses, delete | Small and quiet. |

```tsx
import { SoundProvider, SoundScope, useHopSound } from "@/components/ui/hop-sound";

<SoundProvider
  storageKey="sound"        // remember the person's choice
  haptics                   // pair with vibration on Android
  onPlay={(name) => track(name)} // optional: know when each sound plays
  sounds={{
    paid: "/sounds/our-ding.mp3",   // your own file, everywhere
    tick: false,                     // mute one sound
    success: "paid",                 // borrow another sound
    "cash-in": "/sounds/cash-in.mp3" // add a new one: play("cash-in")
  }}
>
  <App />
</SoundProvider>

<SoundScope muted><LivePriceList /></SoundScope>
```

- Every component plays its sounds automatically when a provider is on; each docs page lists which event plays which sound.
- Separate files for every sound are in [`sounds/`](sounds) as WAV and MP3. Regenerate with `npm run sounds` (MP3 needs `ffmpeg`).
- `exportSound(name)` renders any sound to a WAV `Blob` in the browser.
- Levels were measured offline so `paid` is the loudest and scrubbing notches the quietest. Nothing plays on hover or page scroll.

---

## Install

### With the Hop CLI

```bash
npx hop-ui add send-money-flow   # a component and everything it needs
npx hop-ui add --all             # everything
npx hop-ui list                  # see what's there
```

The CLI copies source files into your components folder (`components.json`'s ui alias, else `src/components/ui`), installs `motion` and `lucide-react` with your package manager, and adds the colour tokens to your global CSS. It lives in [`cli/`](cli) with zero dependencies.

### With the shadcn CLI

The registry uses the shadcn format, so this works too:

```bash
npx shadcn@latest add https://hop-ui.pages.dev/r/send-money-flow.json
```

Or add `"@hop": "https://hop-ui.pages.dev/r/{name}.json"` to `registries` in `components.json` and run `npx shadcn@latest add @hop/send-money-flow`.

> The registry is served from the docs site, so both work without access to this repo.

### By hand

`npm i motion lucide-react`, copy the file from `src/components/ui/`, add the tokens, and wrap your app once:

```tsx
import { MotionConfig } from "motion/react";

<MotionConfig reducedMotion="user">
  <App />
</MotionConfig>
```

### Colour tokens

```css
:root {
  --hop-mist: #f5f5f5;    /* quiet fills */
  --hop-ink: #111111;     /* text, primary buttons */
  --hop-muted: #6b6b6b;   /* secondary text (4.5:1 on white and mist) */
  --hop-line: rgba(0, 0, 0, 0.06);
  --hop-accent: #2480ed;  /* focus rings, highlights */
  --hop-accent-text: #1a6fd6; /* accent for text and links */
  --hop-success-text: #0b7a4c; /* green for text */
  --hop-success: #12a66a;
  --hop-danger: #e5484d;
}
```

---

## For coding agents

- [`public/llms.txt`](public/llms.txt) lists every component with its install command and the rules to keep.
- Every docs page has a **Copy prompt** button that writes an install-and-use prompt for that component.
- With `@hop` in `components.json`, `npx shadcn@latest mcp init` lets agents browse and install Hop by name.
- [`AGENTS.md`](AGENTS.md) has handoff notes for working on this repo.

---

## The docs site

![Component docs page](docs/screenshots/docs.png)

```bash
npm install
npm run dev              # local docs at localhost:5173
npm run build            # typecheck + one self-contained dist/index.html
npm run registry:build   # public/r/*.json + public/llms.txt from registry.json
npm run sounds           # sounds/*.wav and *.mp3 from the sound engine
```

Each component page has a live preview inside a small product, install commands, usage, a Sounds section, props, notes and the real source. Turn on sound in the top bar to hear everything.

### Project layout

```
src/components/ui/   the components, one file each, plus hop-sound.tsx
src/docs/            docs data (registry.tsx), live previews, file saving
src/hero/            animated wallet hero (built on the Stageshow kit)
src/stageshow-kit/   Stageshow by Benji Taylor, MIT
registry.json        shadcn-format registry source
public/r/            built registry items
public/llms.txt      agent-readable index
sounds/              every sound as WAV and MP3
cli/                 the hop-ui npm package
scripts/             llms.txt and sound file generators
docs/screenshots/    images in this README
```

---

## Roadmap

- [x] Docs and registry live at [hop-ui.pages.dev](https://hop-ui.pages.dev)
- [ ] Publish the `hop-ui` CLI to npm (until then, use the shadcn command above or run the CLI from `cli/`)
- [ ] **Ready-made flows** (Checkout, Split bill, Subscription upgrade, Request money): gauging interest. [Tell us what you'd use](https://hop-ui.pages.dev/#request-flows)
- [ ] Pricing toggle and morphing icon button
- [ ] Explore a lighter build without Motion

---

## Licence and credits

Free to use. Components, Hop Sound, the sound files and the CLI are MIT licensed; see [LICENSE](LICENSE). Copyright © 2026 psyduckbuilds.

- `src/stageshow-kit/` is the Stageshow kit by Benji Taylor, MIT licensed (see its `LICENSE`). Brand marks and app icons with other licences were left out.
- The three design ideas (Simplicity, Fluidity, Delight) come from Benji Taylor's essay "Family Values".
- The docs site uses Inter (SIL Open Font License) via `@fontsource-variable/inter`.
- Hop Sound is synthesised in code for this project; no third-party samples are used.
