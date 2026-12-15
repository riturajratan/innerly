-- Only the random checkout ID leaves the app. Keep report deletion independent
-- of payment reconciliation and never retain the webhook body.
CREATE TABLE paddle_checkouts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  report_id TEXT REFERENCES assessments(id) ON DELETE SET NULL,
  plan TEXT NOT NULL CHECK(plan IN ('report','monthly','yearly')),
  created_at INTEGER NOT NULL
);
CREATE INDEX paddle_checkouts_owner ON paddle_checkouts(user_id, report_id);

CREATE TABLE paddle_receipts (
  transaction_id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL UNIQUE,
  checkout_id TEXT NOT NULL REFERENCES paddle_checkouts(id),
  subscription_id TEXT,
  price_id TEXT NOT NULL,
  paid_at INTEGER NOT NULL,
  period_start INTEGER,
  period_end INTEGER
);
CREATE INDEX paddle_receipts_checkout ON paddle_receipts(checkout_id);
CREATE TABLE paddle_subscription_state (
  subscription_id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL,
  changed_at INTEGER NOT NULL
);
CREATE TABLE paddle_reversals (
  transaction_id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL UNIQUE,
  reason TEXT NOT NULL,
  reversed_at INTEGER NOT NULL
);
