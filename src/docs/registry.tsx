import type { SoundName } from "../components/ui/hop-sound";
import type { ComponentType } from "react";
import {
  ActivityPreview,
  CheckoutPreview,
  EventsPreview,
  ReferralPreview,
  TransferPreview,
  WalletPreview,
  TabsPreview,
  StatusPreview,
  ChartPreview,
  SwipePreview,
  WaitlistPreview,
  ReorderPreview,
  AmountPreview,
  OtpPreview,
  ReceiptPreview,
  BalancePreview,
  FlowPreview,
  PricingPreview,
  SavingsPreview,
  FeedPreview,
  ApprovalPreview,
  PickerPreview,
  CardStackPreview,
  AutopayPreview,
  QuickActionsPreview,
  CheckoutFlowPreview,
  UpgradeFlowPreview,
  WalletHomePreview,
  SplitBillPreview,
} from "./previews";

import actionButtonSrc from "../components/ui/action-button.tsx?raw";
import numberTickerSrc from "../components/ui/number-ticker.tsx?raw";
import copyButtonSrc from "../components/ui/copy-button.tsx?raw";
import toastSrc from "../components/ui/toast-stack.tsx?raw";
import expandSrc from "../components/ui/expand-card.tsx?raw";
import traySrc from "../components/ui/step-tray.tsx?raw";
import tabsSrc from "../components/ui/segmented-tabs.tsx?raw";
import statusSrc from "../components/ui/status-pill.tsx?raw";
import chartSrc from "../components/ui/scrub-chart.tsx?raw";
import swipeSrc from "../components/ui/swipe-button.tsx?raw";
import waitlistSrc from "../components/ui/waitlist-input.tsx?raw";
import reorderSrc from "../components/ui/reorder-list.tsx?raw";
import amountSrc from "../components/ui/amount-input.tsx?raw";
import otpSrc from "../components/ui/otp-input.tsx?raw";
import receiptSrc from "../components/ui/payment-receipt.tsx?raw";
import balanceSrc from "../components/ui/balance-reveal.tsx?raw";
import flowSrc from "../components/ui/send-money-flow.tsx?raw";
import pricingSrc from "../components/ui/pricing-toggle.tsx?raw";
import savingsSrc from "../components/ui/savings-goal.tsx?raw";
import feedSrc from "../components/ui/transaction-feed.tsx?raw";
import approvalSrc from "../components/ui/payment-approval.tsx?raw";
import pickerSrc from "../components/ui/payment-picker.tsx?raw";
import cardStackSrc from "../components/ui/card-stack.tsx?raw";
import autopaySrc from "../components/ui/autopay-list.tsx?raw";
import quickActionsSrc from "../components/ui/quick-actions.tsx?raw";
import checkoutFlowSrc from "../components/ui/checkout-flow.tsx?raw";
import upgradeFlowSrc from "../components/ui/upgrade-flow.tsx?raw";
import walletHomeSrc from "../components/ui/wallet-home.tsx?raw";
import splitBillSrc from "../components/ui/split-bill.tsx?raw";

/** GitHub owner/repo where registry.json lives. Update when the GitHub username changes. */
export const REPO = "psyduckbuilds/hop-ui";
/** Shows the GitHub link in the top bar. Turn on once the repo is public. */
export const REPO_PUBLIC: boolean = false;
export const SITE = "https://hop-ui.pages.dev";
export const RAW_REGISTRY = `${SITE}/r`;

export interface PropDoc {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export type ComponentGroup = "Flows" | "Money" | "Confirm" | "Feedback" | "Layout" | "Growth";

export interface SoundUse {
  /** What happens, in plain words. */
  event: string;
  sound: SoundName;
  /** Sample argument for the preview, e.g. a digit for tick. */
  arg?: number;
}

export interface ComponentDoc {
  /** Which sounds it plays, when a SoundProvider is on. */
  sounds?: SoundUse[];
  /** Used in the URL hash, e.g. #action-button. */
  id: string;
  /** Sidebar group. */
  group: ComponentGroup;
  name: string;
  /** One line under the page title. */
  summary: string;
  file: string;
  source: string;
  Preview: ComponentType;
  /** One line under the preview. */
  caption: string;
  usage: string;
  props: PropDoc[];
  /** Accessibility and behaviour notes. */
  notes: string[];
}

export const COMPONENTS: ComponentDoc[] = [
  {
    id: "send-money-flow",
    group: "Flows",
    sounds: [
      { event: "Digits, chips and slide to pay, from its parts", sound: "tick", arg: 5 },
      { event: "Slide reaches the end", sound: "latch" },
      { event: "Approval cancelled", sound: "wrong" },
      { event: "Money sent", sound: "paid" },
      { event: "Payment failed", sound: "failed" },
    ],
    name: "Send money",
    summary: "The whole send flow in one component: amount, review, slide to pay, UPI approval, progress, receipt.",
    file: "send-money-flow.tsx",
    source: flowSrc,
    Preview: FlowPreview,
    caption: "Try it end to end. The demo approves on its own after 2 seconds. Send ₹7 to see a cancelled approval, ₹13 to see a failed payment.",
    usage: `import { SendMoneyFlow } from "@/components/ui/send-money-flow";

<SendMoneyFlow
  recipient={{ name: "Priya Sharma", handle: "priya@okhdfc" }}
  balance={48250}
  fromAccount="HDFC ••4417"
  // Opens the secure UPI PIN screen through your PSP SDK or a UPI intent.
  // The PIN never touches your app or Hop.
  authorize={(amount) => upi.requestApproval({ to: "priya@okhdfc", amount })}
  // Confirms the result with your backend and returns the reference.
  onPay={(amount) => api.confirmPayment()}
/>`,
    props: [
      { name: "recipient", type: "{ name, handle, color? }", description: "Who gets the money." },
      { name: "balance", type: "number", description: "Most they can send. Going over is caught on the first step." },
      { name: "fromAccount", type: "string", description: "Paying account, masked, e.g. HDFC ••4417." },
      { name: "authorize", type: "(amount) => Promise<boolean>", description: "Opens the UPI PIN screen (PSP SDK or UPI intent). Resolve true when approved, false if they back out." },
      { name: "onPay", type: "(amount) => Promise<{ reference }>", description: "Confirms the payment went through. Reject to show the failed receipt." },
      { name: "reopenAfter", type: "number", default: "12", description: "Seconds before offering to open the PIN screen again." },
      { name: "onDone", type: "() => void", default: "—", description: "Called from the receipt's Done button." },
      { name: "quickAmounts", type: "number[]", default: "[100, 500, 1000]", description: "Chips on the amount step." },
      { name: "currency / locale", type: "string", default: '"₹" / "en-IN"', description: "Use $ and en-US for US apps." },
    ],
    notes: [
      "Hop is only the interface. It doesn't move money: your payment gateway or UPI PSP does, through authorize and onPay.",
      "UPI PINs are entered only on NPCI's secure common-library screen, opened by your PSP SDK or the person's UPI app. Never collect a UPI PIN in your own UI, with this or any other component.",
      "While waiting, Back cancels; a late answer from an abandoned attempt is ignored.",
      "The paying step waits at least 2.4 seconds so people can read where their money is, even if your API is faster.",
      "Installs Amount input, Swipe button, Status pill and Payment receipt with it.",
    ],
  },
  {
    id: "checkout-flow",
    group: "Flows",
    sounds: [
      { event: "Method, slide and receipt, from its parts", sound: "tap" },
      { event: "Paid", sound: "paid" },
      { event: "Failed", sound: "failed" },
    ],
    name: "Checkout",
    summary: "Order and payment method on one screen, slide to pay, a status pill while the app approves, then a receipt.",
    file: "checkout-flow.tsx",
    source: checkoutFlowSrc,
    Preview: CheckoutFlowPreview,
    caption: "Pick a method and slide to pay. Tick Make the payment fail to see the failed receipt and Try again.",
    usage: `import { CheckoutFlow } from "@/components/ui/checkout-flow";

<CheckoutFlow
  merchant="Mango Mart"
  lines={[{ label: "14 items", amount: 1240 }, { label: "Delivery", amount: 30 }]}
  methods={methods}
  // Open the UPI app or your gateway, then confirm with your backend.
  pay={async (methodId, total) => {
    const { reference } = await payments.start({ methodId, total });
    return { reference };
  }}
  onDone={() => router.push("/orders")}
/>`,
    props: [
      { name: "merchant", type: "string", description: "Who is being paid." },
      { name: "lines", type: "{ label, amount }[]", description: "Order lines; the total is their sum." },
      { name: "methods", type: "PaymentMethod[]", description: "Same shape as Payment picker." },
      { name: "pay", type: "(methodId, total) => Promise<{ reference }>", description: "Take the payment through your gateway or UPI. Reject to show the failed receipt." },
      { name: "defaultMethod / onDone", type: "string / () => void", default: "—", description: "Preselected method; called from Done." },
    ],
    notes: [
      "Built from Payment picker, Swipe button, Status pill and Payment receipt, which install with it.",
      "The status pill walks through opening the app, waiting for approval and confirming, and waits at least 2.6 seconds so people can read it.",
      "UI only: pay is where your gateway or the UPI app does the real work. Hop never sees card details or UPI PINs.",
    ],
  },
  {
    id: "split-bill",
    group: "Flows",
    sounds: [
      { event: "A share added or removed", sound: "tick" },
      { event: "Someone pays", sound: "drip" },
      { event: "The last person pays", sound: "paid" },
    ],
    name: "Split bill",
    summary: "Split evenly or by shares, send everyone a payment link, and watch one bar fill in as friends pay you back.",
    file: "split-bill.tsx",
    source: splitBillSrc,
    Preview: SplitBillPreview,
    caption: "Give someone two shares, or take one away to leave them out. Send the links and watch the payments arrive.",
    usage: `import { SplitBill } from "@/components/ui/split-bill";

<SplitBill
  title="Dinner at Mezze House"
  total={3850}
  you={{ id: "me", name: "Meera Nair", color: "#1a6fd6" }}
  people={friends}
  // Send payment links or a QR. Each friend pays from their own app.
  onSend={(shares) => links.create(shares)}
  // Ids your backend has confirmed
  paid={paidIds}
  onRemind={(id) => chat.nudge(id)}
/>`,
    props: [
      { name: "title / total", type: "string / number", description: "What the bill was for, and how much." },
      { name: "you", type: "{ id, name, color }", description: "Whoever paid. Their share is never asked for." },
      { name: "people", type: "{ id, name, color }[]", description: "Everyone else. Colours are used for avatars and the bar." },
      { name: "onSend", type: "(shares: { id, amount }[]) => Promise", description: "Send each person their amount. Reject to stay on the split." },
      { name: "paid", type: "string[]", description: "Ids of people whose payment you've confirmed." },
      { name: "onRemind / onDone", type: "(id) => void / () => void", default: "—", description: "Nudge someone; called from Done when everyone has paid." },
    ],
    notes: [
      "Amounts are whole, and whoever paid the bill absorbs the leftover, so the shares always add up to the total.",
      "In India, don't build this on UPI collect requests: NPCI stopped person-to-person collect in October 2025. Send a payment link, a QR or a message instead, and let each friend pay you.",
      "The bar is the same element in both steps: first who owes what, then who has paid.",
      "UI only: Hop doesn't create links or confirm payments. onSend and paid connect it to yours.",
    ],
  },
  {
    id: "upgrade-flow",
    group: "Flows",
    sounds: [
      { event: "Billing period switched", sound: "snap" },
      { event: "Slide reaches the end", sound: "latch" },
    ],
    name: "Plan upgrade",
    summary: "Pick a plan with prices that roll, choose how to pay with the renewal spelled out, then a receipt.",
    file: "upgrade-flow.tsx",
    source: upgradeFlowSrc,
    Preview: UpgradeFlowPreview,
    caption: "Switch Monthly and Yearly, pick a plan, continue and slide to pay. Back returns to the plans.",
    usage: `import { UpgradeFlow } from "@/components/ui/upgrade-flow";

<UpgradeFlow
  currentPlan="free"
  plans={plans}
  methods={methods}
  // Start the subscription, e.g. a UPI AutoPay mandate or a card subscription.
  subscribe={(planId, period, methodId) => billing.subscribe({ planId, period, methodId })}
/>`,
    props: [
      { name: "plans", type: "{ id, name, monthly, yearly, features }[]", description: "Prices are per month; yearly is the per-month price when billed yearly." },
      { name: "currentPlan", type: "string", default: "—", description: "Shown as Current plan and can't be picked." },
      { name: "methods", type: "PaymentMethod[]", description: "Same shape as Payment picker." },
      { name: "subscribe", type: "(planId, period, methodId) => Promise<{ reference }>", description: "Start the subscription. Reject to keep them on the pay step." },
      { name: "badge / onDone", type: "string / () => void", default: '"Save 20%"', description: "Badge on Yearly; called from the receipt button." },
    ],
    notes: [
      "Built from Pricing toggle, Number ticker, Payment picker, Swipe button and Payment receipt.",
      "The pay step says what will be charged, how often, and that it renews, before anyone slides.",
      "Steps slide forward and back in the direction you're going.",
    ],
  },
  {
    id: "wallet-home",
    group: "Flows",
    sounds: [
      { event: "Balance shown or hidden", sound: "reveal" },
      { event: "Money arrives in the feed", sound: "drip" },
    ],
    name: "Wallet home",
    summary: "A wallet's home screen: hidden balance, the four things people do most, a savings goal and live activity.",
    file: "wallet-home.tsx",
    source: walletHomeSrc,
    Preview: WalletHomePreview,
    caption: "Tap the eye to show the balance, then Add money: the credit slides into activity and the balance updates.",
    usage: `import { WalletHome } from "@/components/ui/wallet-home";

<WalletHome
  name="Meera"
  balance={balance}
  transactions={transactions}
  goal={{ label: "Goa trip in March", saved: 32500, goal: 50000 }}
  onAction={(id) => router.push(\`/\${id}\`)}
/>`,
    props: [
      { name: "name / balance", type: "string / number", description: "Greeting name and wallet balance." },
      { name: "transactions", type: "Transaction[]", description: "Newest first, same shape as Transaction feed." },
      { name: "goal", type: "{ label, saved, goal }", default: "—", description: "Optional savings goal card." },
      { name: "actions / onAction", type: "QuickAction[] / (id) => void", default: "Add money, Send, Request, Scan", description: "Replace the actions, or handle the defaults by id." },
      { name: "trailing", type: "ReactNode", default: "—", description: "Shown next to the greeting, e.g. an avatar." },
    ],
    notes: [
      "Built from Balance reveal, Quick actions, Savings goal and Transaction feed.",
      "The greeting follows the time of day.",
      "Everything is a prop, so it's a starting point: copy it and rearrange.",
    ],
  },
  {
    id: "amount-input",
    sounds: [
      { event: "Digit typed (each digit its own note)", sound: "tick", arg: 2 },
      { event: "Delete", sound: "tock" },
      { event: "Over the limit", sound: "wrong" },
      { event: "Quick amount chosen", sound: "pop", arg: 1 },
      { event: "Hold delete to clear", sound: "hide" },
    ],
    group: "Money",
    name: "Amount input",
    summary: "The big number on a pay screen, with its own keypad, grouping as you type and a limit that pushes back.",
    file: "amount-input.tsx",
    source: amountSrc,
    Preview: AmountPreview,
    caption: "Type on the keypad or your keyboard. Go over ₹48,250 to see the limit. Hold delete to clear.",
    usage: `import { AmountInput } from "@/components/ui/amount-input";

const [amount, setAmount] = useState("");

<AmountInput
  value={amount}
  onChange={setAmount}
  max={48250}
  quickAmounts={[100, 500, 2000]}
  hint="₹48,250 available"
/>`,
    props: [
      { name: "value", type: "string", description: 'Amount as typed, e.g. "1250" or "99.5".' },
      { name: "onChange", type: "(value: string) => void", description: "Called on every key." },
      { name: "max", type: "number", default: "—", description: "Limit, e.g. balance. Over it, the number shakes and turns red." },
      { name: "overMessage", type: "(max) => string", default: "—", description: "What to say when over the limit." },
      { name: "currency", type: "string", default: '"₹"', description: "Symbol before the amount." },
      { name: "locale", type: "string", default: '"en-IN"', description: "en-IN groups as 1,25,000." },
      { name: "decimals", type: "number", default: "2", description: "0 hides the decimal key." },
      { name: "maxDigits", type: "number", default: "7", description: "Whole digits allowed." },
      { name: "quickAmounts", type: "number[]", default: "—", description: "One-tap amount chips." },
      { name: "keypad", type: "boolean", default: "true", description: "Show the on-screen keypad." },
      { name: "hint", type: "ReactNode", default: "—", description: "Line under the amount." },
    ],
    notes: [
      "The keypad never opens the phone's own keyboard, so the layout doesn't jump.",
      "The number shrinks as it grows so large amounts still fit on one line.",
      "Screen readers hear the formatted amount; the over-limit message is announced.",
    ],
  },
  {
    id: "balance-reveal",
    sounds: [
      { event: "Balance shown", sound: "reveal" },
      { event: "Balance hidden, or hides itself", sound: "hide" },
    ],
    group: "Money",
    name: "Balance reveal",
    summary: "A balance hidden behind dots until you tap the eye, and it can hide itself again.",
    file: "balance-reveal.tsx",
    source: balanceSrc,
    Preview: BalancePreview,
    caption: "Tap the eye. Digits replace the dots left to right, then hide again after 8 seconds.",
    usage: `import { BalanceReveal } from "@/components/ui/balance-reveal";

<BalanceReveal amount={248250} autoHideAfter={10} />`,
    props: [
      { name: "amount", type: "number", description: "The balance." },
      { name: "label", type: "string", default: '"Available balance"', description: "Line above the amount." },
      { name: "defaultHidden", type: "boolean", default: "true", description: "Start hidden." },
      { name: "hidden / onHiddenChange", type: "boolean / (h) => void", default: "—", description: "Control it yourself." },
      { name: "autoHideAfter", type: "number", default: "10", description: "Seconds before it hides again. 0 keeps it showing." },
      { name: "currency / locale / decimals", type: "string / string / number", default: '"₹" / "en-IN" / 0', description: "Formatting." },
    ],
    notes: [
      'While hidden, screen readers hear "Balance hidden", never the number.',
      "The eye is a toggle button with aria-pressed.",
    ],
  },
  {
    id: "payment-receipt",
    sounds: [
      { event: "Shown as success", sound: "paid" },
      { event: "Shown as pending", sound: "pending" },
      { event: "Shown as failed", sound: "failed" },
    ],
    group: "Money",
    name: "Payment receipt",
    summary: "The screen after money moves: a mark that draws itself, a small burst for success, details with a copyable reference.",
    file: "payment-receipt.tsx",
    source: receiptSrc,
    Preview: ReceiptPreview,
    caption: "Switch between paid, pending and failed. Only a success gets the burst.",
    usage: `import { PaymentReceipt } from "@/components/ui/payment-receipt";

<PaymentReceipt
  status="success"
  amount={2450}
  title="Paid to Kavya Iyer"
  subtitle="21 Dec, 7:42 pm"
  rows={[
    { label: "UPI ID", value: "kavya@oksbi" },
    { label: "Reference", value: "435912087731", copy: "435912087731" },
  ]}
  actions={<button onClick={done}>Done</button>}
/>`,
    props: [
      { name: "status", type: '"success" | "pending" | "failed"', default: '"success"', description: "Sets the mark and colour." },
      { name: "amount", type: "number", description: "Amount paid. Struck through when failed." },
      { name: "title", type: "string", description: "Headline, e.g. Paid to Kavya Iyer." },
      { name: "subtitle", type: "string", default: "—", description: "Usually the date and time." },
      { name: "rows", type: "{ label, value, copy? }[]", default: "[]", description: "Details. copy adds a copy button." },
      { name: "actions", type: "ReactNode", default: "—", description: "Buttons under the receipt." },
      { name: "currency / locale", type: "string", default: '"₹" / "en-IN"', description: "Formatting." },
    ],
    notes: [
      "Installs Copy button with it.",
      "It's a role status live region, so the outcome is announced.",
      "Celebration is kept for success only; pending and failed stay calm.",
    ],
  },
  {
    id: "otp-input",
    sounds: [
      { event: "Digit typed", sound: "tick", arg: 4 },
      { event: "Passcode digit typed (mask), one fixed note", sound: "pin" },
      { event: "Digit deleted", sound: "tock" },
      { event: "Code right", sound: "success" },
      { event: "Code wrong", sound: "wrong" },
    ],
    group: "Confirm",
    name: "OTP input",
    summary: "Sign-in code or app passcode boxes that fill as you type, accept a pasted code, shake when wrong and go green when right.",
    file: "otp-input.tsx",
    source: otpSrc,
    Preview: OtpPreview,
    caption: "The right code here is 123456. Try a wrong one first, or paste the code.",
    usage: `import { OtpInput } from "@/components/ui/otp-input";

<OtpInput
  length={6}
  onComplete={(code) => api.verifyOtp(code)}
  onResend={() => api.sendOtp()}
/>

// As your app's own lock passcode
<OtpInput length={4} mask label="App passcode" resendAfter={0} onComplete={checkPasscode} />`,
    props: [
      { name: "onComplete", type: "(code) => Promise<boolean | void>", description: "Runs when every box is full. Resolve false if wrong." },
      { name: "length", type: "number", default: "6", description: "Number of boxes." },
      { name: "mask", type: "boolean", default: "false", description: "Dots instead of digits, for your app's passcode." },
      { name: "label", type: "string", default: '"One-time code"', description: "Accessible name." },
      { name: "errorMessage", type: "string", default: "—", description: "Shown when the code is wrong." },
      { name: "resendAfter", type: "number", default: "30", description: "Seconds before resend. 0 hides it." },
      { name: "onResend", type: "() => void", default: "—", description: "Called on Resend code." },
      { name: "autoFocus", type: "boolean", default: "false", description: "Focus without scrolling the page." },
    ],
    notes: [
      "For sign-in codes and your app's own passcode only. Never collect a UPI PIN, ATM PIN or card OTP here: UPI PINs are entered on NPCI's secure screen (through your PSP SDK or UPI app) and card OTPs on the bank's 3-D Secure page.",
      'One real input under the boxes, with autocomplete="one-time-code", so iOS and Android offer the code from SMS.',
      "A wrong code clears itself after the shake and focus stays put, ready for the next try.",
    ],
  },
  {
    id: "payment-approval",
    group: "Confirm",
    sounds: [
      { event: "Paid", sound: "paid" },
      { event: "Declined or expired", sound: "tock" },
      { event: "Payment failed", sound: "wrong" },
    ],
    name: "Payment approval",
    summary: "A request to spend money that waits for a yes, then folds into a single row.",
    file: "payment-approval.tsx",
    source: approvalSrc,
    Preview: ApprovalPreview,
    caption: "An agent asks to pay ₹1,299. Pay or decline (or press Esc) and the card folds into one row. Reset to try again.",
    usage: `import { PaymentApproval } from "@/components/ui/payment-approval";

<PaymentApproval
  requester={{ name: "Shopping agent", note: "Asked just now" }}
  payee={{ name: "Mango Mart", note: "mangomart@axl" }}
  amount={1299}
  reason="Weekly groceries"
  limitNote="Over your ₹1,000 auto-pay limit, so it's asking you."
  limitTone="over"
  expiresIn={300}
  // Hand off to your gateway or UPI approval. Hop never moves money.
  onApprove={() => payments.approve(requestId)}
  onDecline={() => payments.decline(requestId)}
/>`,
    props: [
      { name: "requester / payee", type: "{ name, note?, icon? }", description: "Who is asking and who gets the money." },
      { name: "amount", type: "number", description: "How much." },
      { name: "onApprove", type: "() => Promise", description: "Do the payment through your gateway or UPI. Reject to show an error and keep the card open." },
      { name: "onDecline / onExpire", type: "() => void", default: "—", description: "Called when they decline or time runs out." },
      { name: "reason / details", type: "string / { label, value }[]", default: "—", description: "Why, and any extra rows." },
      { name: "limitNote / limitTone", type: 'string / "ok" | "over"', default: "—", description: "A line about limits; over tints it as a warning." },
      { name: "expiresIn", type: "number", default: "—", description: "Seconds until the request expires. Turns red in the last 30." },
      { name: "currency / locale", type: "string / string", default: '"₹" / "en-IN"', description: "Formatting." },
    ],
    notes: [
      "UI only: Pay calls onApprove, where your gateway or the person's UPI app does the real approval.",
      "With focus inside the card, Esc declines and Cmd or Ctrl + Enter pays.",
      "The button keeps one name through the action: Pay ₹1,299, Paying, then Paid ₹1,299.",
      "After an answer the card becomes one row and takes focus, so screen readers hear the result.",
    ],
  },
  {
    id: "payment-picker",
    group: "Confirm",
    sounds: [{ event: "Method chosen", sound: "tap" }],
    name: "Payment picker",
    summary: "Choose how to pay, UPI first. The chosen method opens to say what happens next.",
    file: "payment-picker.tsx",
    source: pickerSrc,
    Preview: PickerPreview,
    caption: "Pick a method. The highlight slides over and the row explains the next screen. Arrow keys work too.",
    usage: `import { PaymentPicker } from "@/components/ui/payment-picker";

const [method, setMethod] = useState("phonepe");

<PaymentPicker
  value={method}
  onChange={setMethod}
  methods={[
    { id: "phonepe", kind: "upi", title: "PhonePe", subtitle: "meera@ybl",
      detail: "PhonePe opens next. Approve there with your UPI PIN." },
    { id: "hdfc", kind: "card", title: "HDFC Millennia •• 4417", subtitle: "Expires 08/28" },
    { id: "nb", kind: "netbanking", title: "Netbanking" },
  ]}
/>`,
    props: [
      { name: "methods", type: "PaymentMethod[]", description: "{ id, kind, title, subtitle?, detail?, tag?, icon?, disabled? }. kind is upi, card, netbanking, wallet or other." },
      { name: "value / onChange", type: "string / (id) => void", description: "The chosen method." },
      { name: "headings", type: "Partial<Record<kind, string>>", default: "UPI, Cards…", description: "Rename group headings, or pass an empty string to hide one." },
      { name: "label", type: "string", default: '"Payment method"', description: "Name for screen readers." },
    ],
    notes: [
      "A radio group: arrow keys, Home and End move between methods, and disabled ones are skipped.",
      "Show saved methods by name and last four digits only. Card numbers and UPI PINs are entered on your gateway's or the UPI app's own screen.",
      "Put the method in the pay button too, e.g. Pay ₹1,299 with PhonePe.",
    ],
  },
  {
    id: "card-stack",
    group: "Money",
    sounds: [{ event: "Card pulled to the top", sound: "slot" }],
    name: "Card stack",
    summary: "Saved cards as a stack. Tap one and it slides to the top while the rest make room.",
    file: "card-stack.tsx",
    source: cardStackSrc,
    Preview: CardStackPreview,
    caption: "Tap a card below the top one. It slides up and opens; the others settle into tabs. Arrow keys cycle.",
    usage: `import { CardStack } from "@/components/ui/card-stack";

<CardStack
  value={cardId}
  onChange={setCardId}
  cards={[
    { id: "hdfc", name: "HDFC Millennia", last4: "4417", network: "VISA", expiry: "08/28",
      tag: "Default", background: "linear-gradient(135deg,#0f2f5c,#1d5fa8)" },
    { id: "sbi", name: "SBI SimplyCLICK", last4: "3310", network: "RuPay" },
  ]}
/>`,
    props: [
      { name: "cards", type: "SavedCard[]", description: "{ id, name, last4, network?, expiry?, background?, color?, tag? }. Last four digits only." },
      { name: "value / onChange", type: "string / (id) => void", description: "The open card." },
      { name: "peek", type: "number", default: "44", description: "How much of each closed card shows, in px." },
      { name: "label", type: "string", default: '"Saved cards"', description: "Name for screen readers." },
    ],
    notes: [
      "Sizes itself to its container (container query units), so it fits a phone or a sidebar.",
      "Each card is a radio with a full spoken name, e.g. HDFC Millennia, VISA ending 4417, expires 08/28.",
      "Never pass a full card number. The component only has room for the last four.",
    ],
  },
  {
    id: "autopay-list",
    group: "Money",
    sounds: [
      { event: "Paused or revoked", sound: "tock" },
      { event: "Resumed", sound: "pop" },
    ],
    name: "AutoPay list",
    summary: "Standing payments like UPI AutoPay, with what's due this month on top. Pause one and the total rolls down.",
    file: "autopay-list.tsx",
    source: autopaySrc,
    Preview: AutopayPreview,
    caption: "Pause a mandate and watch the total roll. Open one to see its limit; Revoke asks once, inline.",
    usage: `import { AutopayList } from "@/components/ui/autopay-list";

<AutopayList
  mandates={mandates}
  // Do the real change with your PSP or bank here.
  onPauseChange={(id, paused) => api.setMandatePaused(id, paused)}
  onRevoke={(id) => api.revokeMandate(id)}
/>`,
    props: [
      { name: "mandates", type: "Mandate[]", description: "{ id, name, amount, frequency, next, paused?, dueThisPeriod?, details?, icon? }." },
      { name: "onPauseChange", type: "(id, paused) => void", description: "Pause or resume. Update your list when it succeeds." },
      { name: "onRevoke", type: "(id) => void", default: "—", description: "Revoke for good. Leave out to hide Revoke." },
      { name: "totalLabel", type: "string", default: '"Due this month"', description: "Label above the total." },
      { name: "currency / locale", type: "string / string", default: '"₹" / "en-IN"', description: "Formatting." },
    ],
    notes: [
      "The total counts mandates that aren't paused and are due this period, and rolls with Number ticker, which installs with it.",
      "Pause buttons are toggle buttons (aria-pressed) with the mandate in their name, e.g. Pause Netflix.",
      "Revoke is destructive, so it asks once inline and says what happens: future debits stop.",
    ],
  },
  {
    id: "quick-actions",
    group: "Layout",
    sounds: [
      { event: "An action finished", sound: "pop" },
      { event: "An action failed", sound: "wrong" },
    ],
    name: "Quick actions",
    summary: "The things you can do with a payment in one row. The one you point at grows to show its name and confirms in place.",
    file: "quick-actions.tsx",
    source: quickActionsSrc,
    Preview: QuickActionsPreview,
    caption: "Point at or tab to an icon: it grows to show its name. Click it and the label confirms, like Receipt shared.",
    usage: `import { QuickActions } from "@/components/ui/quick-actions";
import { Repeat, Share2, Flag } from "lucide-react";

<QuickActions
  label="Payment actions"
  actions={[
    { id: "again", label: "Pay again", icon: <Repeat />, onSelect: payAgain },
    { id: "share", label: "Share receipt", icon: <Share2 />, done: "Receipt shared", onSelect: share },
    { id: "report", label: "Report", icon: <Flag />, tone: "danger", done: "Reported", onSelect: report },
  ]}
/>`,
    props: [
      { name: "actions", type: "QuickAction[]", description: "{ id, label, icon, done?, tone?, onSelect }. onSelect can return a promise; a rejection plays the error sound." },
      { name: "primary", type: "string", default: "first action", description: "Whose label shows when nothing is pointed at." },
      { name: "label", type: "string", default: '"Actions"', description: "Name for the toolbar." },
    ],
    notes: [
      "A toolbar: Tab reaches it once, then arrow keys, Home and End move between actions.",
      "Icon-only actions keep their name for screen readers, and the result is announced.",
      "Keep it to five actions or fewer so it fits a phone.",
    ],
  },
  {
    id: "action-button",
    sounds: [
      { event: "Pressed", sound: "tap" },
      { event: "Done", sound: "success" },
      { event: "Failed", sound: "wrong" },
    ],
    group: "Confirm",
    name: "Action button",
    summary: "One button for the whole life of an action: ready, working, done.",
    file: "action-button.tsx",
    source: actionButtonSrc,
    Preview: CheckoutPreview,
    caption: "Pay, then tick the box to see the error state. The button resizes to fit each label.",
    usage: `import { ActionButton } from "@/components/ui/action-button";

<ActionButton
  label="Pay ₹589"
  loadingLabel="Paying"
  successLabel="Paid"
  errorLabel="Card declined"
  onAction={() => fetch("/api/pay", { method: "POST" })}
/>`,
    props: [
      { name: "label", type: "string", description: "What the button says before it runs." },
      { name: "onAction", type: "() => Promise<unknown>", description: "The work. Resolve for success, reject for error." },
      { name: "loadingLabel", type: "string", default: '"Working"', description: "Shown while the action runs." },
      { name: "successLabel", type: "string", default: '"Done"', description: "Past tense of label, shown after success." },
      { name: "errorLabel", type: "string", default: '"Try again"', description: "Shown after the action fails." },
      { name: "resetAfter", type: "number", default: "1800", description: "Milliseconds before the button returns to ready." },
      { name: "className", type: "string", default: "—", description: "Extra classes, e.g. w-full." },
    ],
    notes: [
      "Uses aria-busy while working and aria-live so screen readers hear each new label.",
      "Ignores extra clicks while an action is running.",
      "Keep one action name through the flow: Pay, Paying, Paid.",
    ],
  },
  {
    id: "number-ticker",
    sounds: [],
    group: "Money",
    name: "Number ticker",
    summary: "Numbers roll to their new value digit by digit, like an odometer.",
    file: "number-ticker.tsx",
    source: numberTickerSrc,
    Preview: WalletPreview,
    caption: "Add money or spend. Only the digits that change roll, and Indian grouping is kept.",
    usage: `import { NumberTicker } from "@/components/ui/number-ticker";

<NumberTicker value={balance} prefix="₹" locale="en-IN" className="text-5xl font-bold" />`,
    props: [
      { name: "value", type: "number", description: "The number to show. Change it and the digits roll." },
      { name: "prefix", type: "string", default: '""', description: "Text before the number, e.g. ₹ or $." },
      { name: "suffix", type: "string", default: '""', description: "Text after the number, e.g. %." },
      { name: "locale", type: "string", default: '"en-US"', description: "Grouping style. en-IN gives 1,00,000." },
      { name: "decimals", type: "number", default: "0", description: "Decimal places to show." },
      { name: "className", type: "string", default: "—", description: "Size and weight go here." },
    ],
    notes: [
      "Screen readers get the plain formatted value; the rolling digits are hidden from them.",
      "Uses tabular figures so the width stays steady while digits roll.",
    ],
  },
  {
    id: "expand-card",
    sounds: [
      { event: "Card opens", sound: "reveal" },
    ],
    group: "Layout",
    name: "Expand card",
    summary: "A list row grows into a full card right where it was tapped.",
    file: "expand-card.tsx",
    source: expandSrc,
    Preview: ActivityPreview,
    caption: "Open a row. The icon and title travel with the card, and Escape puts it back.",
    usage: `import { ExpandCardList } from "@/components/ui/expand-card";

<ExpandCardList
  items={[
    {
      id: "coffee",
      title: "Third Wave Coffee",
      subtitle: "₹340, Indiranagar",
      media: "☕",
      details: <p>Paid with UPI.</p>,
    },
  ]}
/>`,
    props: [
      { name: "items", type: "ExpandItem[]", description: "The rows. Each has id, title, subtitle, media and details." },
      { name: "items[].media", type: "ReactNode", description: "A small visual: an icon, an image or an emoji." },
      { name: "items[].details", type: "ReactNode", description: "Shown only once the card is open." },
    ],
    notes: [
      "The open card is a dialog with aria-modal and a label; Escape and the scrim close it.",
      "Focus moves to the close button without scrolling the page.",
    ],
  },
  {
    id: "step-tray",
    sounds: [
      { event: "Next or back", sound: "pop", arg: 2 },
    ],
    group: "Layout",
    name: "Step tray",
    summary: "A tray that walks people through one decision at a time.",
    file: "step-tray.tsx",
    source: traySrc,
    Preview: TransferPreview,
    caption: "Send money. The tray's height follows each step, and steps slide the way you're going.",
    usage: `import { StepTray } from "@/components/ui/step-tray";

<StepTray
  open={open}
  onClose={() => setOpen(false)}
  steps={[
    { title: "Who are you paying?", content: <ContactPicker /> },
    { title: "How much?", content: <AmountChips /> },
    { title: "Send ₹500 to Rahul?", content: <Summary /> },
  ]}
  footer={({ next, isLast }) =>
    isLast ? <ActionButton label="Send ₹500" onAction={send} /> : <button onClick={next}>Continue</button>
  }
/>`,
    props: [
      { name: "open", type: "boolean", description: "Whether the tray is showing." },
      { name: "onClose", type: "() => void", description: "Called by the close button and the scrim." },
      { name: "steps", type: "{ title: string; content: ReactNode }[]", description: "One entry per step, in order." },
      { name: "footer", type: "(api) => ReactNode", description: "The bottom action. Gets step, next, back and isLast." },
    ],
    notes: [
      "Place it inside a positioned container; it fills that container, not the whole page.",
      "The back button hides on the first step, and the dots show where you are.",
    ],
  },
  {
    id: "toast-stack",
    sounds: [
      { event: "Toast arrives", sound: "drip" },
    ],
    group: "Feedback",
    name: "Toast stack",
    summary: "Notifications pile into a tidy stack that fans out on hover.",
    file: "toast-stack.tsx",
    source: toastSrc,
    Preview: EventsPreview,
    caption: "Fire a few events, then hover the stack in the bottom-right corner.",
    usage: `import { ToastProvider, useToast } from "@/components/ui/toast-stack";

// Once, near the root:
<ToastProvider>{children}</ToastProvider>

// Anywhere inside it:
const { toast } = useToast();
toast({ title: "Payment received", description: "₹1,200 from Aditi" });`,
    props: [
      { name: "duration", type: "number", default: "5000", description: "Milliseconds each toast stays (on ToastProvider)." },
      { name: "toast({ title })", type: "string", description: "Bold first line." },
      { name: "toast({ description })", type: "string", default: "—", description: "Optional second line." },
      { name: "toast({ icon })", type: "ReactNode", default: "—", description: "Optional icon on the left." },
    ],
    notes: [
      "The stack is an aria-live region, so new toasts are announced.",
      "Keyboard focus on the stack fans it out, the same as hover.",
      "Shows three at a time; older ones wait their turn.",
    ],
  },
  {
    id: "copy-button",
    sounds: [
      { event: "Copied", sound: "snap" },
    ],
    group: "Feedback",
    name: "Copy button",
    summary: "The copy icon turns into a check, then quietly turns back.",
    file: "copy-button.tsx",
    source: copyButtonSrc,
    Preview: ReferralPreview,
    caption: "Copy the link. Falls back to a hidden text area where the clipboard API is blocked.",
    usage: `import { CopyButton } from "@/components/ui/copy-button";

<CopyButton value="https://hopui.dev/r/meera-7Q2X" label="Copy referral link" />`,
    props: [
      { name: "value", type: "string", description: "The text to put on the clipboard." },
      { name: "label", type: "string", default: '"Copy"', description: "Accessible name, e.g. Copy install command." },
      { name: "className", type: "string", default: "—", description: "Extra classes for the 36px button." },
    ],
    notes: ["Its accessible name changes to Copied for a moment after a successful copy."],
  },
  {
    id: "segmented-tabs",
    sounds: [
      { event: "Tab chosen, higher to the right", sound: "pop", arg: 2 },
    ],
    group: "Layout",
    name: "Segmented tabs",
    summary: "The selected pill slides between tabs, and the content follows in the same direction.",
    file: "segmented-tabs.tsx",
    source: tabsSrc,
    Preview: TabsPreview,
    caption: "Switch between Send, Receive and Swap, or use the arrow keys once a tab has focus.",
    usage: `import { SegmentedTabs, TabSwap } from "@/components/ui/segmented-tabs";

const tabs = [
  { value: "send", label: "Send" },
  { value: "receive", label: "Receive" },
  { value: "swap", label: "Swap" },
];
const [tab, setTab] = useState("send");

<SegmentedTabs tabs={tabs} value={tab} onChange={setTab} label="Wallet actions" />
<TabSwap index={tabs.findIndex((t) => t.value === tab)}>
  {tab === "send" ? <SendForm /> : tab === "receive" ? <ReceiveCard /> : <SwapForm />}
</TabSwap>`,
    props: [
      { name: "tabs", type: "{ value, label, icon? }[]", description: "The tabs, in order." },
      { name: "value", type: "string", description: "The selected tab's value." },
      { name: "onChange", type: "(value) => void", description: "Called with the tab the person picks." },
      { name: "label", type: "string", description: "Name of the tab list for screen readers." },
      { name: "TabSwap index", type: "number", description: "Selected tab's position. Sets the slide direction." },
      { name: "className", type: "string", default: "—", description: "Extra classes, e.g. w-full." },
    ],
    notes: [
      "Uses role tablist, tab and tabpanel. Only the selected tab is in the tab order; arrows move between tabs.",
      "Content moving right means you went right. Direction always matches the pill.",
    ],
  },
  {
    id: "status-pill",
    sounds: [
      { event: "Moves to a new working state", sound: "detent", arg: 0.4 },
      { event: "Turns success", sound: "success" },
      { event: "Turns danger", sound: "wrong" },
    ],
    group: "Confirm",
    name: "Status pill",
    summary: "A dark pill that follows a task through its states, reshaping to fit each one.",
    file: "status-pill.tsx",
    source: statusSrc,
    Preview: StatusPreview,
    caption: "Check the payment to watch it move through Simulating and Analyzing to a result.",
    usage: `import { StatusPill } from "@/components/ui/status-pill";

<StatusPill label="Analyzing" detail="Checking the recipient" tone="working" />
<StatusPill label="Safe to send" detail="Known contact, no flags" tone="success" />`,
    props: [
      { name: "label", type: "string", description: "Short state name. A new label rolls in." },
      { name: "detail", type: "string", default: "—", description: "Optional second line." },
      { name: "tone", type: '"neutral" | "working" | "success" | "danger"', default: '"neutral"', description: "Sets the icon and colour." },
      { name: "icon", type: "ReactNode", default: "—", description: "Replaces the tone's icon." },
      { name: "className", type: "string", default: "—", description: "Extra classes." },
    ],
    notes: [
      "It's a role status live region, so screen readers announce each new state.",
      "Keep labels to one or two words so the pill stays compact.",
    ],
  },
  {
    id: "scrub-chart",
    sounds: [
      { event: "Each point you pass, pitched by its value", sound: "detent", arg: 0.7 },
    ],
    group: "Money",
    name: "Scrub chart",
    summary: "Drag across the chart and the value rolls to whatever sits under your finger.",
    file: "scrub-chart.tsx",
    source: chartSrc,
    Preview: ChartPreview,
    caption: "Hover or drag across the line. Focus the chart and use the arrow keys to step through days.",
    usage: `import { ScrubChart } from "@/components/ui/scrub-chart";

<ScrubChart
  data={[{ label: "1 Dec", value: 182000 }, { label: "2 Dec", value: 184350 } /* … */]}
  prefix="₹"
  locale="en-IN"
  restingLabel="Past 30 days"
/>`,
    props: [
      { name: "data", type: "{ label, value }[]", description: "Points in time order." },
      { name: "prefix", type: "string", default: '""', description: "Text before the value, e.g. ₹." },
      { name: "locale", type: "string", default: '"en-US"', description: "Number grouping, e.g. en-IN." },
      { name: "decimals", type: "number", default: "0", description: "Decimal places." },
      { name: "height", type: "number", default: "160", description: "Chart height in pixels." },
      { name: "restingLabel", type: "string", default: '""', description: "Shown when nobody is scrubbing." },
      { name: "className", type: "string", default: "—", description: "Extra classes." },
    ],
    notes: [
      "Installs Number ticker with it, since the value on top is a ticker.",
      "The chart is a slider for assistive tech: it reads the date and value under the cursor.",
      "The line after the cursor fades back so the part you've scrubbed through stands out.",
    ],
  },
  {
    id: "swipe-button",
    sounds: [
      { event: "Handle passes each tenth of the track", sound: "ratchet", arg: 0.6 },
      { event: "Reaches the end", sound: "latch" },
      { event: "Action done", sound: "success" },
      { event: "Action failed", sound: "wrong" },
    ],
    group: "Confirm",
    name: "Swipe button",
    summary: "Slide to confirm, for actions that deserve a deliberate gesture.",
    file: "swipe-button.tsx",
    source: swipeSrc,
    Preview: SwipePreview,
    caption: "Drag the handle to the end. Let go early and it springs back.",
    usage: `import { SwipeButton } from "@/components/ui/swipe-button";

<SwipeButton
  label="Slide to send ₹500"
  loadingLabel="Sending"
  successLabel="Sent"
  onConfirm={() => fetch("/api/send", { method: "POST" })}
/>`,
    props: [
      { name: "label", type: "string", description: "Instruction on the track." },
      { name: "onConfirm", type: "() => Promise<unknown>", description: "Runs once the handle reaches the end." },
      { name: "loadingLabel", type: "string", default: '"Working"', description: "Shown while onConfirm runs." },
      { name: "successLabel", type: "string", default: '"Done"', description: "Shown after it resolves." },
      { name: "resetAfter", type: "number", default: "2000", description: "Milliseconds before resetting. 0 stays done." },
      { name: "className", type: "string", default: "—", description: "Extra classes." },
    ],
    notes: [
      "Keyboard users press Enter or Space on the handle to confirm, no dragging needed.",
      "If onConfirm rejects, the handle slides back so the person can try again.",
    ],
  },
  {
    id: "waitlist-input",
    sounds: [
      { event: "Joined", sound: "success" },
      { event: "Invalid email or failed", sound: "wrong" },
    ],
    group: "Growth",
    name: "Waitlist input",
    summary: "An email field that folds into its own confirmation once someone joins.",
    file: "waitlist-input.tsx",
    source: waitlistSrc,
    Preview: WaitlistPreview,
    caption: "Try joining with a broken address first to see the shake and the hint.",
    usage: `import { WaitlistInput } from "@/components/ui/waitlist-input";

<WaitlistInput
  buttonLabel="Join waitlist"
  onSubmit={(email) => fetch("/api/waitlist", { method: "POST", body: JSON.stringify({ email }) })}
/>`,
    props: [
      { name: "onSubmit", type: "(email: string) => Promise<unknown>", description: "Saves the email. Reject to show errorMessage." },
      { name: "buttonLabel", type: "string", default: '"Join waitlist"', description: "Button text." },
      { name: "placeholder", type: "string", default: '"you@example.com"', description: "Field placeholder." },
      { name: "successTitle", type: "string", default: '"You\'re on the list"', description: "First line after joining." },
      { name: "successMessage", type: "(email) => string", default: "—", description: "Second line after joining." },
      { name: "errorMessage", type: "string", default: "—", description: "Shown when onSubmit rejects." },
      { name: "className", type: "string", default: "—", description: "Extra classes." },
    ],
    notes: [
      "The field has a real label, and errors are linked with aria-describedby and announced with role alert.",
      "Hints say what to fix, not just that something is wrong.",
    ],
  },
  {
    id: "reorder-list",
    sounds: [
      { event: "Row moves to a new place", sound: "slot" },
    ],
    group: "Layout",
    name: "Reorder list",
    summary: "Put things in your own order by dragging. The others slide out of the way.",
    file: "reorder-list.tsx",
    source: reorderSrc,
    Preview: ReorderPreview,
    caption: "Drag a row by its handle, or focus a handle and press Alt with the up or down arrow.",
    usage: `import { ReorderList } from "@/components/ui/reorder-list";

const [tokens, setTokens] = useState([{ id: "btc", name: "Bitcoin" }, { id: "eth", name: "Ethereum" }]);

<ReorderList
  items={tokens}
  onReorder={setTokens}
  itemName="token"
  renderItem={(t) => <span>{t.name}</span>}
/>`,
    props: [
      { name: "items", type: "{ id: string }[]", description: "The rows, each with a stable id." },
      { name: "onReorder", type: "(items) => void", description: "Called with the new order." },
      { name: "renderItem", type: "(item) => ReactNode", description: "One row's content. The handle is added for you." },
      { name: "itemName", type: "string", default: '"item"', description: "Used in the handle's accessible name." },
      { name: "className", type: "string", default: "—", description: "Extra classes." },
    ],
    notes: [
      "Only the handle starts a drag, so buttons and text inside rows still work.",
      "Alt with an arrow key moves the focused row, and focus stays on its handle.",
    ],
  },
  {
    id: "savings-goal",
    group: "Money",
    sounds: [
      { event: "A milestone notch lights up", sound: "slot" },
      { event: "Goal reached", sound: "success" },
    ],
    name: "Savings goal",
    summary: "A ring that fills toward a goal, lights up milestones and celebrates when you get there.",
    file: "savings-goal.tsx",
    source: savingsSrc,
    Preview: SavingsPreview,
    caption: "Add money to fill the ring. Notches light up at 25, 50 and 75%; reaching the goal gets a small burst.",
    usage: `import { SavingsGoal } from "@/components/ui/savings-goal";

<SavingsGoal saved={32500} goal={50000} label="Goa trip in March" />`,
    props: [
      { name: "saved / goal", type: "number / number", description: "Saved so far and the target." },
      { name: "label", type: "string", default: '"Savings goal"', description: "What it's for." },
      { name: "milestones", type: "number[]", default: "[0.25, 0.5, 0.75]", description: "Fractions of the goal that get a notch." },
      { name: "size", type: "number", default: "168", description: "Ring size in px." },
      { name: "onReach", type: "() => void", default: "—", description: "Called once when the goal is first reached." },
      { name: "currency / locale", type: "string / string", default: '"₹" / "en-IN"', description: "Formatting." },
    ],
    notes: [
      "The ring is a progressbar with a readable value, e.g. ₹32,500 of ₹50,000 saved, 65%.",
      "The amount rolls with Number ticker, which installs with it.",
      "Only reaching the goal gets the burst. Milestones get a quiet notch.",
    ],
  },
  {
    id: "transaction-feed",
    group: "Money",
    sounds: [
      { event: "Money in arrives", sound: "drip" },
      { event: "Money out arrives", sound: "tock" },
    ],
    name: "Transaction feed",
    summary: "An activity list where new payments slide in at the top and the list makes room.",
    file: "transaction-feed.tsx",
    source: feedSrc,
    Preview: FeedPreview,
    caption: "Tap New payment. The list makes room, the row slides in and glows for a moment. Money in is green.",
    usage: `import { TransactionFeed } from "@/components/ui/transaction-feed";

<TransactionFeed
  items={[
    { id: "t2", title: "Aditi Rao", subtitle: "Just now", amount: 1200 },
    { id: "t1", title: "Third Wave Coffee", subtitle: "Today", amount: -340 },
  ]}
/>`,
    props: [
      { name: "items", type: "Transaction[]", description: "Newest first: { id, title, subtitle?, amount, icon? }. Positive amounts are money in." },
      { name: "max", type: "number", default: "6", description: "Rows to show." },
      { name: "emptyLabel", type: "string", default: '"No payments yet…"', description: "Shown when there are none." },
      { name: "currency / locale", type: "string / string", default: '"₹" / "en-IN"', description: "Formatting." },
    ],
    notes: [
      "Rows already there on first render don't animate; only new ones do.",
      "New payments are announced to screen readers, e.g. Received ₹1,200 from Aditi Rao.",
      "Amounts say Received or Paid for screen readers, not just + and −.",
    ],
  },
  {
    id: "pricing-toggle",
    group: "Growth",
    sounds: [{ event: "Period switched", sound: "snap" }],
    name: "Pricing toggle",
    summary: "The monthly / yearly switch: a sliding pill, a savings badge that pops, prices that roll.",
    file: "pricing-toggle.tsx",
    source: pricingSrc,
    Preview: PricingPreview,
    caption: "Switch to Yearly. The badge pops and the prices roll to their yearly values.",
    usage: `import { PricingToggle } from "@/components/ui/pricing-toggle";
import { NumberTicker } from "@/components/ui/number-ticker";

const [period, setPeriod] = useState<"monthly" | "yearly">("monthly");

<PricingToggle value={period} onChange={setPeriod} badge="Save 20%" />
<NumberTicker value={period === "yearly" ? 399 : 499} prefix="₹" />`,
    props: [
      { name: "value / onChange", type: "T / (v: T) => void", description: "The selected period." },
      { name: "options", type: "{ value, label }[]", default: "Monthly, Yearly", description: "Two or more periods." },
      { name: "badge", type: "string", default: "—", description: "Badge on the last option, e.g. Save 20%." },
      { name: "label", type: "string", default: '"Billing period"', description: "Name for screen readers." },
    ],
    notes: [
      "A radio group: arrow keys move between periods, and only the selected one is in the tab order.",
      "Pair it with Number ticker so prices roll instead of jumping.",
    ],
  },
];
