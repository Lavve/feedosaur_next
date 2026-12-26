-- The names of a color and an icon in src/constants/categories.ts. NULL = the
-- default look. Categories are always in alphabetical order, so their position
-- is no longer used.
ALTER TABLE categories ADD COLUMN color TEXT;
ALTER TABLE categories ADD COLUMN icon TEXT;

-- A filter is for all feeds, for one feed or for a category. With a category it
-- also works for feeds that are added to the category later.
ALTER TABLE filters ADD COLUMN category_id INTEGER
  REFERENCES categories (id) ON DELETE CASCADE;

CREATE INDEX filters_category ON filters (category_id)
  WHERE category_id IS NOT NULL;
