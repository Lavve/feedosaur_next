-- NULL = not paused. A feed is fetched as long as someone has it running, so
-- the time is needed to leave out what comes in for the others.
ALTER TABLE subscriptions ADD COLUMN paused_at INTEGER;
