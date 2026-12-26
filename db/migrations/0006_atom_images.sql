-- Images that Atom feeds attach to an article are used now. Existing articles
-- get theirs from the original item.
UPDATE articles
SET image_url = (
  SELECT json_extract(link.value, '$.href')
  FROM json_each(articles.raw, '$.links') link
  WHERE json_extract(link.value, '$.rel') = 'enclosure'
    AND json_extract(link.value, '$.type') LIKE 'image/%'
    AND json_extract(link.value, '$.href') LIKE 'http%'
  LIMIT 1
)
WHERE raw LIKE '%"enclosure"%' AND EXISTS (
  SELECT 1
  FROM json_each(articles.raw, '$.links') link
  WHERE json_extract(link.value, '$.rel') = 'enclosure'
    AND json_extract(link.value, '$.type') LIKE 'image/%'
    AND json_extract(link.value, '$.href') LIKE 'http%'
);
