import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Gift, Repeat, Rocket, Star, UserPlus, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { SegmentedTabs, TabSwap } from "../components/ui/segmented-tabs";
import { StatusPill } from "../components/ui/status-pill";
import { ScrubChart } from "../components/ui/scrub-chart";
import { SwipeButton } from "../components/ui/swipe-button";
import { WaitlistInput } from "../components/ui/waitlist-input";
import { ReorderList } from "../components/ui/reorder-list";
import { AmountInput } from "../components/ui/amount-input";
import { OtpInput } from "../components/ui/otp-input";
import { PaymentReceipt } from "../components/ui/payment-receipt";
import { BalanceReveal } from "../components/ui/balance-reveal";
import { SendMoneyFlow } from "../components/ui/send-money-flow";
import { ActionButton } from "../components/ui/action-button";
import { NumberTicker } from "../components/ui/number-ticker";
import { CopyButton } from "../components/ui/copy-button";
import { useToast } from "../components/ui/toast-stack";
import { ExpandCardList } from "../components/ui/expand-card";
import { StepTray } from "../components/ui/step-tray";
import { PricingToggle } from "../components/ui/pricing-toggle";
import { PaymentApproval } from "../components/ui/payment-approval";
import { PaymentPicker, type PaymentMethod } from "../components/ui/payment-picker";
import { CardStack, type SavedCard } from "../components/ui/card-stack";
import { AutopayList, type Mandate } from "../components/ui/autopay-list";
import { QuickActions } from "../components/ui/quick-actions";
import { CheckoutFlow } from "../components/ui/checkout-flow";
import { UpgradeFlow } from "../components/ui/upgrade-flow";
import { WalletHome } from "../components/ui/wallet-home";
import { SplitBill } from "../components/ui/split-bill";
import { SavingsGoal } from "../components/ui/savings-goal";
import { TransactionFeed, type Transaction } from "../components/ui/transaction-feed";
import { Building2, Download as DownloadIcon, Flag, Share2, Users, Coffee, CreditCard, Dumbbell, Music, Plane, ShoppingBag, Smartphone, Sparkles, Tv, Zap } from "lucide-react";

// Small product previews that host each live component on its docs page.

const fakeWork = (ms = 1400, fail = false) =>
  new Promise((res, rej) => setTimeout(fail ? rej : res, ms));

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** A product surface: a white panel that runs off the bottom of its stage. */
function Surface({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative mx-auto w-full max-w-[420px] rounded-[18px] bg-[var(--hop-surface)] p-5 ring-1 ring-[var(--hop-line)] shadow-[0_1px_2px_rgba(17,17,17,0.04),0_24px_48px_-28px_rgba(17,17,17,0.28)] ${className}`}
    >
      {children}
    </div>
  );
}

function SurfaceHead({ title, meta }: { title: string; meta?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <p className="font-medium text-[var(--hop-ink)]">{title}</p>
      {meta && <div className="text-[13px] text-[var(--hop-muted)]">{meta}</div>}
    </div>
  );
}

export function CheckoutPreview() {
  const [fail, setFail] = useState(false);
  const lines = [
    { label: "Hop UI, lifetime licence", value: 499 },
    { label: "GST (18%)", value: 90 },
  ];
  const total = lines.reduce((t, l) => t + l.value, 0);
  return (
    <Surface>
      <SurfaceHead title="Checkout" meta="Order #1042" />
      <dl className="flex flex-col gap-2 text-[15px]">
        {lines.map((l) => (
          <div key={l.label} className="flex justify-between gap-4">
            <dt className="text-[var(--hop-ink)]/70">{l.label}</dt>
            <dd className="tabular-nums">{inr(l.value)}</dd>
          </div>
        ))}
        <div className="mt-2 flex justify-between gap-4 border-t border-black/[0.06] pt-3 font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{inr(total)}</dd>
        </div>
      </dl>
      <div className="mt-5">
        <ActionButton
          label={`Pay ${inr(total)}`}
          loadingLabel="Paying"
          successLabel="Paid"
          errorLabel="Card declined"
          className="w-full"
          onAction={() => fakeWork(1500, fail)}
        />
      </div>
      <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 text-sm text-[var(--hop-muted)] select-none">
        <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="size-4 accent-[var(--hop-accent)]" />
        Decline the next payment
      </label>
    </Surface>
  );
}

export function WalletPreview() {
  const [balance, setBalance] = useState(48250);
  const [log, setLog] = useState<{ id: number; label: string; delta: number }[]>([
    { id: 0, label: "Salary from Northwind", delta: 92000 },
  ]);
  function change(delta: number, label: string) {
    setBalance((b) => Math.max(0, b + delta));
    setLog((l) => [{ id: Date.now(), label, delta }, ...l].slice(0, 2));
  }
  return (
    <Surface>
      <SurfaceHead title="Wallet" meta="Savings account" />
      <p className="text-sm text-[var(--hop-muted)]">Available balance</p>
      <NumberTicker value={balance} prefix="₹" locale="en-IN" className="mt-1 text-[44px] font-bold tracking-[-0.03em]" />
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => change(Math.round(Math.random() * 9000 + 1000), "Added from HDFC Bank")}
          className="flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--hop-ink)] text-sm font-semibold text-[var(--hop-on-ink)] outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
        >
          <ArrowDownLeft className="size-4" aria-hidden /> Add money
        </button>
        <button
          type="button"
          onClick={() => change(-Math.round(Math.random() * 3000 + 200), "Paid at Blinkit")}
          className="flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--hop-mist)] text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
        >
          <ArrowUpRight className="size-4" aria-hidden /> Spend
        </button>
      </div>
      <ul className="mt-5 flex flex-col gap-1 border-t border-black/[0.06] pt-3 text-sm">
        {log.map((l) => (
          <li key={l.id} className="flex justify-between gap-3 py-1">
            <span className="text-[var(--hop-ink)]/75">{l.label}</span>
            <span className={`font-semibold tabular-nums ${l.delta > 0 ? "text-[var(--hop-success-text,#0b7a4c)]" : ""}`}>
              {l.delta > 0 ? "+" : "−"}
              {inr(Math.abs(l.delta))}
            </span>
          </li>
        ))}
      </ul>
    </Surface>
  );
}

export function ActivityPreview() {
  return (
    <Surface className="min-h-[300px]">
      <SurfaceHead title="Activity" meta="This week" />
      <ExpandCardList
        items={[
          {
            id: "rent",
            title: "Rent for January",
            subtitle: "₹22,000 to Priya Homes",
            media: "🏠",
            details: <p>Paid on 1 Jan from your savings account. The receipt is in your email.</p>,
          },
          {
            id: "coffee",
            title: "Third Wave Coffee",
            subtitle: "₹340, Indiranagar",
            media: "☕",
            details: <p>Paid with UPI. Your fourth visit this month.</p>,
          },
          {
            id: "cab",
            title: "Airport cab",
            subtitle: "₹1,120, split with 2 friends",
            media: "🚕",
            details: <p>Each friend owes you ₹373. Send a reminder from the trip page.</p>,
          },
        ]}
      />
    </Surface>
  );
}

export function TransferPreview() {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(500);
  return (
    <Surface className="min-h-[400px] overflow-hidden">
      <SurfaceHead title="Good evening, Meera" />
      <p className="text-sm text-[var(--hop-muted)]">Recent</p>
      <div className="mt-3 flex gap-4">
        {[
          { n: "Rahul", c: "#4f5bff" },
          { n: "Aditi", c: "#12a66a" },
          { n: "Kiran", c: "#e08a2c" },
        ].map((p) => (
          <div key={p.n} className="flex flex-col items-center gap-1.5 text-sm">
            <span className="grid size-12 place-items-center rounded-full text-base font-semibold text-white" style={{ background: p.c }}>
              {p.n[0]}
            </span>
            {p.n}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--hop-ink)] font-semibold text-[var(--hop-on-ink)] outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
      >
        <Wallet className="size-4" aria-hidden /> Send money
      </button>
      <StepTray
        open={open}
        onClose={() => setOpen(false)}
        steps={[
          {
            title: "Who are you paying?",
            content: <p>Pick someone you've paid before, or search by name or UPI ID.</p>,
          },
          {
            title: "How much?",
            content: (
              <div className="flex flex-wrap gap-2 pt-1">
                {[200, 500, 1000, 2000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setAmount(v)}
                    aria-pressed={amount === v}
                    className={`h-10 rounded-full px-4 text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40 ${
                      amount === v ? "bg-[var(--hop-ink)] text-[var(--hop-on-ink)]" : "bg-[var(--hop-mist)] text-[var(--hop-ink)]"
                    }`}
                  >
                    {inr(v)}
                  </button>
                ))}
              </div>
            ),
          },
          {
            title: `Send ${inr(amount)} to Rahul?`,
            content: <p>It reaches Rahul's bank in a few seconds. You can't cancel once it's sent, so check the amount first.</p>,
          },
        ]}
        footer={({ next, isLast }) =>
          isLast ? (
            <ActionButton
              label={`Send ${inr(amount)}`}
              loadingLabel="Sending"
              successLabel="Sent"
              className="w-full"
              onAction={async () => {
                await fakeWork(1200);
                setTimeout(() => setOpen(false), 900);
              }}
            />
          ) : (
            <button
              type="button"
              onClick={next}
              className="h-12 w-full rounded-full bg-[var(--hop-ink)] font-semibold text-[var(--hop-on-ink)] outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
            >
              Continue
            </button>
          )
        }
      />
    </Surface>
  );
}

export function EventsPreview() {
  const { toast } = useToast();
  const events = [
    {
      label: "Receive a payment",
      icon: <ArrowDownLeft className="size-4" aria-hidden />,
      toast: { title: "Payment received", description: "₹1,200 from Aditi for dinner", icon: <CheckCircle2 className="size-5 text-[var(--hop-success)]" /> },
    },
    {
      label: "Finish a deploy",
      icon: <Rocket className="size-4" aria-hidden />,
      toast: { title: "Deploy finished", description: "hop-ui is live on production", icon: <Rocket className="size-5 text-[var(--hop-accent)]" /> },
    },
    {
      label: "Get a new follower",
      icon: <UserPlus className="size-4" aria-hidden />,
      toast: { title: "New follower", description: "@tdinh_me followed you", icon: <UserPlus className="size-5 text-[var(--hop-ink)]" /> },
    },
  ];
  return (
    <Surface>
      <SurfaceHead title="Try an event" meta="Toasts appear bottom right" />
      <ul className="flex flex-col gap-2">
        {events.map((e) => (
          <li key={e.label}>
            <button
              type="button"
              onClick={() => toast(e.toast)}
              className="flex w-full items-center gap-3 rounded-2xl bg-[var(--hop-mist)]/60 p-3 text-left font-medium outline-none hover:bg-[var(--hop-mist)] focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-[var(--hop-surface)]">{e.icon}</span>
              {e.label}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-[var(--hop-muted)]">Fire a few, then hover the stack to fan it out.</p>
    </Surface>
  );
}

export function ReferralPreview() {
  const invited = 2;
  return (
    <Surface>
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[var(--hop-mist)]">
          <Gift className="size-5" aria-hidden />
        </span>
        <div>
          <p className="font-semibold">Give ₹100, get ₹100</p>
          <p className="text-sm text-[var(--hop-muted)]">For every friend who makes their first payment.</p>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-[var(--hop-mist)]/60 p-2 pl-4">
        <div className="min-w-0">
          <p className="text-sm text-[var(--hop-muted)]">Your link</p>
          <p className="truncate font-semibold">hopui.dev/r/meera-7Q2X</p>
        </div>
        <CopyButton value="https://hopui.dev/r/meera-7Q2X" label="Copy referral link" className="bg-[var(--hop-surface)]" />
      </div>
      <div className="mt-5">
        <div className="flex justify-between text-sm">
          <span className="text-[var(--hop-ink)]/75">{invited} of 5 friends joined</span>
          <span className="font-semibold tabular-nums">{inr(invited * 100)} earned</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--hop-mist)]">
          <div className="h-full rounded-full bg-[var(--hop-ink)]" style={{ width: `${(invited / 5) * 100}%` }} />
        </div>
      </div>
    </Surface>
  );
}


/* ---------- Batch 2: inspired by Family and vibrant.design ---------- */

export function TabsPreview() {
  const tabs = [
    { value: "send", label: "Send", icon: <ArrowUpRight className="size-4" /> },
    { value: "receive", label: "Receive", icon: <ArrowDownLeft className="size-4" /> },
    { value: "swap", label: "Swap", icon: <Repeat className="size-4" /> },
  ] as const;
  type Tab = (typeof tabs)[number]["value"];
  const [tab, setTab] = useState<Tab>("send");
  const index = tabs.findIndex((t) => t.value === tab);
  const panels: Record<Tab, ReactNode> = {
    send: (
      <PanelRow title="Send to a UPI ID" detail="priya@okhdfc · last sent ₹1,200" />
    ),
    receive: <PanelRow title="Your UPI ID" detail="meera@okaxis · share or show QR" />,
    swap: <PanelRow title="Move between wallets" detail="Savings → Spending, instant" />,
  };
  return (
    <Surface>
      <SegmentedTabs tabs={[...tabs]} value={tab} onChange={setTab} label="Wallet actions" className="w-full" />
      <TabSwap index={index} className="mt-4">
        {panels[tab]}
      </TabSwap>
    </Surface>
  );
}

function PanelRow({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-2xl bg-[var(--hop-mist)] p-4">
      <p className="font-medium text-[var(--hop-ink)]">{title}</p>
      <p className="mt-0.5 text-[13px] text-[var(--hop-muted)]">{detail}</p>
    </div>
  );
}

export function StatusPreview() {
  const steps = [
    { label: "Ready", detail: "Send ₹2,000 to Kavya", tone: "neutral" },
    { label: "Simulating", detail: "Dry run before it leaves", tone: "working" },
    { label: "Analyzing", detail: "Checking the recipient", tone: "working" },
  ] as const;
  const [step, setStep] = useState(0);
  const [risky, setRisky] = useState(false);
  const running = step > 0 && step < 3;
  const end = risky
    ? { label: "Looks risky", detail: "New account, flagged by 3 people", tone: "danger" as const }
    : { label: "Safe to send", detail: "Known contact, no flags", tone: "success" as const };
  const s = step < 3 ? steps[step] : end;

  function run() {
    setStep(1);
    window.setTimeout(() => setStep(2), 1100);
    window.setTimeout(() => setStep(3), 2300);
  }

  return (
    <Surface className="flex flex-col items-center">
      <div className="flex h-16 items-center">
        <StatusPill label={s.label} detail={s.detail} tone={s.tone} />
      </div>
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={step === 3 ? () => setStep(0) : run}
          disabled={running}
          className="h-10 rounded-full bg-[var(--hop-mist)] px-4 text-sm font-medium text-[var(--hop-ink)] outline-none hover:bg-[var(--hop-ink)]/[0.07] focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40 disabled:opacity-50"
        >
          {step === 3 ? "Reset" : "Check payment"}
        </button>
      </div>
      <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-[var(--hop-muted)] select-none">
        <input type="checkbox" checked={risky} onChange={(e) => setRisky(e.target.checked)} className="size-4 accent-[var(--hop-accent)]" />
        Make the next check fail
      </label>
    </Surface>
  );
}

const portfolio = (() => {
  const out: { label: string; value: number }[] = [];
  let v = 182000;
  for (let d = 0; d < 30; d++) {
    v += Math.round(Math.sin(d * 0.7) * 2600 + Math.cos(d * 1.9) * 1500 + d * 180);
    const date = new Date(2026, 10, 21 + d);
    out.push({ label: date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }), value: v });
  }
  return out;
})();

export function ChartPreview() {
  return (
    <Surface>
      <SurfaceHead title="Portfolio" meta="Drag across the chart" />
      <ScrubChart data={portfolio} prefix="₹" locale="en-IN" restingLabel="Past 30 days" height={140} />
    </Surface>
  );
}

export function SwipePreview() {
  return (
    <Surface>
      <SurfaceHead title="Confirm transfer" meta="To Rahul Verma" />
      <div className="mb-5 flex items-baseline justify-between">
        <span className="text-[30px] font-semibold tracking-[-0.03em]">₹500</span>
        <span className="text-[13px] text-[var(--hop-muted)]">Fee ₹0</span>
      </div>
      <SwipeButton label="Slide to send ₹500" loadingLabel="Sending" successLabel="Sent" onConfirm={() => fakeWork(1300)} />
    </Surface>
  );
}

export function WaitlistPreview() {
  return (
    <Surface className="flex flex-col items-center text-center">
      <span className="mb-3 grid size-10 place-items-center rounded-xl bg-[var(--hop-mist)]">
        <Rocket className="size-5 text-[var(--hop-accent)]" />
      </span>
      <p className="font-semibold text-[var(--hop-ink)]">Hop Pro is on the way</p>
      <p className="mt-1 mb-5 text-[13px] text-[var(--hop-muted)]">Templates and full flows. Join to hear first.</p>
      <WaitlistInput onSubmit={() => fakeWork(1100)} />
    </Surface>
  );
}

const tokenSeed = [
  { id: "btc", name: "Bitcoin", symbol: "BTC", value: "₹58,40,210", color: "#f7931a" },
  { id: "eth", name: "Ethereum", symbol: "ETH", value: "₹2,61,880", color: "#627eea" },
  { id: "usdc", name: "USD Coin", symbol: "USDC", value: "₹84,500", color: "#2775ca" },
  { id: "sol", name: "Solana", symbol: "SOL", value: "₹12,940", color: "#14b8a6" },
];

export function ReorderPreview() {
  const [tokens, setTokens] = useState(tokenSeed);
  const [starred, setStarred] = useState<string[]>(["btc"]);
  return (
    <Surface>
      <SurfaceHead title="Your tokens" meta="Drag to reorder" />
      <ReorderList
        items={tokens}
        onReorder={setTokens}
        itemName="token"
        renderItem={(t) => {
          const on = starred.includes(t.id);
          return (
            <div className="flex items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: t.color }}>
                {t.symbol[0]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-medium">{t.name}</span>
                <span className="block text-[12px] text-[var(--hop-muted)]">{t.symbol}</span>
              </span>
              <span className="text-[14px] tabular-nums">{t.value}</span>
              <motion.button
                type="button"
                aria-label={on ? `Unstar ${t.name}` : `Star ${t.name}`}
                aria-pressed={on}
                whileTap={{ scale: 0.8 }}
                onClick={() => setStarred((s) => (on ? s.filter((x) => x !== t.id) : [...s, t.id]))}
                className="grid size-8 place-items-center rounded-full outline-none hover:bg-[var(--hop-ink)]/5 focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
              >
                <motion.span key={String(on)} initial={{ scale: on ? 0.4 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.6, duration: 0.4 }}>
                  <Star className={`size-4 ${on ? "fill-[#f5b400] text-[#f5b400]" : "text-[var(--hop-ink)]/30"}`} />
                </motion.span>
              </motion.button>
            </div>
          );
        }}
      />
    </Surface>
  );
}

/* ---------- Money kit ---------- */

export function AmountPreview() {
  const [value, setValue] = useState("");
  return (
    <Surface>
      <SurfaceHead title="Send money" meta="To Priya Sharma" />
      <AmountInput
        value={value}
        onChange={setValue}
        max={48250}
        quickAmounts={[100, 500, 2000]}
        hint="₹48,250 available"
      />
    </Surface>
  );
}

export function OtpPreview() {
  return (
    <Surface className="flex flex-col items-center text-center">
      <p className="font-semibold">Check your messages</p>
      <p className="mt-1 mb-5 text-[13px] text-[var(--hop-muted)]">We sent a 6-digit code to +91 98•••• 4210</p>
      <OtpInput onComplete={(code) => fakeWork(900).then(() => code === "123456")} />
    </Surface>
  );
}

export function ReceiptPreview() {
  const tabs = [
    { value: "success", label: "Paid" },
    { value: "pending", label: "Pending" },
    { value: "failed", label: "Failed" },
  ] as const;
  type S = (typeof tabs)[number]["value"];
  const [status, setStatus] = useState<S>("success");
  const [run, setRun] = useState(0);
  return (
    <Surface>
      <SegmentedTabs
        tabs={[...tabs]}
        value={status}
        onChange={(s) => {
          setStatus(s);
          setRun((r) => r + 1);
        }}
        label="Receipt state"
        className="mb-6 w-full"
      />
      <PaymentReceipt
        key={`${status}-${run}`}
        status={status}
        amount={2450}
        title={status === "success" ? "Paid to Kavya Iyer" : status === "pending" ? "Waiting on the bank" : "Payment didn't go through"}
        subtitle={status === "failed" ? "No money left your account." : "21 Dec, 7:42 pm"}
        rows={
          status === "failed"
            ? []
            : [
                { label: "UPI ID", value: "kavya@oksbi" },
                { label: "Reference", value: "435912087731", copy: "435912087731" },
              ]
        }
        actions={
          <button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            className="h-11 w-full rounded-full bg-[var(--hop-mist)] text-sm font-medium outline-none hover:bg-[var(--hop-ink)]/[0.07] focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
          >
            Replay
          </button>
        }
      />
    </Surface>
  );
}

export function BalancePreview() {
  return (
    <Surface>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-[13px] font-medium">
          <span className="grid size-7 place-items-center rounded-lg bg-[#004c8f] text-[10px] font-bold text-white">H</span>
          HDFC Bank ••4417
        </span>
        <span className="text-[12px] text-[var(--hop-muted)]">Savings</span>
      </div>
      <BalanceReveal amount={248250} autoHideAfter={8} className="mt-5" />
      <p className="mt-4 text-[12px] text-[var(--hop-muted)]">Hides itself again after 8 seconds.</p>
    </Surface>
  );
}

export function FlowPreview() {
  return (
    <Surface className="flex justify-center">
      <SendMoneyFlow
        recipient={{ name: "Priya Sharma", handle: "priya@okhdfc", color: "#6a46f5" }}
        balance={48250}
        fromAccount="HDFC ••4417"
        // In a real app: open your PSP SDK's UPI PIN screen or a UPI intent here.
        authorize={(amount) => fakeWork(2200).then(() => amount !== 7)}
        onPay={(amount) =>
          fakeWork(600).then(() => {
            if (amount === 13) throw new Error("declined");
            return { reference: String(4359e8 + Math.floor(Math.random() * 1e8)) };
          })
        }
      />
    </Surface>
  );
}

export function PricingPreview() {
  const [period, setPeriod] = useState<"monthly" | "yearly">("monthly");
  const yearly = period === "yearly";
  const plans = [
    { name: "Starter", month: 0, year: 0, note: "For side projects" },
    { name: "Pro", month: 499, year: 399, note: "For teams that ship weekly" },
  ];
  return (
    <Surface>
      <div className="flex flex-col items-center">
        <PricingToggle value={period} onChange={setPeriod} badge="Save 20%" />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {plans.map((p) => (
          <div key={p.name} className={`rounded-xl p-4 ring-1 ${p.month ? "ring-[var(--hop-ink)]" : "ring-[var(--hop-line)]"}`}>
            <p className="text-[13px] font-medium text-[var(--hop-ink)]">{p.name}</p>
            <p className="mt-2 flex items-baseline gap-1">
              <NumberTicker value={yearly ? p.year : p.month} prefix="₹" className="text-[26px] leading-none font-semibold tracking-[-0.03em] text-[var(--hop-ink)]" />
              <span className="text-[12px] text-[var(--hop-muted)]">/mo</span>
            </p>
            <p className="mt-2 min-h-[18px] text-[12px] leading-[18px] text-[var(--hop-muted)]">
              {p.month ? (yearly ? `Billed ${inr(p.year * 12)} a year` : "Billed monthly") : p.note}
            </p>
          </div>
        ))}
      </div>
    </Surface>
  );
}

export function SavingsPreview() {
  const [saved, setSaved] = useState(35000);
  const goal = 50000;
  return (
    <Surface>
      <SurfaceHead title="Goals" meta="Auto-save on" />
      <SavingsGoal saved={saved} goal={goal} label="Goa trip in March" />
      <div className="mt-5 flex justify-center gap-2">
        {[2500, 5000].map((n) => (
          <motion.button
            key={n}
            type="button"
            whileTap={{ scale: 0.96 }}
            disabled={saved >= goal}
            onClick={() => setSaved((s) => Math.min(goal, s + n))}
            className="h-10 rounded-full bg-[var(--hop-ink)] px-4 text-[13px] font-medium text-[var(--hop-on-ink)] outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40 disabled:bg-[var(--hop-mist)] disabled:text-[var(--hop-muted)]"
          >
            Add {inr(n)}
          </motion.button>
        ))}
        <button
          type="button"
          onClick={() => setSaved(35000)}
          className="h-10 rounded-full px-4 text-[13px] font-medium text-[var(--hop-ink)] outline-none hover:bg-[var(--hop-mist)] focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
        >
          Reset
        </button>
      </div>
    </Surface>
  );
}

const FEED_SEED: Transaction[] = [
  { id: "t3", title: "Third Wave Coffee", subtitle: "Today, Indiranagar", amount: -340, icon: <Coffee className="size-4" /> },
  { id: "t2", title: "Rent for December", subtitle: "1 Dec, Priya Homes", amount: -22000, icon: <Wallet className="size-4" /> },
  { id: "t1", title: "Salary", subtitle: "30 Nov, Acme Labs", amount: 85000, icon: <ArrowDownLeft className="size-4" /> },
];
const FEED_NEXT: Omit<Transaction, "id">[] = [
  { title: "Aditi Rao", subtitle: "Just now, for dinner", amount: 1200 },
  { title: "BESCOM", subtitle: "Just now, electricity", amount: -1860, icon: <Zap className="size-4" /> },
  { title: "Rahul Verma", subtitle: "Just now, cab split", amount: 450 },
  { title: "Myntra", subtitle: "Just now, order #4417", amount: -2499, icon: <ShoppingBag className="size-4" /> },
  { title: "IndiGo", subtitle: "Just now, refund", amount: 3150, icon: <Plane className="size-4" /> },
];

export function FeedPreview() {
  const [items, setItems] = useState(FEED_SEED);
  const [n, setN] = useState(0);
  return (
    <Surface>
      <SurfaceHead
        title="Activity"
        meta={
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              const next = FEED_NEXT[n % FEED_NEXT.length];
              setItems((list) => [{ ...next, id: `n${n}` }, ...list]);
              setN(n + 1);
            }}
            className="h-8 rounded-full bg-[var(--hop-ink)] px-3 text-[12px] font-medium text-[var(--hop-on-ink)] outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
          >
            New payment
          </motion.button>
        }
      />
      <TransactionFeed items={items} max={4} />
    </Surface>
  );
}

export function ApprovalPreview() {
  const [key, setKey] = useState(0);
  return (
    <Surface>
      <SurfaceHead
        title="Shopping agent"
        meta={
          <button
            type="button"
            onClick={() => setKey((k) => k + 1)}
            className="h-8 rounded-full px-3 text-[12px] font-medium text-[var(--hop-ink)] outline-none hover:bg-[var(--hop-mist)] focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
          >
            Reset
          </button>
        }
      />
      <p className="mb-3 w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-[var(--hop-mist)] px-3 py-2 text-[13px] text-[var(--hop-body)]">
        Your weekly groceries are in the cart. I need your OK to pay.
      </p>
      <PaymentApproval
        key={key}
        requester={{ name: "Shopping agent", note: "Asked just now", icon: <Sparkles className="size-4" /> }}
        payee={{ name: "Mango Mart", note: "mangomart@axl", icon: <ShoppingBag className="size-5" /> }}
        amount={1299}
        reason="Weekly groceries, same as last time plus coffee beans."
        details={[
          { label: "Items", value: "14" },
          { label: "Deliver to", value: "Home, Indiranagar" },
        ]}
        limitNote="Over your ₹1,000 auto-pay limit, so it's asking you."
        limitTone="over"
        expiresIn={300}
        // In a real app: open your gateway or UPI approval here.
        onApprove={() => fakeWork(1300)}
      />
    </Surface>
  );
}

const Mono = ({ t, bg, fg = "#fff" }: { t: string; bg: string; fg?: string }) => (
  <span className="grid size-full place-items-center text-[12px] font-bold" style={{ background: bg, color: fg }} aria-hidden>
    {t}
  </span>
);

const METHODS: PaymentMethod[] = [
  { id: "phonepe", kind: "upi", title: "PhonePe", subtitle: "meera@ybl", tag: "Last used", icon: <Mono t="P" bg="var(--hop-mist)" fg="var(--hop-ink)" />, detail: "PhonePe opens next. Approve ₹1,299 there with your UPI PIN." },
  { id: "gpay", kind: "upi", title: "Google Pay", subtitle: "meera@okhdfcbank", icon: <Mono t="G" bg="var(--hop-mist)" fg="var(--hop-ink)" />, detail: "Google Pay opens next. Approve ₹1,299 there with your UPI PIN." },
  { id: "upi-id", kind: "upi", title: "Another UPI ID", subtitle: "We'll send a request to it", icon: <Smartphone className="size-4" />, detail: "Enter your UPI ID on the next screen. The request expires in 5 minutes." },
  { id: "hdfc", kind: "card", title: "HDFC Millennia •• 4417", subtitle: "Visa, expires 08/28", icon: <CreditCard className="size-4" />, detail: "Your bank may ask for an OTP on its own secure page." },
  { id: "nb", kind: "netbanking", title: "Netbanking", subtitle: "All major banks", icon: <Building2 className="size-4" />, detail: "You'll sign in on your bank's website to approve." },
  { id: "paylater", kind: "other", title: "Pay later", subtitle: "Not available for this order", icon: <Sparkles className="size-4" />, disabled: true },
];

export function PickerPreview() {
  const [value, setValue] = useState("phonepe");
  const chosen = METHODS.find((m) => m.id === value)!;
  return (
    <Surface>
      <SurfaceHead title="Pay ₹1,299" meta="Mango Mart" />
      <PaymentPicker methods={METHODS} value={value} onChange={setValue} />
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        className="mt-4 h-12 w-full rounded-full bg-[var(--hop-ink)] text-[14px] font-medium text-[var(--hop-on-ink)] outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
      >
        Pay ₹1,299 with {chosen.kind === "card" ? "card" : chosen.title}
      </motion.button>
    </Surface>
  );
}

const CARDS: SavedCard[] = [
  { id: "hdfc", name: "HDFC Millennia", last4: "4417", network: "VISA", expiry: "08/28", tag: "Default", background: "linear-gradient(135deg,#0f2f5c,#1d5fa8)" },
  { id: "icici", name: "ICICI Amazon Pay", last4: "9021", network: "VISA", expiry: "02/29", background: "linear-gradient(135deg,#1c1c1e,#4a4a52)" },
  { id: "sbi", name: "SBI SimplyCLICK", last4: "3310", network: "RuPay", expiry: "11/27", background: "linear-gradient(135deg,#0b6b63,#29a08f)" },
  { id: "axis", name: "Axis Flipkart", last4: "7755", network: "Mastercard", expiry: "05/30", background: "linear-gradient(135deg,#7a1f3d,#c2456b)" },
];

export function CardStackPreview() {
  const [value, setValue] = useState("hdfc");
  const card = CARDS.find((c) => c.id === value)!;
  return (
    <Surface>
      <SurfaceHead title="Your cards" meta={`${CARDS.length} saved`} />
      <div className="mx-auto max-w-[320px]">
        <CardStack cards={CARDS} value={value} onChange={setValue} />
      </div>
      <p className="mt-4 text-center text-[13px] text-[var(--hop-muted)]" aria-live="polite">
        {card.name} •• {card.last4}
      </p>
    </Surface>
  );
}

const MANDATES: Mandate[] = [
  { id: "netflix", name: "Netflix", amount: 649, frequency: "Monthly", next: "28 Dec", icon: <Tv className="size-4" />, details: [{ label: "Limit", value: "Up to ₹649 per debit" }, { label: "From", value: "meera@okhdfcbank" }, { label: "Since", value: "Mar 2025" }] },
  { id: "spotify", name: "Spotify", amount: 139, frequency: "Monthly", next: "2 Jan", dueThisPeriod: false, icon: <Music className="size-4" />, details: [{ label: "Limit", value: "Up to ₹199 per debit" }, { label: "From", value: "meera@ybl" }] },
  { id: "cult", name: "cult.fit", amount: 1499, frequency: "Monthly", next: "30 Dec", icon: <Dumbbell className="size-4" />, details: [{ label: "Limit", value: "Up to ₹2,000 per debit" }, { label: "From", value: "meera@okhdfcbank" }] },
  { id: "sip", name: "Axis Bluechip SIP", amount: 5000, frequency: "Monthly", next: "24 Dec", icon: <Zap className="size-4" />, details: [{ label: "Limit", value: "Up to ₹15,000 per debit" }, { label: "From", value: "HDFC •• 4417" }] },
];

export function AutopayPreview() {
  const [list, setList] = useState(MANDATES);
  return (
    <Surface>
      <SurfaceHead
        title="UPI AutoPay"
        meta={
          <button
            type="button"
            onClick={() => setList(MANDATES)}
            className="h-8 rounded-full px-3 text-[12px] font-medium text-[var(--hop-ink)] outline-none hover:bg-[var(--hop-mist)] focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40"
          >
            Reset
          </button>
        }
      />
      <AutopayList
        mandates={list}
        onPauseChange={(id, paused) => setList((l) => l.map((m) => (m.id === id ? { ...m, paused } : m)))}
        onRevoke={(id) => setList((l) => l.filter((m) => m.id !== id))}
      />
    </Surface>
  );
}

export function QuickActionsPreview() {
  return (
    <Surface>
      <div className="flex flex-col items-center py-2 text-center">
        <span className="grid size-11 place-items-center rounded-full bg-[var(--hop-mist)] text-[15px] font-semibold text-[var(--hop-ink)]">R</span>
        <p className="mt-3 text-[13px] text-[var(--hop-muted)]">Paid to Rahul Verma</p>
        <p className="text-[28px] leading-tight font-semibold tracking-[-0.03em] text-[var(--hop-ink)]">₹450</p>
        <p className="text-[12px] text-[var(--hop-muted)]">Today, 8:42 PM, cab split</p>
        <QuickActions
          className="mt-5"
          label="Payment actions"
          actions={[
            { id: "again", label: "Pay again", icon: <Repeat />, done: "Opening", onSelect: () => fakeWork(400) },
            { id: "split", label: "Split", icon: <Users />, done: "Split sent", onSelect: () => fakeWork(500) },
            { id: "share", label: "Share receipt", icon: <Share2 />, done: "Receipt shared", onSelect: () => fakeWork(300) },
            { id: "save", label: "Download", icon: <DownloadIcon />, done: "Saved", onSelect: () => fakeWork(300) },
            { id: "report", label: "Report", icon: <Flag />, tone: "danger", done: "Reported", onSelect: () => fakeWork(400) },
          ]}
        />
      </div>
    </Surface>
  );
}

const ref = () => `HOP${Math.floor(100000 + Math.random() * 900000)}`;

export function CheckoutFlowPreview() {
  const [fail, setFail] = useState(false);
  return (
    <Surface>
      <CheckoutFlow
        merchant="Mango Mart"
        lines={[
          { label: "14 items", amount: 1240 },
          { label: "Delivery", amount: 30 },
          { label: "Handling fee", amount: 29 },
        ]}
        methods={METHODS}
        // In a real app: open the UPI app or your gateway, then confirm with your backend.
        pay={() => fakeWork(1200).then(() => {
          if (fail) throw new Error("declined");
          return { reference: ref() };
        })}
      />
      <label className="mt-4 flex items-center justify-center gap-2 text-[12px] text-[var(--hop-muted)]">
        <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="accent-[var(--hop-accent)]" /> Make the payment fail
      </label>
    </Surface>
  );
}

export function UpgradeFlowPreview() {
  return (
    <Surface>
      <UpgradeFlow
        currentPlan="free"
        plans={[
          { id: "free", name: "Free", monthly: 0, yearly: 0, features: ["3 projects", "Community help"] },
          { id: "pro", name: "Pro", monthly: 499, yearly: 399, features: ["Unlimited projects", "Priority support", "Custom domain"] },
          { id: "team", name: "Team", monthly: 999, yearly: 799, features: ["Everything in Pro", "5 seats", "Shared billing"] },
        ]}
        methods={METHODS.filter((m) => m.id !== "upi-id").map((m) =>
          m.kind === "upi" ? { ...m, detail: `${m.title} opens next to set up AutoPay. Approve it there with your UPI PIN.` } : m,
        )}
        subscribe={() => fakeWork(1200).then(() => ({ reference: ref() }))}
      />
    </Surface>
  );
}

export function WalletHomePreview() {
  const [balance, setBalance] = useState(48250);
  const [txns, setTxns] = useState<Transaction[]>(FEED_SEED);
  const [n, setN] = useState(0);
  return (
    <Surface>
      <WalletHome
        name="Meera"
        balance={balance}
        transactions={txns}
        goal={{ label: "Goa trip in March", saved: 32500, goal: 50000 }}
        onAction={async (id) => {
          if (id !== "add") return fakeWork(300);
          await fakeWork(400);
          const amount = 2000;
          setBalance((b) => b + amount);
          setTxns((t) => [{ id: `add${n}`, title: "Added from HDFC •• 4417", subtitle: "Just now", amount }, ...t]);
          setN((x) => x + 1);
        }}
      />
    </Surface>
  );
}

export function SplitBillPreview() {
  const [run, setRun] = useState(0);
  const [paid, setPaid] = useState<string[]>([]);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (
    <Surface>
      <SplitBill
        key={run}
        title="Dinner at Mezze House"
        total={3850}
        you={{ id: "me", name: "Meera Nair", color: "#1a6fd6" }}
        people={[
          { id: "kabir", name: "Kabir Shah", color: "#6a46f5" },
          { id: "tara", name: "Tara Bose", color: "#b4470e" },
          { id: "dev", name: "Dev Menon", color: "#0b7a4c" },
        ]}
        paid={paid}
        // In a real app: send payment links or a QR, then add ids to paid as your backend confirms them.
        onSend={(shares) =>
          fakeWork(900).then(() => {
            timers.current = shares.map((s, i) => window.setTimeout(() => setPaid((p) => [...p, s.id]), 2600 + i * 1900));
          })
        }
        onRemind={() => {}}
        onDone={() => {
          setPaid([]);
          setRun((r) => r + 1);
        }}
      />
    </Surface>
  );
}
