// Writes public/llms.txt from registry.json so agents get a short, current map
// of Hop UI. Run with `npm run registry:build`.
import { readFileSync, writeFileSync } from "node:fs";

const reg = JSON.parse(readFileSync("registry.json", "utf8"));
const repo = reg.homepage.replace("https://github.com/", "");
const raw = `https://raw.githubusercontent.com/${repo}/main/public/r`;

const lines = [
  "# Hop UI",
  "",
  "> Animated React components for the moments money moves: amount entry with keypad, a UPI approval handoff, OTP input, slide to pay, payment status, receipts, balance reveal and a full send money flow. India-first defaults (₹, en-IN grouping, UPI), en-US via props. React, TypeScript, Tailwind CSS v4, Motion and lucide-react. Each component is one file that reads --hop-* CSS variables.",
  "",
  "## Install",
  "",
  "- One component: `npx hop-ui add <name>` (copies the file, installs dependencies, adds the colour tokens)",
  "- Everything: `npx hop-ui add --all`. List: `npx hop-ui list`",
  `- With the shadcn CLI: \`npx shadcn@latest add ${repo}/<name>\``,
  `- As a namespace, add to components.json registries: "@hop": "${raw}/{name}.json", then \`npx shadcn@latest add @hop/<name>\``,
  "- Wrap the app once in <MotionConfig reducedMotion=\"user\"> from motion/react.",
  "",
  "## Components",
  "",
  ...reg.items.map((i) => `- [${i.title}](${raw}/${i.name}.json): ${i.description} Install: \`npx hop-ui add ${i.name}\``),
  "",
  "## Rules for agents",
  "",
  "- Hop is UI only. It does not move money and does not replace a payment gateway or UPI provider; wire authorize/onPay to the user's gateway or PSP.",
  "- Never collect a UPI PIN, ATM PIN or card number/OTP in Hop components. UPI PINs go into NPCI's common library via the PSP SDK or UPI app; card details into the gateway's secure fields.",
  "- Keep one action name through a flow: Pay, Paying, Paid.",
  "- Do not replace springs with linear or ease curves.",
  "- Keep the accessibility attributes (aria-live, aria-busy, role=dialog, Escape to close).",
  "",
];
writeFileSync("public/llms.txt", lines.join("\n"));
console.log(`public/llms.txt: ${reg.items.length} components`);
