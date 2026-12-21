#!/usr/bin/env node
// hop-ui: add Hop UI components to your project.
//
//   npx hop-ui list
//   npx hop-ui add step-tray action-button
//   npx hop-ui add --all
//   npx hop-ui init            (colour tokens + dependencies only)
//
// It reads the Hop registry (the same JSON the shadcn CLI understands), writes
// each component's source into your components folder, installs motion and
// lucide-react with your package manager, and adds the --hop-* colour tokens
// to your global CSS. No dependencies; needs Node 18+.

import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname, resolve, basename } from "node:path";
import { spawnSync } from "node:child_process";

const DEFAULT_REGISTRY = "https://hop-ui.pages.dev/r";
const VERSION = "0.1.0";

// ---------- tiny helpers ----------

const tty = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : String(s));
const dim = paint(2);
const bold = paint(1);
const green = paint(32);
const red = paint(31);
const blue = paint(34);

const log = (...a) => console.log(...a);
const fail = (msg) => {
  console.error(`${red("✕")} ${msg}`);
  process.exit(1);
};

function parseArgs(argv) {
  const args = { _: [], flags: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const [k, v] = a.slice(2).split("=");
      if (v !== undefined) args.flags[k] = v;
      else if (["registry", "dir", "css", "cwd"].includes(k)) args.flags[k] = argv[++i];
      else args.flags[k] = true;
    } else if (a === "-y") args.flags.yes = true;
    else if (a === "-h") args.flags.help = true;
    else if (a === "-v") args.flags.version = true;
    else args._.push(a);
  }
  return args;
}

/** Reads a registry file from a URL or a local folder (handy for testing). */
async function load(registry, file) {
  if (/^https?:\/\//.test(registry)) {
    const res = await fetch(`${registry.replace(/\/$/, "")}/${file}`);
    if (res.status === 404) return null;
    if (!res.ok) fail(`Couldn't reach the registry (${res.status}). Check your connection or --registry.`);
    return res.json();
  }
  const path = resolve(registry, file);
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
}

// ---------- project detection ----------

function detectPackageManager(cwd) {
  if (existsSync(join(cwd, "bun.lockb")) || existsSync(join(cwd, "bun.lock"))) return "bun";
  if (existsSync(join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(join(cwd, "yarn.lock"))) return "yarn";
  return "npm";
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

/** Where components go: --dir, then components.json's ui alias, then src/components/ui or components/ui. */
function detectComponentsDir(cwd, flagDir) {
  if (flagDir) return resolve(cwd, flagDir);
  const hasSrc = existsSync(join(cwd, "src"));
  const cfg = readJson(join(cwd, "components.json"));
  const alias = cfg?.aliases?.ui ?? (cfg?.aliases?.components ? `${cfg.aliases.components}/ui` : null);
  if (alias && alias.startsWith("@/")) return join(cwd, hasSrc ? "src" : "", alias.slice(2));
  return join(cwd, hasSrc ? "src/components/ui" : "components/ui");
}

/** The global stylesheet: --css, then components.json, then the usual suspects. */
function detectCss(cwd, flagCss) {
  if (flagCss) return resolve(cwd, flagCss);
  const cfg = readJson(join(cwd, "components.json"));
  const candidates = [
    cfg?.tailwind?.css,
    "src/index.css",
    "src/styles.css",
    "src/app/globals.css",
    "app/globals.css",
    "src/styles/globals.css",
    "styles/globals.css",
    "src/global.css",
  ].filter(Boolean);
  for (const c of candidates) if (existsSync(join(cwd, c))) return join(cwd, c);
  return null;
}

// ---------- actions ----------

function addTokens(cssPath, vars, dark = {}) {
  if (!cssPath) {
    log(`${blue("!")} No global CSS found. Add these to it yourself, or pass --css path/to/globals.css:`);
    log(dim(tokenBlock(vars)));
    return;
  }
  let css = readFileSync(cssPath, "utf8");
  const missing = Object.entries(vars).filter(([k]) => !css.includes(`--${k}:`));
  const needDark = Object.keys(dark).length && !css.includes(DARK_MARK);
  if (!missing.length && !needDark) return log(`${dim("·")} Colour tokens already in ${rel(cssPath)}`);
  if (missing.length) css = `${css.replace(/\s*$/, "\n")}\n${tokenBlock(Object.fromEntries(missing))}`;
  if (needDark) css = `${css.replace(/\s*$/, "\n")}\n${tokenBlock(dark, ".dark", DARK_MARK)}`;
  writeFileSync(cssPath, css);
  log(`${green("✓")} Added ${missing.length} colour tokens${needDark ? " and dark mode values (.dark)" : ""} to ${rel(cssPath)}`);
}

const DARK_MARK = "/* Hop UI dark tokens */";

const tokenBlock = (vars, selector = ":root", mark = "/* Hop UI colour tokens */") =>
  `${mark}\n${selector} {\n${Object.entries(vars)
    .map(([k, v]) => `  --${k}: ${v};`)
    .join("\n")}\n}\n`;

function install(cwd, deps, skip) {
  const pkg = readJson(join(cwd, "package.json"));
  const have = { ...pkg?.dependencies, ...pkg?.devDependencies };
  const need = [...deps].filter((d) => !have[d]);
  if (!need.length) return log(`${dim("·")} motion and lucide-react already installed`);
  const pm = detectPackageManager(cwd);
  const cmd = pm === "npm" ? ["install", ...need] : ["add", ...need];
  if (skip || !pkg) {
    log(`${blue("!")} Install these yourself: ${bold(`${pm} ${cmd.join(" ")}`)}`);
    return;
  }
  log(dim(`  ${pm} ${cmd.join(" ")}`));
  const r = spawnSync(pm, cmd, { cwd, stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) fail(`${pm} couldn't install ${need.join(", ")}. Run it yourself, then try again.`);
  log(`${green("✓")} Installed ${need.join(", ")}`);
}

const rel = (p) => p.replace(process.cwd() + "/", "");

/** Resolves names plus their registry dependencies, in install order. */
async function resolveItems(registry, names) {
  const seen = new Map();
  async function visit(name) {
    if (seen.has(name)) return;
    const item = await load(registry, `${name}.json`);
    if (!item) {
      const index = await load(registry, "registry.json");
      const known = index?.items?.map((i) => i.name).join(", ") ?? "";
      fail(`There's no component called "${name}".${known ? `\n  Available: ${known}` : ""}`);
    }
    for (const dep of item.registryDependencies ?? []) await visit(basename(dep).replace(/\.json$/, ""));
    seen.set(name, item);
  }
  for (const n of names) await visit(n);
  return [...seen.values()];
}

async function add(names, flags) {
  const cwd = resolve(flags.cwd ?? process.cwd());
  const registry = flags.registry ?? process.env.HOP_REGISTRY ?? DEFAULT_REGISTRY;

  if (flags.all) {
    const index = await load(registry, "registry.json");
    names = index?.items?.map((i) => i.name) ?? [];
  }
  if (!names.length) fail("Name at least one component, e.g. npx hop-ui add step-tray. Run npx hop-ui list to see them all.");

  const items = await resolveItems(registry, names);
  const dir = detectComponentsDir(cwd, flags.dir);
  mkdirSync(dir, { recursive: true });

  const deps = new Set();
  const vars = {};
  const dark = {};
  for (const item of items) {
    for (const d of item.dependencies ?? []) deps.add(d);
    Object.assign(vars, item.cssVars?.light ?? {});
    Object.assign(dark, item.cssVars?.dark ?? {});
    for (const f of item.files ?? []) {
      const target = join(dir, basename(f.path));
      if (existsSync(target) && !flags.overwrite) {
        log(`${dim("·")} Kept your ${rel(target)} (use --overwrite to replace it)`);
        continue;
      }
      writeFileSync(target, f.content);
      log(`${green("✓")} ${item.title ?? item.name} → ${rel(target)}`);
    }
  }

  install(cwd, deps, flags["no-install"]);
  addTokens(detectCss(cwd, flags.css), vars, dark);
  log(`\n${bold("Done.")} Import from ${dim(`"@/components/ui/${items[items.length - 1].name}"`)} and wrap your app in ${dim('<MotionConfig reducedMotion="user">')}.`);
}

async function init(flags) {
  const cwd = resolve(flags.cwd ?? process.cwd());
  const registry = flags.registry ?? process.env.HOP_REGISTRY ?? DEFAULT_REGISTRY;
  const index = await load(registry, "registry.json");
  const first = index?.items?.[0];
  install(cwd, new Set(first?.dependencies ?? ["motion", "lucide-react"]), flags["no-install"]);
  addTokens(detectCss(cwd, flags.css), first?.cssVars?.light ?? {}, first?.cssVars?.dark ?? {});
  log(`\n${bold("Ready.")} Add components with ${dim("npx hop-ui add <name>")}.`);
}

async function list(flags) {
  const registry = flags.registry ?? process.env.HOP_REGISTRY ?? DEFAULT_REGISTRY;
  const index = await load(registry, "registry.json");
  if (!index) fail("Couldn't read the component list.");
  const width = Math.max(...index.items.map((i) => i.name.length));
  log(bold(`Hop UI, ${index.items.length} components\n`));
  for (const i of index.items) log(`  ${i.name.padEnd(width)}  ${dim(i.description ?? "")}`);
  log(`\nAdd one with ${dim("npx hop-ui add <name>")}`);
}

const HELP = `${bold("hop-ui")} ${dim(VERSION)}  Add Hop UI components to your project.

  ${bold("npx hop-ui list")}                 Show every component
  ${bold("npx hop-ui add")} <name...>        Add components (and anything they need)
  ${bold("npx hop-ui add --all")}            Add everything
  ${bold("npx hop-ui init")}                 Only install dependencies and colour tokens

Options
  --dir <path>       Components folder (default: components.json alias, or src/components/ui)
  --css <path>       Global stylesheet for the colour tokens
  --overwrite        Replace files that already exist
  --no-install       Print the install command instead of running it
  --registry <url>   Use another registry (also HOP_REGISTRY)

Already use shadcn? This works too: npx shadcn@latest add https://hop-ui.pages.dev/r/<name>.json`;

const { _: [cmd, ...rest], flags } = parseArgs(process.argv.slice(2));
if (flags.version) log(VERSION);
else if (flags.help || !cmd) log(HELP);
else if (cmd === "add") await add(rest, flags);
else if (cmd === "list" || cmd === "ls") await list(flags);
else if (cmd === "init") await init(flags);
else fail(`Unknown command "${cmd}". Run npx hop-ui --help.`);
