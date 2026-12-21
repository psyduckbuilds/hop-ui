import { ArrowUpRight, Check, Coffee, Home, Plane } from "lucide-react";
import { Avatar, Bar, Collapse, Count, Row, Stage, States, Window, type Act } from "../stageshow-kit";
import "../stageshow-kit/stageshow.css";
import "./hero.css";

// The hero: a wallet app with a quick-send card. The cursor picks ₹500 for
// Rahul, the button walks through Send → Sending → Sent, the balance rolls
// down and the payment lands at the top of the activity list.
// Built with the Stageshow kit (MIT, Benji Taylor) in Hop's own look.

type Phase = "idle" | "sending" | "sent";

type S = {
  card: boolean;
  amount: number | null;
  phase: Phase;
  balance: number;
  landed: boolean;
};

const START: S = { card: true, amount: null, phase: "idle", balance: 48250, landed: false };
const POSTER: S = { card: true, amount: 500, phase: "sent", balance: 47750, landed: true };
const AMOUNTS = [200, 500, 1000];
const REST = { wide: { x: 640, y: 300 }, compact: { x: 310, y: 410 } };

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

async function script(a: Act<S>) {
  await a.wait(700);

  // Pick an amount.
  await a.move("amount-500");
  await a.wait(250);
  await a.click();
  await a.set({ amount: 500 });
  await a.wait(500);

  // Send it.
  await a.move("confirm");
  await a.wait(250);
  await a.click();
  await a.set({ phase: "sending" });
  await a.wait(1100);
  await a.set({ phase: "sent" });
  await a.wait(800);

  // The balance and the list answer it.
  await a.set({ balance: 47750 });
  await a.wait(450);
  await a.set({ landed: true });
  await a.move("rest");
  await a.wait(2600);

  // Reset with a visible cause: the card clears, the new row folds back out
  // and the balance returns.
  await a.set({ phase: "idle", amount: null });
  await a.wait(500);
  await a.set({ landed: false });
  await a.wait(400);
  await a.set({ balance: 48250 });
  await a.wait(900);
}

export function WalletHero() {
  return (
    <Stage<S>
      width={720}
      height={360}
      compact={{ below: 520, width: 358, height: 440 }}
      initial={START}
      poster={POSTER}
      script={script}
      cursor={{ at: REST, style: "real" }}
      className="hop-hero"
    >
      {(s, _rect, layout) => {
        const compact = layout === "compact";
        return (
          <>
            <Window
              className="wh-window"
              title={compact ? "Wallet" : undefined}
              sidebar={compact ? undefined : <Sidebar />}
              sidebarWidth={150}
            >
              <div className="wh-main">
                {!compact && <div className="wh-title">Wallet</div>}
                <div className="wh-balance-row">
                  <div>
                    <div className="wh-muted">Balance</div>
                    <Count className="wh-balance" value={s.balance} duration={900} format={inr} />
                  </div>
                  <button type="button" tabIndex={-1} className="wh-send" data-target="send" data-cursor="pointer">
                    <ArrowUpRight size={16} strokeWidth={2.25} aria-hidden />
                    Send money
                  </button>
                </div>

                <div className="wh-list-head">
                  <span className="wh-strong">Activity</span>
                  <Bar w={48} h={5} tone={2} />
                </div>
                <div className="wh-list">
                  <Collapse open={s.landed} reveal="drop">
                    <Row
                      className="wh-row wh-row--new"
                      lead={<Avatar name="Rahul Verma" size={32} tone="accent" />}
                      title="Rahul Verma"
                      subtitle="Just now · UPI"
                      meta={<span className="wh-amount">−₹500</span>}
                    />
                  </Collapse>
                  <Row
                    className="wh-row"
                    lead={<span className="wh-tile"><Coffee size={16} aria-hidden /></span>}
                    title="Third Wave Coffee"
                    subtitle="Today · Indiranagar"
                    meta={<span className="wh-amount">−₹340</span>}
                  />
                  <Row
                    className="wh-row"
                    lead={<span className="wh-tile"><Home size={16} aria-hidden /></span>}
                    title="Rent for January"
                    subtitle="1 Jan · Priya Homes"
                    meta={<span className="wh-amount">−₹22,000</span>}
                  />
                  <Row
                    className="wh-row"
                    lead={<span className="wh-tile"><Plane size={16} aria-hidden /></span>}
                    title={<Bar w={92} h={6} tone={3} />}
                    subtitle={<Bar w={64} h={5} tone={2} />}
                    meta={<Bar w={44} h={6} tone={3} />}
                  />
                </div>
              </div>
            </Window>

            {/* Quick send: a satellite over the sidebar, never over the balance. */}
            <div className="wh-card" data-show={s.card || undefined} role="presentation">
              <div className="wh-card-head">
                <Avatar name="Rahul Verma" size={36} tone="accent" />
                <div>
                  <div className="wh-strong">Send to Rahul</div>
                  <div className="wh-muted">rahul@okaxis</div>
                </div>
              </div>
              <div className="wh-chips">
                {AMOUNTS.map((v) => (
                  <span
                    key={v}
                    className="wh-chip"
                    data-target={`amount-${v}`}
                    data-cursor="pointer"
                    data-on={s.amount === v || undefined}
                  >
                    {inr(v)}
                  </span>
                ))}
              </div>
              <div className="wh-confirm" data-target="confirm" data-cursor="pointer" data-phase={s.phase}>
                <States
                  value={s.phase}
                  states={{
                    idle: <span>Send {s.amount ? inr(s.amount) : "money"}</span>,
                    sending: (
                      <span className="wh-confirm-inner">
                        <span className="wh-spin" aria-hidden />
                        Sending
                      </span>
                    ),
                    sent: (
                      <span className="wh-confirm-inner">
                        <Check size={16} strokeWidth={3} aria-hidden />
                        Sent
                      </span>
                    ),
                  }}
                />
              </div>
            </div>

            <span data-target="rest" style={{ position: "absolute", left: REST[layout].x, top: REST[layout].y }} />
          </>
        );
      }}
    </Stage>
  );
}

function Sidebar() {
  return (
    <div className="wh-sidebar">
      <div className="wh-nav wh-nav--on">
        <span className="wh-nav-dot" />
        Wallet
      </div>
      {[64, 52, 70, 46].map((w, i) => (
        <div key={i} className="wh-nav">
          <Bar w={12} h={12} r={4} tone={2} />
          <Bar w={w} h={6} tone={2} />
        </div>
      ))}
    </div>
  );
}
