/** When to reach for each component, and when something else fits better. Shown on every docs page. */
export const GUIDANCE: Record<string, { use: string[]; avoid: string[] }> = {
  "send-money-flow": {
    use: ["A person-to-person or UPI send where amount, review, approval and receipt happen in one place", "Wallet apps where sending money is the main job of the screen"],
    avoid: ["Shop checkouts with a cart and address: those need different steps", "Collecting a UPI PIN or card details yourself: hand that to your PSP or gateway through authorize"],
  },
  "amount-input": {
    use: ["Entering how much to send, add or withdraw, with a limit that matters", "Mobile-first money screens where a keypad beats the system keyboard"],
    avoid: ["Ordinary numeric form fields like quantity or age: use a normal input", "Long forms where the amount is one field among many"],
  },
  "balance-reveal": {
    use: ["A balance people may not want shown on a shared or public screen", "Wallet home screens and account summaries"],
    avoid: ["Numbers nobody needs to hide, like a cart total", "Anything that must stay visible for the screen to make sense"],
  },
  "payment-receipt": {
    use: ["The screen right after money moves, whether it worked, is pending or failed", "Order and transfer confirmations that need a copyable reference"],
    avoid: ["Lists of past payments: use Transaction feed", "Small inline confirmations like saved settings: a toast is enough"],
  },
  "otp-input": {
    use: ["Sign-in codes sent by SMS or email", "Your own app's lock passcode"],
    avoid: ["UPI PINs, ATM PINs or card OTPs: those belong on NPCI's or the bank's secure screen", "Codes longer than about 8 characters: use a normal input"],
  },
  "action-button": {
    use: ["An action that takes a moment and can succeed or fail, like Save, Pay or Retry", "Places where people should see the result without a separate toast"],
    avoid: ["Instant actions with no waiting: a plain button is fine", "Actions that need a deliberate gesture before they run: use Swipe button"],
  },
  "number-ticker": {
    use: ["Values that change while someone watches: balances, prices, totals", "Pairing with Pricing toggle or Savings goal so numbers roll instead of jump"],
    avoid: ["Static numbers that never change on screen", "Long tables of numbers: animating every cell is noise"],
  },
  "expand-card": {
    use: ["A list where one row opens into full details without leaving the page", "Cards with a short summary and a longer body"],
    avoid: ["Content long enough to deserve its own page", "Several rows open at once: use an accordion or a details page"],
  },
  "step-tray": {
    use: ["A short decision in a few steps, like choosing a payment method then confirming", "Mobile flows that should keep the page behind them in view"],
    avoid: ["Long multi-page forms", "A single yes-or-no question: use a confirm dialog"],
  },
  "toast-stack": {
    use: ["Brief confirmations that don't need an answer: copied, saved, sent", "Several notifications that may arrive close together"],
    avoid: ["Errors that block the person: show them where the problem is", "Anything people must act on: use an inline message or dialog"],
  },
  "copy-button": {
    use: ["Copying references, UPI IDs, account numbers shown on screen, or code", "Any value people will paste somewhere else"],
    avoid: ["Long text people might want to select part of", "Secrets that shouldn't sit on screen at all"],
  },
  "segmented-tabs": {
    use: ["Two to five views of the same thing, like Send, Receive and Scan", "Filters where one option is always selected"],
    avoid: ["More than five options: use a select or a list", "Navigation between unrelated pages: use real links"],
  },
  "status-pill": {
    use: ["A task that moves through steps someone waits on: contacting bank, paying, confirming", "Live status in a header or above a card"],
    avoid: ["Status that never changes: a static badge is enough", "Long messages: the pill is for a few words"],
  },
  "scrub-chart": {
    use: ["Price or balance history where people want the value at a point in time", "Portfolio and stock screens"],
    avoid: ["Comparing several series at once: use a full charting library", "Data people need to read precisely: show a table too"],
  },
  "swipe-button": {
    use: ["Actions worth a deliberate gesture: pay, transfer, confirm order", "Preventing accidental taps on mobile"],
    avoid: ["Everyday, reversible actions: a normal button is faster", "Desktop-only screens where dragging feels slow"],
  },
  "waitlist-input": {
    use: ["Collecting emails for a launch or waitlist", "A single-field signup in a hero or footer"],
    avoid: ["Forms with several fields", "Sign-in, where people expect a full form with a password or code step"],
  },
  "reorder-list": {
    use: ["Letting people set their own order: payment methods, favourites, quick-send contacts", "Short lists where order matters"],
    avoid: ["Long lists: sorting or search works better than dragging", "Order that the app should decide, like newest first"],
  },
  "savings-goal": {
    use: ["Progress toward a money target: a trip, an emergency fund, a gadget", "Goals with milestones worth noticing"],
    avoid: ["Spending limits or budgets running out: that needs warning colours, not a celebration", "Progress that isn't about money, like profile completion"],
  },
  "transaction-feed": {
    use: ["Recent activity on a wallet or account home", "Feeds where new payments arrive while people watch"],
    avoid: ["Full statements with search, filters and export: use a table", "Very long histories: paginate or virtualize"],
  },
  "pricing-toggle": {
    use: ["Monthly and yearly billing on a pricing page", "Any two or three periods with a saving worth pointing out"],
    avoid: ["More than three options: use a select", "Switching between unrelated plans: use Segmented tabs or cards"],
  },
  "payment-approval": {
    use: ["Someone or something asks to spend money and a person should say yes first: an AI agent, a family member, a UPI collect request", "Requests that expire if nobody answers"],
    avoid: ["Payments the person started themselves: use Swipe button or Send money flow", "Many requests at once that people triage in bulk: use a list with bulk actions"],
  },
  "payment-picker": {
    use: ["Checkout screens where people choose UPI, a saved card or netbanking", "Settings where people pick a default way to pay"],
    avoid: ["Typing a new card number: use your gateway's secure card fields", "Just two options: Segmented tabs is lighter"],
  },
  "card-stack": {
    use: ["A wallet or cards screen where people pick which saved card to use or manage", "Showing a few cards with one in focus"],
    avoid: ["More than about six cards: use a list", "Adding a new card: that's your gateway's secure form"],
  },
  "autopay-list": {
    use: ["UPI AutoPay mandates, subscriptions and SIPs that debit on a schedule", "Letting people pause a standing payment and see the month change"],
    avoid: ["Payments that already happened: use Transaction feed", "One-off scheduled payments: a simple list with a date is enough"],
  },
  "quick-actions": {
    use: ["Three to five actions on a payment, receipt or contact: pay again, split, share, report", "Tight spaces where icons fit but labels don't, all the time"],
    avoid: ["One main action: use a normal button", "Actions people need to read before choosing: show full labels"],
  },
  "checkout-flow": {
    use: ["Paying for an order or cart in one go", "A starting point for your own checkout: copy it and change the steps"],
    avoid: ["Person-to-person transfers: use Send money", "Collecting card details yourself: keep those in your gateway's secure fields"],
  },
  "upgrade-flow": {
    use: ["Moving from a free plan to a paid one, monthly or yearly", "Any plan change where people should see the renewal before they pay"],
    avoid: ["One-off purchases: use Checkout", "Complex plan builders with add-ons and seats: start from Pricing toggle instead"],
  },
  "split-bill": {
    use: ["Sharing a bill one person has already paid: dinner, a cab, a trip", "Keeping track of who has paid you back"],
    avoid: ["Paying a merchant together at the till: use Checkout", "Running tabs between flatmates over months: that needs a ledger, not a one-off split"],
  },
  "wallet-home": {
    use: ["The home screen of a wallet or UPI app", "A demo or prototype that needs a believable money app quickly"],
    avoid: ["Bank dashboards with many accounts: compose your own from the parts", "Desktop admin screens: it's sized for phones"],
  },
};
