# Full report access

## What the buyer receives

The check-in, summary, selected answer reflections and one small practice
are free. The blurred illustration is decorative. It contains no report
HTML or hidden answer details. A $1 one-time payment unlocks the chosen
account report and its PDF. The $2 monthly and $19 yearly subscriptions
cover all saved reports and PDFs during the paid period. Subscriptions renew
until cancelled. Prices are in USD. Paddle shows applicable taxes before
payment. Customers can manage purchases through the receipt or https://paddle.net/.

## Private one-report test alongside public sales

The private test requires both the enable flag and a valid discount ID.
If the flag is on but the discount is missing, the selected tester cannot
start a paid one-report order by mistake. The test uses the Clerk subject
previously verified for the owner, independent of the admin list. Never use
a browser email, a URL parameter or an admin role to grant access.

1. Before releasing the Worker, apply migration `0013_report_checkout_test.sql`.
   Existing orders keep a null test discount and existing receipts are unchanged.
2. Confirm the exact Clerk subject for the verified primary email before live
   activation. Configure `PADDLE_REPORT_TEST_USER_ID` for that one subject.
   Set the private Worker binding `PADDLE_REPORT_TEST_DISCOUNT_ID` to a
   dedicated, single-use 100% Paddle discount restricted to the existing
   one-report price. Leave the global launch-only switch off.
3. When authorized for a live test, set `PADDLE_REPORT_TEST_ENABLED` to
   `true`. Only the signed-in owner can request this test for a saved,
   unpurchased report belonging to the same account. Other buyers and
   subscriptions retain the ordinary prices. Check that Paddle displays
   **$0** before continuing. Close checkout if any payment is requested.
4. Confirm the signed receipt, reopen the selected report and verify another
   unpurchased report remains locked. Then disable the test setting and
   retire the discount. An accepted receipt continues to work under the
   ordinary refund and reversal rules.

The browser label is informational. The Worker records the exact discount on
the order. A zero-total event must match the enabled tester, the original
order, the one-report price, the discount amount and ID, the currency and
the signed completed transaction. A cancelled checkout creates no grant.
Use synthetic events only with a local database and test signing secret.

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
and renewal period. Zero-total tests require a matching server-bound test order and active
private test configuration. Keep
simulations separate from live events. Never log raw webhook payloads.

The application checks /api/billing/paddle/access after checkout. The server
independently checks ownership, receipts, subscription status and reversals on
every /api/reports/:id/view and /api/reports/:id/print request. It renders the saved answers as private,
non-cacheable report sections. The browser assembles the printable document
and uses the system PDF dialog. Raw JSON export remains available to owners.
The browser can print only the content already rendered. Account list badges
use the same receipt rules in a bounded query. A badge or checkout return
only requests a fresh access check.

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
