-- Short-lived reservations prevent two simultaneous requests passing the same check.
CREATE TABLE feedback_guard (
  id TEXT PRIMARY KEY,
  ip_hash TEXT NOT NULL,
  email_message_hash TEXT NOT NULL,
  ip_message_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX feedback_guard_ip ON feedback_guard(ip_hash,created_at);
CREATE INDEX feedback_guard_email_message ON feedback_guard(email_message_hash,created_at);
CREATE INDEX feedback_guard_ip_message ON feedback_guard(ip_message_hash,created_at);
CREATE INDEX feedback_guard_age ON feedback_guard(created_at);
