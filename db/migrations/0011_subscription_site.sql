-- The user's own choice of site. NULL = the one that the feed says.
ALTER TABLE subscriptions ADD COLUMN site_url TEXT;
