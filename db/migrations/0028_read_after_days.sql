-- Articles count as read this many days after they came in, unless the user has
-- decided. Nothing is written, so a longer time brings them back. NULL = never.
ALTER TABLE subscriptions ADD COLUMN read_after_days INTEGER;
