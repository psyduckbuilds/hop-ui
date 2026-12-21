import { AnimatePresence, motion } from "motion/react";
import { Check, Loader2 } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { useHopSound } from "../components/ui/hop-sound";

/**
 * "Which ready-made flows would you use?" Answers go to a Google Form in the
 * background, so people never leave the site. Google Forms doesn't allow
 * reading the reply from another site (no-cors), so a request that reaches
 * Google counts as sent; only a network failure shows the error.
 */
const FORM = "https://docs.google.com/forms/d/e/1FAIpQLSdUZLNZOkQYVp-fBripaR3Cj4KcIuUmN1keQlRIkYEsXAIZQg/formResponse";
const F = { flows: "entry.1275102081", paid: "entry.1550383732", building: "entry.96937631", email: "entry.1049939112" };

const FLOWS = [
  { value: "Checkout (cart, address, payment slot for Stripe or Razorpay, receipt, retry)", label: "Checkout", hint: "Cart, address, gateway slot, receipt, retry" },
  { value: "Split bill", label: "Split bill", hint: "Pick people, split evenly or by item, settle up" },
  { value: "Subscription upgrade and billing", label: "Subscription upgrade", hint: "Plans, proration, upgrade, invoices" },
  { value: "Request money", label: "Request money", hint: "Ask, remind, mark paid" },
  { value: "Wallet top-up and withdraw", label: "Wallet top-up and withdraw", hint: "Add money, withdraw to bank, limits" },
];
const PAID = ["Yes, I'd pay a fair one-time price", "Maybe, depends on price", "Only if it's free"];

const spring = { type: "spring", bounce: 0.2, duration: 0.45 } as const;
const ring = "outline-none focus-visible:ring-4 focus-visible:ring-[var(--hop-accent)]/40";

export function FlowsInterest() {
  const [flows, setFlows] = useState<string[]>([]);
  const [other, setOther] = useState("");
  const [otherOn, setOtherOn] = useState(false);
  const [paid, setPaid] = useState("");
  const [building, setBuilding] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [problem, setProblem] = useState("");
  const play = useHopSound();
  const ids = useId();
  const doneRef = useRef<HTMLDivElement>(null);

  const toggle = (v: string) => {
    play("tick", 3);
    setFlows((f) => (f.includes(v) ? f.filter((x) => x !== v) : [...f, v]));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    const otherText = otherOn ? other.trim() : "";
    if (!flows.length && !otherText) return fail("Pick at least one flow, or tell us another.");
    if (!paid) return fail("Choose an answer for the paid version.");
    if (email && !/^\S+@\S+\.\S+$/.test(email.trim())) return fail("That email doesn't look right. Check it, or leave it empty.");
    setProblem("");
    setStatus("sending");
    const body = new URLSearchParams();
    flows.forEach((f) => body.append(F.flows, f));
    if (otherText) {
      body.append(F.flows, "__other_option__");
      body.append(`${F.flows}.other_option_response`, otherText);
    }
    body.append(F.paid, paid);
    if (building.trim()) body.append(F.building, building.trim());
    if (email.trim()) body.append(F.email, email.trim());
    try {
      await Promise.all([fetch(FORM, { method: "POST", mode: "no-cors", body }), new Promise((r) => setTimeout(r, 700))]);
      setStatus("sent");
      play("success");
      requestAnimationFrame(() => doneRef.current?.focus({ preventScroll: true }));
    } catch {
      setStatus("error");
      play("wrong");
      setProblem("Couldn't send. Check your connection and try again.");
    }
  }

  function fail(msg: string) {
    setProblem(msg);
    play("wrong");
  }

  function reset() {
    setFlows([]);
    setOther("");
    setOtherOn(false);
    setPaid("");
    setBuilding("");
    setEmail("");
    setStatus("idle");
  }

  const pill = (on: boolean) =>
    `flex min-h-11 w-full items-start gap-3 rounded-xl px-3.5 py-2.5 text-left ring-1 transition-colors ${
      on ? "bg-[var(--hop-ink)] text-[var(--hop-on-ink)] ring-[var(--hop-ink)]" : "bg-[var(--hop-surface)] text-[var(--hop-ink)] ring-[var(--hop-line)] hover:ring-[var(--hop-ink)]/15"
    } has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[var(--hop-accent)]/40`;

  return (
    <div className="rounded-[10px] bg-[var(--hop-mist)] p-3 ring-1 ring-[var(--hop-line)] sm:p-5">
      <AnimatePresence mode="popLayout" initial={false}>
        {status === "sent" ? (
          <motion.div
            key="done"
            ref={doneRef}
            tabIndex={-1}
            initial={{ opacity: 0, y: 24, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -24, filter: "blur(4px)" }}
            transition={spring}
            className="flex flex-col items-center rounded-lg bg-[var(--hop-surface)] px-5 py-10 text-center outline-none ring-1 ring-[var(--hop-line)]"
            role="status"
          >
            <motion.span
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", bounce: 0.4, duration: 0.35 }}
              className="grid size-12 place-items-center rounded-full bg-[var(--hop-success)] text-white"
            >
              <Check className="size-6" strokeWidth={3} aria-hidden />
            </motion.span>
            <p className="mt-4 font-semibold text-[var(--hop-ink)]">Thanks, that helps a lot</p>
            <p className="mt-1 max-w-[19rem] text-[13px] text-[var(--hop-muted)]">
              The flows people ask for most get built first.{email.trim() ? " You'll hear when they're ready." : ""}
            </p>
            <button type="button" onClick={reset} className={`mt-5 h-10 rounded-full px-4 text-[13px] font-medium text-[var(--hop-accent-text)] hover:bg-[var(--hop-mist)] ${ring}`}>
              Send another answer
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={submit}
            noValidate
            initial={{ opacity: 0, y: 24, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -24, filter: "blur(4px)" }}
            transition={spring}
            className="flex flex-col gap-6 rounded-lg bg-[var(--hop-surface)] p-4 ring-1 ring-[var(--hop-line)] sm:p-5"
            aria-describedby={problem ? `${ids}-problem` : undefined}
          >
            <fieldset>
              <legend className="mb-2 text-[14px] font-medium text-[var(--hop-ink)]">Which flows would you use in a real project?</legend>
              <div className="grid gap-2">
                {FLOWS.map((f) => {
                  const on = flows.includes(f.value);
                  return (
                    <label key={f.value} className={pill(on)}>
                      <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(f.value)} />
                      <Tick on={on} />
                      <span className="min-w-0">
                        <span className="block text-[14px] font-medium">{f.label}</span>
                        <span className={`block text-[12px] leading-[18px] ${on ? "text-white/75" : "text-[var(--hop-muted)]"}`}>{f.hint}</span>
                      </span>
                    </label>
                  );
                })}
                <label className={pill(otherOn)}>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={otherOn}
                    onChange={() => {
                      play("tick", 3);
                      setOtherOn((o) => !o);
                    }}
                  />
                  <Tick on={otherOn} />
                  <span className="text-[14px] font-medium">Something else</span>
                </label>
                <AnimatePresence initial={false}>
                  {otherOn && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="overflow-hidden">
                      <input
                        aria-label="Which other flow?"
                        placeholder="e.g. Refunds, KYC, invoice payment"
                        value={other}
                        onChange={(e) => setOther(e.target.value)}
                        className={`mt-1 h-11 w-full rounded-xl bg-[var(--hop-mist)] px-3.5 text-[14px] text-[var(--hop-ink)] placeholder:text-[var(--hop-muted)] ${ring}`}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-[14px] font-medium text-[var(--hop-ink)]">Would you want a paid version with these flows?</legend>
              <div className="flex flex-wrap gap-2">
                {PAID.map((p) => {
                  const on = paid === p;
                  return (
                    <label
                      key={p}
                      className={`relative inline-flex min-h-10 items-center rounded-full px-4 text-[13px] font-medium ring-1 transition-colors ${
                        on ? "bg-[var(--hop-ink)] text-[var(--hop-on-ink)] ring-[var(--hop-ink)]" : "bg-[var(--hop-surface)] text-[var(--hop-ink)] ring-[var(--hop-line)] hover:ring-[var(--hop-ink)]/15"
                      } has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[var(--hop-accent)]/40`}
                    >
                      <input
                        type="radio"
                        name={`${ids}-paid`}
                        className="sr-only"
                        checked={on}
                        onChange={() => {
                          play("tick", 4);
                          setPaid(p);
                        }}
                      />
                      {p}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field id={`${ids}-building`} label="What are you building?" optional value={building} onChange={setBuilding} placeholder="A wallet app for students" />
              <Field
                id={`${ids}-email`}
                label="Email"
                optional
                type="email"
                autoComplete="email"
                value={email}
                onChange={setEmail}
                placeholder="To hear when flows are ready"
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.96 }}
                aria-busy={status === "sending"}
                className={`inline-flex h-11 items-center gap-2 rounded-full bg-[var(--hop-ink)] px-5 text-[14px] font-medium text-[var(--hop-on-ink)] ${ring}`}
              >
                {status === "sending" && <Loader2 className="size-4 animate-spin" aria-hidden />}
                {status === "sending" ? "Sending" : "Send"}
              </motion.button>
              <p id={`${ids}-problem`} aria-live="polite" className="text-[13px] text-[var(--hop-danger)]">
                {problem}
              </p>
            </div>
            <p className="-mt-3 text-[12px] leading-[18px] text-[var(--hop-muted)]">Hop stays free either way. Your email is only used to tell you when flows ship.</p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function Tick({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md ring-1 transition-colors ${on ? "bg-[var(--hop-surface)] text-[var(--hop-ink)] ring-white" : "bg-[var(--hop-surface)] ring-[var(--hop-ink)]/15"}`}
    >
      <AnimatePresence initial={false}>
        {on && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: "spring", bounce: 0.4, duration: 0.35 }}>
            <Check className="size-3.5" strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

function Field(props: {
  id: string;
  label: string;
  optional?: boolean;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={props.id} className="text-[13px] font-medium text-[var(--hop-ink)]">
        {props.label} {props.optional && <span className="font-normal text-[var(--hop-muted)]">(optional)</span>}
      </label>
      <input
        id={props.id}
        type={props.type ?? "text"}
        autoComplete={props.autoComplete}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        placeholder={props.placeholder}
        className={`h-11 w-full rounded-xl bg-[var(--hop-mist)] px-3.5 text-[14px] text-[var(--hop-ink)] placeholder:text-[var(--hop-muted)] ${ring}`}
      />
    </div>
  );
}
