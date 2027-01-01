-- The language that the feed says it is written in, such as sv or en-US.
-- NULL = unknown.
ALTER TABLE feeds ADD COLUMN language TEXT;

-- A feed that has not changed is not read again, so its language would stay
-- unknown. This makes the next fetch get all of it, once.
UPDATE feeds SET etag = NULL, last_modified = NULL;
