import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { SoundProvider, SOUNDS, useHopSound, useSoundSettings, type SoundName, type SoundOverrides } from "./components/ui/hop-sound";
import { Download, Play, RotateCcw, Upload, Volume2, VolumeX } from "lucide-react";
import { createContext, useContext } from "react";
import { canSave, saveFile, zip } from "./docs/save-file";
import { useOverflowsX, useScrollHints } from "./docs/scroll-hints";
import { ChevronDown, Menu, Monitor, Moon, Sun } from "lucide-react";

/** The rendered sound files (sounds/*.mp3), inlined so the docs work offline. */
const MP3 = import.meta.glob("../sounds/*.mp3", { query: "?inline", import: "default", eager: true }) as Record<string, string>;
const mp3For = (name: string) => MP3[`../sounds/hop-${name}.mp3`];
const mp3Blob = (name: string) => fetch(mp3For(name)).then((r) => r.blob());

function useCanSave() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let live = true;
    canSave().then((v) => live && setOk(v));
    return () => {
      live = false;
    };
  }, []);
  return ok;
}
import { Bell, Check, Compass, IndianRupee, LayoutPanelTop, Megaphone, MessageSquareText, ShieldCheck, Workflow, type LucideIcon } from "lucide-react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { CopyButton } from "./components/ui/copy-button";
import { ToastProvider } from "./components/ui/toast-stack";
import { WalletHero } from "./hero/WalletHero";
import { FlowsInterest } from "./docs/FlowsInterest";
import { GUIDANCE } from "./docs/guidance";
import { COMPONENTS, RAW_REGISTRY, SITE, type ComponentDoc } from "./docs/registry";

const VERSION = "v0.1.0";
const INSTALL = "npm i motion lucide-react";
const CLI = "npx hop-ui add <name>";

type Page = { id: string; name: string; group: string };

/** ?film turns sound on and logs each sound with its time, for recording demo videos. */
const FILM_SOUND =
  typeof location !== "undefined" && new URLSearchParams(location.search).has("film")
    ? {
        enabled: true,
        onPlay: (name: string, arg?: number) => {
          const w = window as unknown as { __hopSounds?: [number, string, number | undefined][] };
          (w.__hopSounds ??= []).push([performance.now(), name, arg]);
        },
      }
    : {};

const PAGES: Page[] = [
  { id: "overview", name: "Overview", group: "Getting started" },
  { id: "install", name: "Install", group: "Getting started" },
  { id: "principles", name: "Principles", group: "Getting started" },
  { id: "sounds", name: "Sounds", group: "Getting started" },
  { id: "request-flows", name: "Request a flow", group: "Getting started" },
  ...(["Flows", "Money", "Confirm", "Feedback", "Layout", "Growth"] as const).flatMap((g) =>
    COMPONENTS.filter((c) => c.group === g).map((c) => ({ id: c.id, name: c.name, group: g })),
  ),
];

const GROUP_ICONS: Record<string, LucideIcon> = {
  "Getting started": Compass,
  Flows: Workflow,
  Money: IndianRupee,
  Confirm: ShieldCheck,
  Feedback: Bell,
  Layout: LayoutPanelTop,
  Growth: Megaphone,
};

const slug = (s: string) => s.toLowerCase().replace(/\s+/g, "-");

/** Plain #name routing, so each page can be bookmarked and shared. */
function useHashPage() {
  const read = () => {
    const h = window.location.hash.slice(1);
    return PAGES.some((p) => p.id === h) ? h : "overview";
  };
  const [page, setPage] = useState(read);
  useEffect(() => {
    const on = () => {
      setPage(read());
      window.scrollTo({ top: 0 });
      document.getElementById("docs-menu")?.hidePopover?.();
      // Move focus to the new page's heading so keyboard and screen reader users start there.
      requestAnimationFrame(() => document.getElementById("page-title")?.focus({ preventScroll: true }));
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return page;
}

/** Sounds the visitor replaced with their own files on the Sounds page. */
const OverrideContext = createContext<{ overrides: SoundOverrides; setOverride: (name: string, url: string | null) => void }>({
  overrides: {},
  setOverride: () => {},
});

export function App() {
  const page = useHashPage();
  const [overrides, setOverrides] = useState<SoundOverrides>({});
  const setOverride = (name: string, url: string | null) =>
    setOverrides((o) => {
      const next = { ...o };
      if (url) next[name] = url;
      else delete next[name];
      return next;
    });
  const index = PAGES.findIndex((p) => p.id === page);
  const doc = COMPONENTS.find((c) => c.id === page);

  useEffect(() => {
    document.title = page === "overview" ? "Hop UI · Animated React components for money moments" : `${PAGES[index]?.name} · Hop UI`;
  }, [page, index]);

  return (
    <OverrideContext.Provider value={{ overrides, setOverride }}>
    <SoundProvider storageKey="hop-sound" haptics sounds={overrides} {...FILM_SOUND}>
    <ToastProvider>
      <a
        href="#page-title"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("page-title")?.focus();
        }}
        className="skip-link fixed top-3 left-3 z-50 rounded-full bg-[var(--hop-ink)] px-4 py-2 text-[13px] font-medium text-[var(--hop-on-ink)] outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
      >
        Skip to content
      </a>
      <div className="mx-auto flex max-w-[960px] gap-10 px-5 sm:px-8 lg:gap-14">
        <Sidebar page={page} />
        <div className="min-w-0 flex-1 pb-24">
          <TopBar page={page} />
          <main className="max-w-[560px]">
            {page === "overview" && <Overview />}
            {page === "install" && <Install />}
            {page === "principles" && <Principles />}
            {page === "sounds" && <Sounds />}
            {page === "request-flows" && <RequestFlows />}
            {doc && <ComponentPage doc={doc} />}
            <PrevNext prev={PAGES[index - 1]} next={PAGES[index + 1]} />
          </main>
        </div>
      </div>
    </ToastProvider>
    </SoundProvider>
    </OverrideContext.Provider>
  );
}

function Sidebar({ page }: { page: string }) {
  const groups = [...new Set(PAGES.map((p) => p.group))];
  const ref = useRef<HTMLElement>(null);
  useScrollHints(ref, "y");
  return (
    <aside
      ref={ref}
      aria-label="Docs sidebar"
      className="scroll-shadow-y scrollbar-hide sticky top-0 hidden h-dvh w-[168px] shrink-0 flex-col py-10 md:flex"
    >
      <a href="#overview" className="text-[15px] font-semibold tracking-[-0.2px] text-[var(--hop-ink)] outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40">
        Hop UI
      </a>
      <nav aria-label="Docs" className="mt-8 flex flex-col gap-6 text-[13px]">
        {groups.map((g) => (
          <RailGroup key={g} title={g} icon={GROUP_ICONS[g]} pages={PAGES.filter((p) => p.group === g)} page={page} />
        ))}
      </nav>
      <p className="mt-auto pt-8 text-[12px] text-[var(--hop-muted)]">{VERSION}</p>
    </aside>
  );
}

const railSpring = { type: "spring", bounce: 0.15, duration: 0.5 } as const;
/** x of the rail, centred under the 14px group icon. */
const RAIL_X = 6;

/**
 * One sidebar group: an icon, a hairline rail with a small curve into each
 * link, and an accent line that grows from the icon down to the open page.
 */
function RailGroup({
  title,
  icon: Icon,
  pages,
  page,
  roomy = false,
}: {
  title: string;
  icon: LucideIcon;
  pages: Page[];
  page: string;
  /** Taller rows for touch, used in the phone menu. */
  roomy?: boolean;
}) {
  const list = useRef<HTMLUListElement>(null);
  const [mids, setMids] = useState<number[]>([]);
  const active = pages.findIndex((p) => p.id === page);

  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () =>
      setMids([...el.querySelectorAll<HTMLElement>(":scope > li")].map((li) => li.offsetTop + li.offsetHeight / 2));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [pages.length]);

  const lastMid = mids[mids.length - 1] ?? 0;
  const activeMid = active >= 0 ? (mids[active] ?? 0) : 0;

  return (
    <div>
      <p className="flex items-center gap-2 font-medium text-[var(--hop-ink)]">
        <Icon
          aria-hidden
          strokeWidth={2.25}
          className={`size-[13px] shrink-0 transition-colors duration-300 ${active >= 0 ? "text-[var(--hop-accent)]" : "text-[var(--hop-ink)]/25"}`}
        />
        {title}
      </p>
      <ul ref={list} className="relative mt-1">
        {/* Grey rail from the icon to the last link. */}
        <span
          aria-hidden
          className="absolute top-0 w-px bg-[var(--hop-ink)]/[0.09]"
          style={{ left: RAIL_X, height: Math.max(0, lastMid - 5) }}
        />
        {pages.map((p, i) => {
          const on = i === active;
          return (
            <li key={p.id} className="relative">
              {/* Small grey curve from the rail into this link. */}
              <span
                aria-hidden
                className="absolute w-[9px] rounded-bl-[6px] border-b border-l border-black/[0.09]"
                style={{ left: RAIL_X, top: 0, height: "50%" }}
              />
              <a
                href={`#${p.id}`}
                aria-current={on ? "page" : undefined}
                className={`block rounded-md ${roomy ? "py-[10px]" : "py-[3px]"} pl-[22px] leading-[20px] outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[var(--hop-accent)]/50 ${
                  on ? "font-medium text-[var(--hop-ink)]" : "text-[var(--hop-muted)] hover:text-[var(--hop-body)]"
                }`}
              >
                {p.name}
              </a>
            </li>
          );
        })}
        {/* Accent line: grows from the icon to the open page and curves in. */}
        {active >= 0 && mids.length > 0 && (
          <motion.span
            aria-hidden
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: activeMid, opacity: 1 }}
            transition={railSpring}
            className="pointer-events-none absolute top-0 w-[11px] rounded-bl-[6px] border-b-[1.5px] border-l-[1.5px] border-[var(--hop-accent)]"
            style={{ left: RAIL_X - 0.25 }}
          >
            <span className="absolute -right-[3px] -bottom-[3.25px] size-[5px] rounded-full bg-[var(--hop-accent)]" />
          </motion.span>
        )}
      </ul>
    </div>
  );
}

function TopBar({ page }: { page: string }) {
  const current = PAGES.find((p) => p.id === page);
  return (
    <header className="sticky top-0 z-20 -mx-5 mb-8 bg-[var(--hop-page)]/85 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-3 backdrop-blur sm:-mx-8 sm:px-8 md:static md:mx-0 md:bg-transparent md:px-0 md:pt-10 md:pb-0 md:backdrop-blur-none">
      <div className="flex max-w-[560px] items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2 text-[13px] text-[var(--hop-muted)]">
          <a href="#overview" className="shrink-0 rounded font-semibold text-[var(--hop-ink)] outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40 md:hidden">
            Hop UI
          </a>
          <span className="hidden md:inline">{COMPONENTS.length} components, free</span>
          {/* Phones: the sidebar opens from here as a native popover. */}
          <button
            type="button"
            {...({ popovertarget: "docs-menu" } as Record<string, string>)}
            aria-controls="docs-menu"
            className="flex h-9 min-w-0 items-center gap-1 rounded-full bg-[var(--hop-mist)] pr-2.5 pl-3 text-[13px] font-medium text-[var(--hop-ink)] outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40 md:hidden"
          >
            <Menu aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{current?.name ?? "Menu"}</span>
            <ChevronDown aria-hidden className="size-3.5 shrink-0 opacity-60" />
          </button>
        </span>
        <span className="flex shrink-0 items-center gap-1 text-[12px] text-[var(--hop-muted)]">
          <code className="hidden lg:inline">{CLI}</code>
          <span className="hidden lg:inline-flex">
            <CopyButton value={CLI} label="Copy CLI command" className="size-8" />
          </span>
          <ThemeToggle />
          <SoundToggle />
        </span>
      </div>
      <DocsMenu page={page} />
    </header>
  );
}

type ThemeChoice = "system" | "light" | "dark";
const THEME_KEY = "hop-theme";
const THEME_NEXT: Record<ThemeChoice, ThemeChoice> = { system: "light", light: "dark", dark: "system" };

/** Light, dark or follow the system. The choice is applied before paint by a script in index.html. */
function ThemeToggle() {
  const [choice, setChoice] = useState<ThemeChoice>(() => {
    try {
      return (localStorage.getItem(THEME_KEY) as ThemeChoice) || "system";
    } catch {
      return "system";
    }
  });
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => document.documentElement.classList.toggle("dark", choice === "dark" || (choice === "system" && mq.matches));
    apply();
    try {
      localStorage.setItem(THEME_KEY, choice);
    } catch {}
    if (choice !== "system") return;
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [choice]);
  const Icon = choice === "light" ? Sun : choice === "dark" ? Moon : Monitor;
  const name = { system: "System", light: "Light", dark: "Dark" }[choice];
  return (
    <button
      type="button"
      onClick={() => setChoice(THEME_NEXT[choice])}
      aria-label={`Theme: ${name}. Switch to ${{ system: "Light", light: "Dark", dark: "System" }[choice]}`}
      title={`Theme: ${name}`}
      className="grid size-8 place-items-center rounded-full text-[var(--hop-muted)] outline-none hover:bg-[var(--hop-mist)] hover:text-[var(--hop-ink)] focus-visible:ring-2 focus-visible:ring-[var(--hop-accent)]/50"
    >
      <Icon className="size-4" aria-hidden />
    </button>
  );
}

function DocsMenu({ page }: { page: string }) {
  const groups = [...new Set(PAGES.map((p) => p.group))];
  const ref = useRef<HTMLDivElement>(null);
  useScrollHints(ref, "y");
  return (
    <div
      id="docs-menu"
      ref={ref}
      {...({ popover: "auto" } as Record<string, string>)}
      className="docs-menu [--hop-fade:var(--hop-surface)] scroll-shadow-y scrollbar-hide fixed inset-x-3 top-[calc(max(1rem,env(safe-area-inset-top))+3.25rem)] m-0 max-h-[calc(100dvh-5.5rem)] w-auto rounded-2xl bg-[var(--hop-surface)] p-5 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.25)] ring-1 ring-[var(--hop-ink)]/5 backdrop:bg-[var(--hop-ink)]/10 md:hidden"
    >
      <nav aria-label="Docs pages" className="flex flex-col gap-6 text-[14px]">
        {groups.map((g) => (
          <RailGroup key={g} roomy title={g} icon={GROUP_ICONS[g]} pages={PAGES.filter((p) => p.group === g)} page={page} />
        ))}
      </nav>
    </div>
  );
}

function PageHead({ title, summary }: { title: string; summary: string }) {
  return (
    <header className="mb-8">
      <h1 id="page-title" tabIndex={-1} className="text-[20px] leading-[28px] font-medium tracking-[-0.4px] text-[var(--hop-ink)]/85 outline-none">
        {title}
      </h1>
      <p className="mt-0.5 text-[14px] text-[var(--hop-muted)]">{summary}</p>
    </header>
  );
}

/** A small heading with a rule running to the right edge of the column. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section id={slug(title)} className="mb-10 scroll-mt-24">
      <h2 className="mb-3 flex items-center gap-3 text-[13px] leading-5 font-[550] text-[var(--hop-ink)]/[0.78] after:h-px after:flex-1 after:bg-[var(--hop-line)]">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** The demo area: the whole card on a quiet dot grid, with Replay to start the demo over. */
function Stage({ children, caption }: { children: ReactNode; caption?: string }) {
  const [run, setRun] = useState(0);
  return (
    <figure>
      <div className="stage-grid relative rounded-xl bg-[var(--hop-mist)] px-4 py-10 ring-1 ring-[var(--hop-line)] sm:px-10 sm:py-12">
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="absolute top-2.5 right-2.5 z-10 inline-flex h-7 items-center gap-1 rounded-full bg-[var(--hop-surface)] px-2.5 text-[12px] text-[var(--hop-muted)] ring-1 ring-[var(--hop-line)] outline-none hover:text-[var(--hop-ink)] focus-visible:ring-2 focus-visible:ring-[var(--hop-accent)]/50"
        >
          <RotateCcw className="size-3" aria-hidden /> Replay
        </button>
        <div key={run}>{children}</div>
      </div>
      {caption && <figcaption className="mt-2 text-[12px] leading-[18px] text-[var(--hop-muted)]">{caption}</figcaption>}
    </figure>
  );
}

function Code({ code, label }: { code: string; label: string }) {
  const oneLine = !code.includes("\n");
  const ref = useRef<HTMLPreElement>(null);
  const [overflows, setOverflows] = useState(false);
  useScrollHints(ref, "x");
  useOverflowsX(ref, setOverflows);
  return (
    <div className="relative rounded-lg bg-[var(--hop-ink)]/[0.025] ring-1 ring-[var(--hop-line)]">
      <pre
        ref={ref}
        // A block that scrolls sideways must be reachable by keyboard to scroll it.
        {...(overflows ? { tabIndex: 0, role: "region", "aria-label": label.replace(/^Copy /, "") } : {})}
        className={`p-4 pr-14 text-[12.5px] leading-[20px] text-[var(--hop-ink)]/75 outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40 rounded-lg ${
          oneLine ? "whitespace-pre-wrap [overflow-wrap:anywhere]" : "scroll-fade-x scrollbar-hide"
        }`}
      >
        <code>{code}</code>
      </pre>
      <div className="absolute top-2 right-2">
        <CopyButton value={code} label={label} />
      </div>
    </div>
  );
}

function Overview() {
  return (
    <>
      <PageHead title="Hop UI" summary="Animated React components for the moments money moves." />
      <p className="mb-8">
        Every payment, wallet and checkout screen needs the same few moments: typing an amount, confirming it, entering a
        approving with UPI, waiting on the bank and showing the receipt. Hop builds those moments properly, with every state from ready
        to failed, so your app feels trustworthy exactly when people are nervous. Each one is a file you own.
      </p>
      <figure className="mb-12">
        {/* The hero is an illustration with its own light look, so it keeps the light palette in dark mode. */}
        <div className="hop-light rounded-[14px]">
          <WalletHero />
        </div>
        <figcaption className="mt-2 text-[12px] leading-[18px] text-[var(--hop-muted)]">
          A send-money flow built from Hop's ideas: a button that shows its progress, a balance that rolls and a
          payment that lands where you'd look for it. Sample data.
        </figcaption>
      </figure>
      <div
        role="note"
        aria-label="What Hop is and isn't"
        className="mb-12 rounded-lg bg-[var(--hop-surface)] p-4 text-[13px] leading-5 ring-1 ring-[var(--hop-line)]"
      >
        <p className="font-medium text-[var(--hop-ink)]">Hop is the interface, not the payment.</p>
        <p className="mt-1 text-[var(--hop-body)]">
          Hop doesn't move money and isn't a payment gateway, UPI app or wallet. It doesn't replace Razorpay, Stripe,
          Cashfree or your UPI provider: it's the screens around them. Your gateway or PSP still handles payments, and
          their secure screens still collect card details and UPI PINs. Hop never sees either.
        </p>
      </div>
      <Section title="Why Hop">
        <ul className="flex flex-col gap-3">
          {[
            ["Made for money screens", "Not landing-page effects. Amount entry, slide to pay, UPI approval, payment status, receipts, balances."],
            ["Every state, not just the happy one", "Ready, working, done, pending, failed and cancelled all have their own motion and copy."],
            ["India-first defaults", "₹, lakh and crore grouping and UPI wording out of the box. Pass $ and en-US for anywhere else."],
            ["Whole flows, not just parts", "Send money ships as one component built from the others. Want others? Request a flow."],
            ["Sound, if you want it", "A coin that settles and rings when money lands, a note per keypad digit, a soft shake of the head when something goes wrong. Made in code, off by default."],
          ].map(([t, d]) => (
            <li key={t}>
              <span className="font-medium text-[var(--hop-ink)]">{t}.</span> <span>{d}</span>
            </li>
          ))}
        </ul>
        <a
          href="#send-money-flow"
          className="mt-5 inline-flex h-10 items-center rounded-full bg-[var(--hop-ink)] px-4 text-[13px] font-medium text-[var(--hop-on-ink)] outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
        >
          Try the send money flow
        </a>
      </Section>
      <Section title="Ready-made flows">
        <p>
          Hop is free. Next could be complete flows like Checkout, Split bill or Subscription upgrade, each with every state
          designed. Tell us which you'd use and the most-asked get built first.
        </p>
        <a
          href="#request-flows"
          className="mt-4 inline-flex h-10 items-center rounded-full bg-[var(--hop-surface)] px-4 text-[13px] font-medium text-[var(--hop-ink)] ring-1 ring-[var(--hop-line)] outline-none hover:ring-[var(--hop-ink)]/15 focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
        >
          Request a flow
        </a>
      </Section>
      <Section title="How you use it">
        <ol className="flex list-decimal flex-col gap-0.5 pl-5 marker:text-[var(--hop-muted)]">
          <li>Pick a component from the sidebar</li>
          <li>Run npx hop-ui add with its name</li>
          <li>Import it from components/ui</li>
          <li>Change the colour tokens to match your brand</li>
        </ol>
        <p className="mt-4 border-l-2 border-[var(--hop-line)] pl-4 text-[13px] leading-5 text-[var(--hop-muted)]">
          Working with a coding agent? Every file has typed props and a comment saying what it does, so you can paste the
          file and ask your agent to wire it up.
        </p>
      </Section>
      <Section title="Components">
        <ul className="grid gap-2 sm:grid-cols-2">
          {COMPONENTS.map((c) => (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                className="block h-full rounded-lg bg-[var(--hop-surface)] p-3.5 ring-1 ring-[var(--hop-line)] outline-none hover:bg-[var(--hop-mist)] focus-visible:ring-2 focus-visible:ring-[var(--hop-accent)]/50"
              >
                <span className="font-medium text-[var(--hop-ink)]">{c.name}</span>
                <span className="mt-0.5 block text-[13px] leading-5 text-[var(--hop-muted)]">{c.summary}</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

function Install() {
  return (
    <>
      <PageHead title="Install" summary="One command per component, or copy the file by hand." />
      <Section title="With the Hop CLI">
        <p className="mb-3">
          Copies the component into your project, installs motion and lucide-react with your package manager, and adds
          the colour tokens to your global CSS.
        </p>
        <Code code="npx hop-ui add step-tray" label="Copy CLI example" />
        <p className="mt-3 mb-3">See everything, or add it all at once:</p>
        <Code code={`npx hop-ui list\nnpx hop-ui add --all`} label="Copy list and add-all commands" />
        <p className="mt-3 text-[13px] text-[var(--hop-muted)]">
          Files land in your components.json ui folder if you have one, otherwise src/components/ui. Existing files are
          kept unless you pass <code className="whitespace-nowrap">--overwrite</code>.
        </p>
      </Section>
      <Section title="Already use shadcn?">
        <p className="mb-3">Hop's registry uses the shadcn format, so the shadcn CLI installs it too:</p>
        <Code code={`npx shadcn@latest add ${RAW_REGISTRY}/step-tray.json`} label="Copy shadcn example" />
        <p className="mt-3 mb-3">Or add Hop as a namespace in your components.json:</p>
        <Code
          label="Copy registry config"
          code={`{
  "registries": {
    "@hop": "${RAW_REGISTRY}/{name}.json"
  }
}`}
        />
        <p className="mt-3 mb-3">Then:</p>
        <Code code="npx shadcn@latest add @hop/step-tray" label="Copy namespaced example" />
      </Section>
      <Section title="With an AI agent">
        <p className="mb-3">
          The shadcn MCP server reads any registry in your components.json, so once Hop is added your agent can
          browse and install it by name. Set it up once:
        </p>
        <Code code="npx shadcn@latest mcp init" label="Copy MCP setup command" />
        <p className="mt-3 text-[13px] text-[var(--hop-muted)]">
          Then ask: "Add the Hop step tray to the checkout page." Each component page also has a Copy prompt button,
          and <code>llms.txt</code> gives agents the whole library in one file.
        </p>
      </Section>
      <p className="mb-6 text-[var(--hop-muted)]">Or set it up by hand:</p>
      <Section title="1. Dependencies">
        <Code code={INSTALL} label="Copy install command" />
        <p className="mt-2 text-[13px] text-[var(--hop-muted)]">Tailwind CSS v4 should already be set up in your project.</p>
      </Section>
      <Section title="2. Tokens">
        <p className="mb-3">Add these to your global CSS. Change the values to match your brand.</p>
        <Code
          label="Copy tokens"
          code={`:root {
  --hop-page: #fdfdfc;
  --hop-mist: #f5f5f5;
  --hop-ink: #111111;
  --hop-body: #333333;
  --hop-muted: #6b6b6b;
  --hop-line: rgba(0, 0, 0, 0.06);
  --hop-accent: #2480ed;
  --hop-accent-text: #1a6fd6;
  --hop-success-text: #0b7a4c;
  --hop-success: #12a66a;
  --hop-danger: #e5484d;
}`}
        />
      </Section>
      <Section title="3. Reduced motion">
        <p className="mb-3">Wrap your app once so every animation follows the visitor's setting.</p>
        <Code
          label="Copy MotionConfig snippet"
          code={`import { MotionConfig } from "motion/react";

<MotionConfig reducedMotion="user">
  <App />
</MotionConfig>`}
        />
      </Section>
    </>
  );
}

function SoundToggle() {
  const { enabled, setEnabled } = useSoundSettings();
  const play = useHopSound();
  return (
    <motion.button
      type="button"
      onClick={() => {
        const on = !enabled;
        setEnabled(on);
        if (on) window.setTimeout(() => play("success"), 30);
      }}
      aria-pressed={enabled}
      aria-label={enabled ? "Turn sound off" : "Turn sound on"}
      whileTap={{ scale: 0.92 }}
      className={`flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium outline-none transition-colors focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40 ${
        enabled ? "bg-[var(--hop-ink)] text-[var(--hop-on-ink)]" : "bg-[var(--hop-mist)] text-[var(--hop-ink)] hover:bg-[var(--hop-ink)]/[0.07]"
      }`}
    >
      {enabled ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
      {enabled ? "Sound on" : "Sound off"}
    </motion.button>
  );
}

/** A sample argument per sound, so each one plays something representative. */
const SAMPLE: Partial<Record<SoundName, number[]>> = {
  tick: [2, 5, 0, 0],
  detent: [0.2, 0.35, 0.5, 0.7, 0.9],
  ratchet: [0.1, 0.3, 0.5, 0.7, 0.9],
  pop: [0, 1, 2],
  pin: [0, 0, 0, 0],
};

/** Plays a sound for previews, even with sound off, honouring any replacement file. */
function usePreview() {
  const play = useHopSound({ force: true });
  const { overrides } = useContext(OverrideContext);
  return (name: SoundName, arg?: number) => {
    const args = arg !== undefined ? [arg] : overrides[name] ? [undefined] : (SAMPLE[name] ?? [undefined]);
    const gap = name === "detent" || name === "ratchet" ? 55 : 120;
    args.forEach((a, i) => window.setTimeout(() => play(name, a), i * gap));
  };
}

function PlayButton({ name, arg, label }: { name: SoundName; arg?: number; label?: string }) {
  const preview = usePreview();
  return (
    <motion.button
      type="button"
      onClick={() => preview(name, arg)}
      whileTap={{ scale: 0.9 }}
      aria-label={label ?? `Play ${name}`}
      className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--hop-mist)] text-[var(--hop-ink)] outline-none hover:bg-[var(--hop-ink)]/[0.07] focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
    >
      <Play className="size-3.5 translate-x-px fill-current" />
    </motion.button>
  );
}

const iconButton =
  "flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium text-[var(--hop-ink)] outline-none hover:bg-[var(--hop-mist)] focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40";

function SoundRow({ name, meaning, character, first }: { name: SoundName; meaning: string; character: string; first: boolean }) {
  const { overrides, setOverride } = useContext(OverrideContext);
  const replaced = typeof overrides[name] === "string";
  const usedIn = COMPONENTS.filter((c) => c.sounds?.some((u) => u.sound === name));

  const savable = useCanSave();
  async function download() {
    saveFile(`hop-${name}.mp3`, await mp3Blob(name));
  }

  return (
    <li className={`px-3.5 py-3.5 ${first ? "" : "border-t border-[var(--hop-line)]"}`}>
      <div className="flex items-start gap-3">
        <span className="mt-0.5">
          <PlayButton name={name} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <code className="text-[13px] font-medium text-[var(--hop-ink)]">{name}</code>
            <span className="text-[13px] text-[var(--hop-body)]">{meaning}</span>
            {replaced && (
              <span className="rounded-full bg-[var(--hop-accent)]/10 px-2 py-px text-[11px] font-medium text-[var(--hop-accent-text)]">
                Your file
              </span>
            )}
          </span>
          <span className="mt-0.5 block text-[13px] leading-5 text-[var(--hop-muted)]">{character}</span>
          {usedIn.length > 0 && (
            <span className="mt-2 flex flex-wrap gap-1">
              {usedIn.map((c) => (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  className="rounded-md bg-[var(--hop-mist)] px-1.5 py-0.5 text-[12px] text-[var(--hop-body)] outline-none hover:bg-[var(--hop-ink)]/[0.07] focus-visible:ring-2 focus-visible:ring-[var(--hop-accent)]/50"
                >
                  {c.name}
                </a>
              ))}
            </span>
          )}
          <span className="mt-2 -ml-2.5 flex flex-wrap items-center">
            {savable && mp3For(name) && (
              <button type="button" onClick={download} className={iconButton}>
                <Download className="size-3.5" /> MP3
              </button>
            )}
            <label className={`${iconButton} cursor-pointer focus-within:ring-4 focus-within:ring-[var(--hop-accent)]/40`}>
              <Upload className="size-3.5" /> Replace
              <input
                type="file"
                accept="audio/*"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setOverride(name, URL.createObjectURL(f));
                  e.target.value = "";
                }}
              />
            </label>
            {replaced && (
              <button type="button" onClick={() => setOverride(name, null)} className={iconButton}>
                <RotateCcw className="size-3.5" /> Reset
              </button>
            )}
            <CopyButton value={`play("${name}")`} label={`Copy play("${name}")`} className="size-8" />
          </span>
        </span>
      </div>
    </li>
  );
}

function DownloadAll() {
  const savable = useCanSave();
  const [busy, setBusy] = useState(false);
  if (!savable) return null;
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const files = await Promise.all(SOUNDS.map(async (s) => ({ name: `hop-${s.name}.mp3`, data: await mp3Blob(s.name) })));
        await saveFile("hop-sounds.zip", await zip(files));
        setBusy(false);
      }}
      className="mb-3 flex h-9 items-center gap-1.5 rounded-full bg-[var(--hop-ink)] px-3.5 text-[13px] font-medium text-[var(--hop-on-ink)] outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40 disabled:opacity-60"
    >
      <Download className="size-3.5" /> {busy ? "Preparing" : "Download all 18 as MP3 (zip)"}
    </button>
  );
}

function Sounds() {
  return (
    <>
      <PageHead title="Sounds" summary="18 small sounds for money moments, made in code. Play them, download them, or swap in your own." />
      <p className="mb-8">
        Hop's components already know their states: a digit typed, a code wrong, a payment landed. Each of those plays a
        short, quiet sound with one meaning when sound is on, so people learn them without thinking. Every sound is
        synthesised with the Web Audio API: nothing to host or license, and the whole set is a few kilobytes. Turn sound
        on at the top of the page and try any component.
      </p>
      <Section title="All sounds">
        <DownloadAll />
        <ul className="overflow-hidden rounded-lg bg-[var(--hop-surface)] ring-1 ring-[var(--hop-line)]">
          {SOUNDS.map((s, i) => (
            <SoundRow key={s.name} name={s.name} meaning={s.meaning} character={s.character} first={i === 0} />
          ))}
        </ul>
        <p className="mt-3 text-[13px] text-[var(--hop-muted)]">
          Play buttons work even with sound off. Replace swaps a sound for your own file on this page, so you can hear it
          in every component before writing any code. The MP3s are the exact sounds, for native apps, videos or
          prototypes; in code, exportSound() renders any of them to WAV.
        </p>
      </Section>
      <Section title="Install">
        <Code code="npx hop-ui add hop-sound" label="Copy sound install command" />
        <p className="mt-3 mb-3">Wrap your app once and give people a switch. Every Hop component inside starts using it.</p>
        <Code
          label="Copy SoundProvider snippet"
          code={`import { SoundProvider, useSoundSettings } from "@/components/ui/hop-sound";

<SoundProvider storageKey="sound" haptics>
  <App />
</SoundProvider>

// Anywhere: a speaker toggle
const { enabled, setEnabled } = useSoundSettings();`}
        />
      </Section>
      <Section title="Add your own sounds">
        <p className="mb-3">
          Pass <code>sounds</code> to the provider. A file replaces a sound everywhere, <code>false</code> mutes one, another
          name borrows that sound, and new names become sounds you can play yourself.
        </p>
        <Code
          label="Copy sounds override example"
          code={`<SoundProvider
  sounds={{
    paid: "/sounds/our-ding.mp3",   // your own file, in every component
    tick: false,                     // keypad stays silent
    success: "paid",                 // small wins get the coin too
    "cash-in": "/sounds/cash-in.mp3" // a brand-new sound
  }}
>`}
        />
        <p className="mt-3 mb-3">Play any of them from your own components:</p>
        <Code
          label="Copy useHopSound snippet"
          code={`const play = useHopSound();

<button onClick={() => { play("cash-in"); addMoney(); }}>Add money</button>`}
        />
        <p className="mt-3 mb-3">Change sounds for one part of the app only, or silence it:</p>
        <Code
          label="Copy SoundScope snippet"
          code={`import { SoundScope } from "@/components/ui/hop-sound";

<SoundScope muted>
  <LivePriceList />   {/* updates every second, so no sound */}
</SoundScope>

<SoundScope sounds={{ success: "paid" }}>
  <RewardsScreen />
</SoundScope>`}
        />
      </Section>
      <Section title="Rules we followed">
        <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-[var(--hop-muted)]">
          <li>Off by default. Sound on a website should be something people choose.</li>
          <li>The more often a sound plays, the shorter and quieter it is. A keypad tick is about 45 ms; only a payment gets a full second.</li>
          <li>One meaning per sound. Wrong is always the same two notes, wherever it happens.</li>
          <li>Passcode digits all share one note, so the sound never gives a passcode away.</li>
          <li>Nothing on hover and nothing on page scroll. Scroll-like feedback lives where you scrub a value: the chart, the slider and reordering rows.</li>
          <li>No buzzers or alarms, even for failure. Money is stressful enough.</li>
          <li>Levels are balanced so paid is the loudest and scrubbing notches the quietest.</li>
          <li>On Android, haptics can pair with the sounds. Pass haptics to the provider.</li>
          <li>Pass onPlay to the provider to hear about every sound that plays, for analytics, tests or your own haptics.</li>
          <li>Shift every built-in sound up or down with the tune prop to fit your brand.</li>
        </ul>
      </Section>
    </>
  );
}

function RequestFlows() {
  return (
    <>
      <PageHead title="Request a flow" summary="Hop is free. Tell us which complete flows you'd use, and whether a paid version would interest you." />
      <FlowsInterest />
    </>
  );
}

function Principles() {
  const ideas = [
    { name: "Simplicity", body: "Show one decision at a time. The interface reveals more only when the person asks for it." },
    { name: "Fluidity", body: "Nothing appears or vanishes instantly. Every change moves, so people can follow where things went." },
    { name: "Delight", body: "Save the surprises for rare moments: a payment sent, a goal reached. Everyday actions stay quick." },
  ];
  return (
    <>
      <PageHead title="Principles" summary="Three ideas behind every component, each built on the one before." />
      <p className="mb-10 text-[var(--hop-muted)]">
        Inspired by Benji Taylor's essay "Family Values" on how the Family wallet made something complex feel welcoming.
      </p>
      {ideas.map((idea, n) => (
        <Section key={idea.name} title={`${n + 1}. ${idea.name}`}>
          <p>{idea.body}</p>
        </Section>
      ))}
    </>
  );
}

function ComponentPage({ doc }: { doc: ComponentDoc }) {
  const { Preview } = doc;
  return (
    <>
      <PageHead title={doc.name} summary={doc.summary} />
      <Section title="Preview">
        <Stage caption={doc.caption}>
          <Preview />
        </Stage>
      </Section>
      {GUIDANCE[doc.id] && (
        <Section title="When to use">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-[var(--hop-surface)] p-4 ring-1 ring-[var(--hop-line)]">
              <p className="font-medium text-[var(--hop-ink)]">Use it for</p>
              <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 marker:text-[var(--hop-muted)]">
                {GUIDANCE[doc.id].use.map((u) => (
                  <li key={u}>{u}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg bg-[var(--hop-surface)] p-4 ring-1 ring-[var(--hop-line)]">
              <p className="font-medium text-[var(--hop-ink)]">Reach for something else</p>
              <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 marker:text-[var(--hop-muted)]">
                {GUIDANCE[doc.id].avoid.map((u) => (
                  <li key={u}>{u}</li>
                ))}
              </ul>
            </div>
          </div>
        </Section>
      )}
      <Section title="Install">
        <Code code={`npx hop-ui add ${doc.id}`} label={`Copy ${doc.name} install command`} />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] text-[var(--hop-muted)]">
            Adds <code>components/ui/{doc.file}</code>, its dependencies and the colour tokens. With shadcn:{" "}
            <code>npx shadcn@latest add {RAW_REGISTRY}/{doc.id}.json</code>
          </p>
          <PromptButton doc={doc} />
        </div>
      </Section>
      <Section title="Usage">
        <Code code={doc.usage} label={`Copy ${doc.name} usage`} />
      </Section>
      {doc.sounds && doc.sounds.length > 0 && (
        <Section title="Sounds">
          <ul className="overflow-hidden rounded-lg bg-[var(--hop-surface)] ring-1 ring-[var(--hop-line)]">
            {doc.sounds.map((u, i) => (
              <li key={u.event} className={`flex items-center gap-3 px-3.5 py-2.5 ${i ? "border-t border-[var(--hop-line)]" : ""}`}>
                <PlayButton name={u.sound} arg={u.arg} label={`Play ${u.sound}: ${u.event}`} />
                <span className="min-w-0 flex-1 text-[13px]">{u.event}</span>
                <code className="text-[12px] text-[var(--hop-muted)]">{u.sound}</code>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[13px] text-[var(--hop-muted)]">
            Plays when a SoundProvider is on. Swap or mute any of these on the <a href="#sounds" className="underline underline-offset-2">Sounds</a> page.
          </p>
        </Section>
      )}
      <Section title="Props">
        {/* A table when there's room; stacked cards in a narrow column. */}
        <div className="@container">
          <div className="overflow-hidden rounded-lg bg-[var(--hop-surface)] ring-1 ring-[var(--hop-line)] @max-[30rem]:hidden">
            <table className="w-full text-left text-[13px]">
              <caption className="sr-only">{doc.name} props</caption>
              <thead className="text-[12px] text-[var(--hop-muted)]">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">Prop</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Type</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Default</th>
                </tr>
              </thead>
              <tbody>
                {doc.props.map((p) => (
                  <tr key={p.name} className="border-t border-[var(--hop-line)] align-top">
                    <th scope="row" className="px-4 py-3 font-normal">
                      <code className="font-medium text-[var(--hop-ink)]">{p.name}</code>
                      <p className="mt-0.5 text-[12px] leading-[18px] text-[var(--hop-muted)]">{p.description}</p>
                    </th>
                    <td className="px-4 py-3">
                      <code className="text-[12px] [overflow-wrap:anywhere] text-[var(--hop-ink)]/75">{p.type}</code>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-[12px] text-[var(--hop-muted)]">{p.default ?? "required"}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="hidden flex-col gap-2 @max-[30rem]:flex" aria-label={`${doc.name} props`}>
            {doc.props.map((p) => (
              <li key={p.name} className="rounded-lg bg-[var(--hop-surface)] px-4 py-3 text-[13px] ring-1 ring-[var(--hop-line)]">
                <code className="font-medium text-[var(--hop-ink)]">{p.name}</code>
                <p className="mt-0.5 text-[12px] leading-[18px] text-[var(--hop-muted)]">{p.description}</p>
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[12px]">
                  <dt className="text-[var(--hop-muted)]">Type</dt>
                  <dd>
                    <code className="[overflow-wrap:anywhere] text-[var(--hop-ink)]/75">{p.type}</code>
                  </dd>
                  <dt className="text-[var(--hop-muted)]">Default</dt>
                  <dd>
                    <code className="text-[var(--hop-muted)]">{p.default ?? "required"}</code>
                  </dd>
                </dl>
              </li>
            ))}
          </ul>
        </div>
      </Section>
      <Section title="Notes">
        <ul className="flex list-disc flex-col gap-0.5 pl-5 marker:text-[var(--hop-muted)]">
          {doc.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </Section>
      <Section title="Source">
        <div className="flex items-center justify-between gap-3 rounded-lg bg-[var(--hop-surface)] p-2 pl-4 ring-1 ring-[var(--hop-line)]">
          <div>
            <p className="font-medium text-[var(--hop-ink)]"><code>{doc.file}</code></p>
            <p className="text-[12px] text-[var(--hop-muted)]">
              {doc.source.split("\n").length} lines. Paste into components/ui.
            </p>
          </div>
          <CopyButton value={doc.source} label={`Copy ${doc.file} source`} />
        </div>
      </Section>
    </>
  );
}

function PrevNext({ prev, next }: { prev?: Page; next?: Page }) {
  return (
    <nav aria-label="Pages" className="mt-14 flex justify-between gap-4 border-t border-[var(--hop-line)] pt-5 text-[13px]">
      {prev ? (
        <a href={`#${prev.id}`} className="flex items-center gap-1.5 text-[var(--hop-muted)] hover:text-[var(--hop-body)]">
          <ArrowLeft className="size-4" aria-hidden /> {prev.name}
        </a>
      ) : (
        <span />
      )}
      {next && (
        <a href={`#${next.id}`} className="flex items-center gap-1.5 text-[var(--hop-accent-text)] hover:underline underline-offset-2">
          {next.name} <ArrowRight className="size-4" aria-hidden />
        </a>
      )}
    </nav>
  );
}

function promptFor(doc: ComponentDoc) {
  return `Add the ${doc.name} component from Hop UI (free React motion components, ${SITE}) to this project.

1. Run: npx shadcn@latest add ${RAW_REGISTRY}/${doc.id}.json
   It adds components/ui/${doc.file}, the components it builds on, and the --hop-* CSS variables.
   It needs motion and lucide-react; install them if the project doesn't have them.
2. Make sure the app is wrapped once in <MotionConfig reducedMotion="user"> from motion/react.
3. Use it like this:

${doc.usage}

Keep its spring motion, labels and accessibility attributes as they are.`;
}

const OPEN_IN = [
  { name: "Claude", url: (p: string) => `https://claude.ai/new?q=${encodeURIComponent(p)}` },
  { name: "ChatGPT", url: (p: string) => `https://chatgpt.com/?q=${encodeURIComponent(p)}` },
  { name: "Cursor", url: (p: string) => `https://cursor.com/link/prompt?text=${encodeURIComponent(p)}` },
  { name: "v0", url: (p: string) => `https://v0.dev/chat?q=${encodeURIComponent(p)}` },
];

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const t = document.createElement("textarea");
    t.value = text;
    document.body.appendChild(t);
    t.select();
    document.execCommand("copy");
    t.remove();
  }
}

/** Copies a ready-made prompt for a coding agent, or opens it in one. */
function PromptButton({ doc }: { doc: ComponentDoc }) {
  const [done, setDone] = useState(false);
  const menuId = `open-in-${doc.id}`;
  const btn =
    "inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--hop-surface)] px-2.5 text-[13px] text-[var(--hop-body)] ring-1 ring-[var(--hop-line)] outline-none hover:bg-[var(--hop-mist)] focus-visible:ring-2 focus-visible:ring-[var(--hop-accent)]/50";
  async function copy() {
    await copyText(promptFor(doc));
    setDone(true);
    window.setTimeout(() => setDone(false), 1600);
  }
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={copy} className={btn}>
        {done ? <Check className="size-3.5 text-[var(--hop-success)]" aria-hidden /> : <MessageSquareText className="size-3.5" aria-hidden />}
        {done ? "Prompt copied" : "Copy prompt"}
      </button>
      <button
        type="button"
        {...({ popovertarget: menuId } as Record<string, string>)}
        onClick={(e) => {
          // Place the menu under the button; works without CSS anchor positioning.
          const r = e.currentTarget.getBoundingClientRect();
          const m = document.getElementById(menuId);
          if (m) {
            m.style.top = `${r.bottom + 6}px`;
            m.style.left = `${Math.max(8, r.right - 176)}px`;
          }
        }}
        className={btn}
        aria-label={`Open in an AI tool, with the ${doc.name} prompt`}
      >
        Open in <ChevronDown className="size-3.5" aria-hidden />
      </button>
      <div
        id={menuId}
        {...({ popover: "auto" } as Record<string, string>)}
        className="fixed m-0 w-44 rounded-lg bg-[var(--hop-surface)] p-1 text-[13px] shadow-[0_8px_30px_-8px_rgba(17,17,17,0.25)] ring-1 ring-[var(--hop-line)] [inset:auto]"
      >
        <p className="px-2 pt-1 pb-1.5 text-[11px] text-[var(--hop-muted)]">Opens with the prompt filled in. It's also copied, in case a tool doesn't fill it.</p>
        {OPEN_IN.map((t) => (
          <a
            key={t.name}
            href={t.url(promptFor(doc))}
            target="_blank"
            rel="noreferrer"
            onClick={() => {
              copyText(promptFor(doc));
              document.getElementById(menuId)?.hidePopover?.();
            }}
            className="flex h-8 items-center justify-between rounded-md px-2 text-[var(--hop-ink)] outline-none hover:bg-[var(--hop-mist)] focus-visible:bg-[var(--hop-mist)]"
          >
            {t.name} <ArrowUpRight className="size-3.5 text-[var(--hop-muted)]" aria-hidden />
          </a>
        ))}
      </div>
    </div>
  );
}
