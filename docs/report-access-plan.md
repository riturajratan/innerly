# Full report access

## What the buyer receives

Check-ins and reading the on-screen report remain free. A $1 one-time purchase
covers the chosen account report. The $2 monthly and $19 yearly subscriptions
cover PDF exports of saved reports during the captured paid period. The
customer can cancel through their Paddle receipt or https://paddle.net/.
No lifetime price is supported.

## Launch controls

- Setting `PADDLE_CHECKOUT_ENABLED` to `false` disables new orders. Keep
  `BILLING_ENABLED` off. It belongs to the separate Razorpay integration.
- While `PADDLE_LAUNCH_TEST_ONLY` is true, only the configured Clerk user can
  start the one-time report checkout at /checkout?plan=report. The server
  applies the single-use price-restricted discount. Verify a $0 total before
  proceeding. Never use a real payment method in automated tests.
- Confirm a completed transaction, a successful notification delivery, access
  for the selected report and both PDF views. Archive the test discount in
  Paddle after use. Remove the private test configuration when opening sales.
- The public checkout reads /api/config and uses /checkout as the default
  payment link. Only Paddle.js public tokens belong in the client. Keep the
  webhook signing secret in an encrypted Worker binding.
- Sandbox deployments need separate D1, Clerk test credentials, a separate
  HTTPS origin, PADDLE_ENVIRONMENT=sandbox, PADDLE_SANDBOX_CLIENT_TOKEN,
  PADDLE_SANDBOX_WEBHOOK_SECRET and PADDLE_SANDBOX_PRICE_REPORT, _MONTHLY
  and _YEARLY. Do not configure the live secret there.

## Access and reconciliation

The authenticated checkout endpoint checks report ownership and generates
a random checkout ID. Only this identifier goes to Paddle as custom data.
The webhook verifies the signature, date, price, currency, captured total
and renewal period. The only zero-total exception is the specific test
discount for the launch owner while the private launch is active. Keep
simulations separate from live events. Never log raw webhook payloads.

The application checks /api/billing/paddle/access after checkout. The server
independently checks ownership, receipts, subscription status and reversals on
every /api/reports/:id/print request. It renders the saved answers as private,
non-cacheable report sections. The browser assembles the printable document
and uses the system PDF dialog. Raw JSON export remains available to owners.
The on-screen content can still be printed with the browser's generic print
command. Only the formatted export is a paid feature.

## Current dimension graphs

- Six overview distributions keep the workbook's exact grouping, six questions
  each, with actual frequency counts.
- Each dimension opens six response positions; selecting a question shows its
  exact wording, chosen response and an optional reflection prompt.
- A 36-answer map links every question to its detail without hiding low/zero
  frequency selections or treating earlier skips as Never.
- Over time compares one selected question across up to eight saved reports,
  with the same questionnaire version and question language, ending at the
  report being viewed. Missing values break the connecting line. The first
  report shows one actual point; it does not invent history.
- Full print/PDF output includes every original question and response under
  all six dimension headings. No diagnostic total, reverse-scoring, population
  ranking or treatment-effect claim is calculated.

Current history uses only reports saved in this browser. Backend history will
need the same filtering and ownership checks when account sync is implemented.
