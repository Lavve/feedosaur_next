-- The buttons for previous and next were on or off, and can now be shown
-- without a touch screen too.
UPDATE users SET settings = json_set(
  json_remove(settings, '$.hasStepButtons'),
  '$.stepButtons',
  CASE WHEN settings ->> '$.hasStepButtons' = 1 THEN 'touch' ELSE 'off' END
)
WHERE json_type(settings, '$.hasStepButtons') IS NOT NULL;
