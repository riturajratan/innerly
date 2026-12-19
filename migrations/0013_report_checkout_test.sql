-- NULL preserves existing orders. Bind private tests to the discount at creation.
ALTER TABLE paddle_checkouts ADD COLUMN test_discount_id TEXT;
