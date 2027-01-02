# Feedosaur

A self-hosted RSS reader for one or more users. This file is the single source of truth for the project's rules. Planned work: `docs/TODO.md`.

## Tech stack

Versions: see `package.json`.

- Next.js (App Router), React, TypeScript
- MUI: follow its guides and documentation
- next-intl for texts, without the language in the address
- SQLite through Node's built-in `node:sqlite`, no ORM
- Biome and Vitest

Data is read in Server Components, and forms use Server Actions. What happens often while reading (marking as read, saving, loading more) goes through the API routes in `src/app/api/`, since Server Actions run one at a time. API routes are wrapped in `withUser()`, and the browser calls them through `src/lib/api/client.ts`. External tools use `/api/v1/` instead.

## Architecture

- **Worker**: a separate process fetches feeds and writes to the database. The app only reads articles from it, so a broken feed never slows the app down. Code in `src/worker/`, bundled to `dist/worker.cjs`, so nothing it imports may depend on Next.js. Restart `pnpm worker` when its code has changed.
- **Pipeline**: every fetched article passes the same steps: parse, sanitize, title, image, fingerprint, save. A new feature is a new `ArticleStep` in `src/lib/feeds/pipeline.ts`.
- **Plugins**: a folder in `src/plugins/`, included at build time and turned on by an administrator. `CONTRIBUTING.md` describes how to make one. `plugin.ts` and `registry.ts` are used by the worker; what is shown is in `components.ts`. A new place in the UI is a new key in `PluginComponents` and a `<PluginSlot>`. Add extension points when a plugin needs them, not before.
- **Installed plugins**: come from a repository on GitHub, are kept in `installed_plugins` and are not checked by anyone. Only the worker runs their code, in `src/worker/pluginBox.ts`, where it gets an article and hands back a text. Never run it anywhere else, never give it access to anything without asking the administrator, and treat what it returns as unsafe.
- What a plugin knows about an article is saved in `plugin_article_data` by `src/worker/plugins.ts`. It must be possible to work out again.
- **Full articles**: fetched by the worker, in `src/plugins/full-articles/`, for feeds that a subscriber has turned it on for (`subscriptions.full_text`), and kept in `articles.full_html`. One page at a time from each site, with a pause between, and a site that says no is left alone for an hour. Never work around a site that turns us away, nor a paywall.
- Work that a plugin does in the background is in `src/plugins/tasks.ts`, which only the worker may import.
- An error in a plugin must never stop the app, the worker or another plugin.

## Public API

`src/app/api/v1/` is for other programs, with keys that users create under Settings → API. The rest of `src/app/api/` is only for our own pages and may change at any time.

- Routes are wrapped in `withApiKey()`, which never reads the cookie. A key does not work on any other route.
- What is published is a promise: add fields, but never remove or rename them, and never change a code in `API_ERRORS`. Choose the fields of an answer by hand, so that a change inside the app does not reach it.
- What is sent is read with `src/lib/api/apiInput.ts`, which refuses names it does not know. Otherwise a misspelled `feedId` would mean all feeds. A route throws an `ApiFailure`.
- Errors are in English. Times are ISO 8601.
- Everything is described in `src/lib/api/openApi.ts`, with an example of what to send. A test compares it with the routes. The page under Settings → API is made from it, and is only in English, also its headings in `src/components/apiDocs/`.
- A request that makes the server ask another site calls `limitFetches()` first. One that goes through all articles calls `limitScans()`.
- Logic is shared with the pages, in `src/lib/`. Never copy it from a Server Action.
- A body is read with `readBody()` or `readBytes()`, which stop when it is too large. Passwords in the addresses of feeds are never shown.
- Passwords, users, keys, plugins and updates of the server are never in the API, so that a leaked key cannot take over an account or the server.

## Browser extension

`extension/` is a program of its own that uses the public API. `pnpm extension:build` puts it in `dist/extension`, which is loaded in Chrome or Edge as an unpacked extension. Every release has it as `feedosaur-extension.zip`, which is uploaded to the Chrome Web Store by hand, as described in `docs/chrome-web-store/README.md`.

- It has no React or MUI, so that it opens at once. Its colors are copied from `src/constants/theme.ts`.
- Its texts are in `extension/_locales/`, in the format of the browser, and not in `messages/`.
- It asks for access to the server of the user only, and never sends anything about a page before the user clicks the icon.

## Data model

`db/migrations/` is the source of truth. Read the comments in `0001_init.sql` first.

- Never change a migration that has been applied; add a new file (`0002_name.sql`). They run when the database is opened, so restart both `pnpm dev` and `pnpm worker`. The database is backed up first.
- Feeds and articles are shared. Everything else belongs to a user: always filter on `user_id`.
- `hide` and `mark_read` filters are read from `filter_matches` and never written to `article_states`. The user's own choice always wins.
- A filter is tested in one place, `src/lib/filters/createMatcher.ts`, for the preview, for existing articles and for new ones. A new field or operator is added there and in `src/constants/filters.ts`.
- **Notifications**: `saveArticles()` puts new matches in `notification_matches`, and the worker makes the messages and sends them (`src/worker/notifications.ts`). A template (`notification_templates`) is a whole notification: event, targets and text. Every user starts with `TEMPLATE_PRESETS`, whose texts are only saved when they are changed. A filter chooses its templates in `filter_templates`. A browser is a target of the kind `device` (`src/lib/push/`), and is removed with its session. `public/sw.js` shows them. New articles in all feeds wait in `notification_template_articles`, a queue for each template, which decides how often it sends (`frequency`, or once a day at `send_minute` in `users.time_zone`, which the browser tells when a template or target is saved) and which feeds or categories it is about (`source`). Broken feeds wait in `notification_failures`. What is about an account or the server is in `src/lib/db/serverNotifications.ts`. A new event is added in `src/constants/notifications.ts`, with a preset and a `describe…` in `src/lib/notifications/`. Texts that are sent are in `notifications.sent`, with `%variables%`, since the worker has no next-intl. A new kind of target is added in `src/constants/notifications.ts`, `formats.ts` and `createRequest.ts`. What the user fills in is kept as one address, see `src/utils/targetUrl.ts`. It is a secret: never log it.
- **Events** (`events`, `src/lib/db/events.ts`) are what happened while nobody was looking. They are saved also when notifications are off. `subject` says what an event is about, and there is never more than one that is not solved. What can be solved must be: `solveEvents()` where it happens, or `syncAdminEvents()` with all that are true right now. That also marks it as read. The link in a notification has the ids of its events, see `src/utils/eventLink.ts`. A new kind is added in `src/types/events.ts`, and the compiler shows the rest.
- **AI** (`ai_settings`, `src/lib/ai/`): each user has a service and a key of their own. Ask with `askAi()`, never in a transaction or while a page waits, and only when `isFeatureOn('ai')`. The key is a secret: never log it, never send it to the browser, and only use the saved one for the service and address it was saved with (`parseAiDraft()`). An answer is as unsafe as the articles it is made from, so it is only text, and never decides what the app does. A template with `%summary%` is not sent by `createNotifications()` but by `createSummaries()` (`src/worker/summaries.ts`), which nothing else waits for. Articles from a feed with a password are never sent to AI (`hasCredentials()`). The models of a service are kept in `ai_models`, and `AI_SMALL_MODELS` decides which one is marked. The summary of an article is saved for each user in `article_summaries`.
- **Offline**: a device where it is turned on keeps the text of the last 200 saved articles (`src/utils/offlineArticles.ts`), and `public/sw.js` shows `public/offline.html` when the server does not answer. Nothing else is kept: a page of the app in the cache could be older than the server. It is on for as long as the cache exists, and is removed when nobody is signed in.
- **Suggested feeds**: once a day the worker counts which sites the articles link to (`src/worker/feedSuggestions.ts`), and looks for a feed on a few of the best. What it finds is shared in `checked_sites`, but `feed_suggestions` shows what someone reads, so it is only for that user. What is not in `seen_suggestions` gives a dot on Library and on Suggestions in its menu, until the page with the suggestions is opened.
- What a user sees is decided in one place, `src/lib/db/articleSql.ts` (`IS_VISIBLE`, `IS_UNREAD`). Never write that condition again.
- An article counts as unread from the start when `sort_at >= subscriptions.unread_from`.
- Saved articles are never removed by cleanup or by an unsubscribe.
- Everything from other sites is fetched with `requestUrl()` in `src/lib/feeds/request.ts`. It keeps the server away from private addresses.
- Always remove articles with `removeOldArticles()` in `src/lib/db/cleanup.ts`. It remembers them, or they would come back as new while the feed still lists them. The exception is a feed without subscribers, see `src/lib/db/abandonedFeeds.ts`.
- Settings for the whole server are in `app_settings` and only administrators may change them. Check the role in the API route or action too, not only in the page (`requireAdmin()`).
- What an administrator can turn off is in `src/constants/features.ts`. Ask `isFeatureOn()` in the page, the route and the worker, not only where it is shown. Turning something off never removes what users have made.
- A user without a password has an empty `password_hash`, and chooses one with a link from an administrator (`password_links`).
- Two-step login is optional for each user (`src/lib/db/twoStepLogin.ts`). Every way to sign in asks `hasTwoStepLogin()` before `startSession()`, and goes to the page for the code with `startLoginChallenge()` if it is on. A code is checked with `getCodeError()`, which limits the attempts and uses up the code.
- User settings are JSON with defaults in code. Text size belongs to the device and is kept in a cookie, so that the server renders the right size at once.
- New subscriptions: how many days back count as unread is a user setting, 3 days by default.

## Releases and deployment

- Checks on GitHub: `.github/workflows/ci.yml`. Its job must be named `build`, since the rules for `main` refer to it. The rules themselves are set on GitHub; `.github/rulesets/` holds what was imported.
- Installation and updates: `deploy/`. The server runs a copy of the build in `/opt/feedosaur/current`, so the app may only read files that are in the standalone build.
- The version is only in `package.json`. When a new one reaches `main`, `.github/workflows/docker.yml` tags it, publishes the image as `latest` and makes a release with notes from the lines with `feat` and `fix` in the commits, and `.github/notify-telegram.sh` tells a chat if the secrets `TELEGRAM_TOKEN` and `TELEGRAM_CHAT_ID` are set. It is the year, the month and a number that starts at 1 every month: `2026.12.1`. Never change it by hand: `pnpm release` checks everything, sets the next one as a commit of its own, `chore: release 2026.12.1`, and pushes it. The number is counted from what is on GitHub, so it only goes up once. Try it with `pnpm release:dry`. A normal push is only published as `edge`.
- Docker: one container runs both the app and the worker (`docker/start.mjs`), and `.github/workflows/docker.yml` publishes the image from `main`. The last stage of the `Dockerfile` may not have a `RUN`, or it would need emulation for ARM.

## Performance

The app must feel fast and be easy to move around in. This comes before new features.

- Navigation responds at once: use `next/link`, and show a `loading.tsx` or the list that is already there instead of a blank page. Keep a `loading.tsx` in a group of its own pages, such as `(articles)`: one above other pages covers them when the user goes back after saving.
- Back works as in an app. A page belongs to a level, see `getLevel()` in `src/utils/historySteps.ts`: the articles, the pages in the menus, and what is opened from them. Use `MenuLink` between pages on the same level, `BackLink` or `goBack()` to leave a page, and `RedirectType.replace` in a Server Action that saves or removes. A normal link is for going deeper.
- Going back shows the same part of the page, see `src/utils/keptSteps.ts`, and marks the row that was opened: an `li`, or something else with `data-row`. A page slides in when it is opened or left, but not between the menus, see `src/utils/pageMotion.ts`. What moves is the innermost `data-page`. The list of articles is also kept as it was, and then checked against the server. Everything is forgotten when the app is loaded again or the user signs out.
- Attached sound is played by the one `<audio>` in `PlayerProvider`, outside the pages, so that it goes on while the user browses. Only `PlayerPosition` follows the time, or every row would render again.
- Marking as read, saving and similar actions update the UI right away and are undone if the server says no.
- Keep components on the server unless they need interaction.
- Lists load in pages, and images load lazily with a fixed size so that nothing jumps.
- No request may wait for a feed or another site, except when the user adds a feed, fetches one again or asks AI. Reloading the list only reads the database.

## Security

- Pages call `requireUser()` from `src/lib/auth/session.ts`. Server Actions and API routes call `getCurrentUser()` and handle `null` themselves.
- Check access in every Server Action and API route; never trust the client.
- Feed HTML is untrusted: sanitize it before it is saved.
- Links to other sites always have `rel='noopener noreferrer'`, and no tracking parameters: use `resolveLink()`.
- The server fetches addresses that users enter: always use `feedAgent` and `assertAllowedUrl` from `src/lib/feeds/network.ts`, which block private networks. `ALLOWED_PRIVATE_HOSTS` lists the exceptions.
- Ask for the password with `checkPassword()` before something changes how the user signs in. It limits the attempts.
- Errors shown to users are a `FeedError`, with a reason that anyone can understand.
- No personal domains, IP addresses or keys in the repo.

## Code style

- Use MUI components first
- Import icons together: `import { Close, Done } from '@mui/icons-material'`
- Clear TypeScript types, **never** `any`
- Style with `sx`, inside the component. In Server Components `sx` must be an object, not a function; use theme variables such as `var(--mui-palette-error-main)`
- Links: give the MUI button an `href`. The theme makes it a `next/link`. A `Chip` needs `component={Link}`, in a Client Component
- Grey text on Typography: `color='secondary'` (not `'text.secondary'`)
- Colors come from the theme, and must work in both light and dark mode. Text has a contrast of at least 4.5:1, also on a colored chip
- Muted colors: buttons and chips use the `container` tone, never a large area of `main`. Every filled button and chosen toggle gets it from `createFilledStyle()` in the theme, so do not color them in a component. Where the user is, in a menu or a list, is the weaker `SELECTED_BACKGROUND`. Errors must stand out clearly
- Buttons with a text have no icon. Only one that shows more or fewer has an arrow
- A button with only an icon is a `TitledIconButton`, which says what it does when the mouse is over it. Never `IconButton` directly, except where a disabled one has to say why, with a `<span>` in a `Tooltip`
- One that stands by itself under Library and Settings has `color='tinted'`, so that it looks like a button. Not the one that goes back, those inside a text field, or those among the articles and in the player
- The icon of a button that is turned on and off shows how it is now, and its `title` what a press does. On is a filled icon and `isMarked`, never another color: grey means that it cannot be used
- Corners follow a setting of the user: `borderRadius: 1` for boxes, never pixels. Buttons, chips and badges get theirs from the theme. They are made for buttons that are 44 px high, so a button next to a text field is centered and not stretched
- A page is 720 pixels wide. One with many boxes can use all the room and have two columns, with `hasColumns` on `PageContent` and its boxes in `PageColumns`. Each box has a fixed column, and on a phone the right column comes below the left one
- Pages with a menu of their own, such as settings, use `SideNavLayout`. It shows the menu at the side on wide screens, and `AppNav` shows the same menu above the main menu on phones. A new page is added in `src/lib/nav/`. The summaries are hidden on screens that are too low for them, which `getNavMenuHeight()` works out from the number of rows
- Text fields with a limit: `LimitedTextField`, with the limit in `src/constants/`. Check it on the server too
- One file = one React component
- Arrow functions in components and hooks
- An empty line before the `return` of a component
- Logic goes in hooks (`src/hooks/`, never under `src/components/`)
- List subcomponents are purely presentational and wrapped in `React.memo`
- No comments, unless someone could break something without them: security, a function that needs a transaction, a name that is saved in the database, or an oddity in a browser or library. If a name can say it, change the name instead
- Keep it simple
- **Never write UI text in the code.** Put it in every file in `messages/`, and use `useTranslations()`, or `getTranslations()` in async functions. This includes labels, `aria-label`, page titles (`createPageTitle()`) and errors from Server Actions
- Write `{appName}` for the name of the app. It is filled in when the messages are loaded, so nobody has to pass it. In code, use `APP_NAME`
- Write whole sentences with values and plurals in the message (`{count, plural, …}`); never build a sentence from pieces
- Messages: `useNotify()`, never notistack directly. Errors stay until the user closes them. A click closes a message, but not one with an action such as undo. What takes long has a `showProgress()`, and is not a Server Action, since no other page opens until one is done
- Ask before what is hard to undo or affects many things: `ConfirmDialog` or `ConfirmButton`. The title says what happens, without a question mark ("Delete the filter"). The text begins with "Please confirm that…" ("Bekräfta att…") and then says what is lost and what is kept. Never "Do you want to…" or "Are you sure…". The button says what it does, not "OK" or "Yes"
- The buttons of a page that is edited are in `FormActions`, which stays at the bottom of the screen: what deletes to the left, and to the right the others with the one that saves last. Its errors are shown there too. Only one on a page, so a page with several forms does not have it
- Under Library and Settings, what is filled in or chosen is in a box, a `SettingGroup`. A page with several has an icon and a title on each, and a page with only one has neither, since the page already has a title. `FormActions` is outside the boxes. What is kept on the device and not in the account has a box of its own, with `ThisDeviceChip`. Rows with an icon are `DetailRow`. Lists of feeds, filters and the like have no box, but API keys, users and what is under Notifications are in a `PageSection` with the button that adds one
- Buttons look the same everywhere. What belongs to a box is `outlined` and its `action`, at the top to the right. What belongs to a row is `outlined`, to the right in the row. The one that saves or finishes a form is `contained`, at the bottom to the right, and there is only one. Cancel and others beside it are plain text. `error` is for what removes something or signs out another device
- "Delete" ("Radera") is when it is gone for good: a filter, a key, a user, old articles. Its confirmation says that it cannot be undone. "Remove" ("Ta bort") is when it only leaves a place and still exists, or can be added again: a feed from the lists of the user, a condition in a filter, a plugin. Never use them as synonyms, and name what is deleted, or where it is removed from
- Titles and text from an article get `lang={article.language}`, also when it is empty: that means unknown, and keeps the language of the app from being used
- How long ago something happened: `<RelativeTime>`, which counts up and follows the user's choice of relative or absolute time. Other dates and durations: `useTimeText()`. How a date and the clock are written is a setting of its own and never follows the language, so never use `Intl.DateTimeFormat` directly, but `src/utils/dateFormat.ts`. Feed errors: save a code and show it with `getFeedErrorText()`
- English is the source. Jokes belong on empty, loading and error pages; buttons, settings and error reasons stay plain
- A button that cannot be used right now is disabled, not hidden, so that the layout does not jump. Hide only what the user may not do, what belongs to another mode, or what has nothing to act on, such as clearing an empty field. If it is not obvious why something is disabled, say so in a short visible text. A tooltip is not enough, since it is not seen on phones
- A button that saves is disabled until something has changed, and a button that sends a form until the required field is filled in. Sign-in and setup are exceptions, since browsers fill them in without telling the page
- Logs, scripts and code comments are in English and not translated
- No re-exports or barrel files
- Run `pnpm biome:check`, `pnpm typecheck` and `pnpm test` after every change
- Tests are beside what they test, such as `parseFeed.test.ts`, and are run with Vitest. Only add tests that are necessary and useful, never for their own sake or to reach a number: each one should catch a mistake that could really happen and that would matter. That is logic that can go wrong, and a bug that has been fixed, where the test should fail without the fix. No tests for what TypeScript already checks, for what another test covers, or for how something looks. `startWithEmptyDatabase()` gives every test a database of its own, and `createTestData.ts` fills it. Everything in a test is made up: no real feeds, addresses or texts

## Structure

| Content | Location |
| --- | --- |
| Pages and Server Actions | `src/app/<route>/page.tsx`, `src/app/<route>/actions.ts` |
| Components | `src/components/<feature>/` |
| Hooks | `src/hooks/` |
| Texts | `messages/<language>.json`, set up in `src/i18n/` |
| Types | `src/types/*.ts`, props in `components.ts` |
| Constants | `src/constants/` |
| Database access | `src/lib/db/<domain>.ts`, with `getDb()` from `src/lib/db/client.ts` |
| Fetching and reading feeds | `src/lib/feeds/` |
| Plugins | `src/plugins/<id>/` |
| Pure functions | `src/utils/` |
| Help for tests | `src/testing/` |
| Browser extension | `extension/` |

## Decisions

Do not change these without a new reason.

- **Duplicates across feeds** will be a normal feature, not a plugin. Articles have to be compared with each other, and what is hidden depends on the feeds of the user and changes the number of unread.
- **No TanStack Query**. Server Components and `router.refresh()` are enough so far.

## Way of working

1. Do one step only.
2. Check with Biome, TypeScript and the tests before the step counts as done.
3. Summarize briefly what was done and what comes next.
4. Wait for an explicit "ok" before the next step.

Skills for work in several steps are in `.claude/skills/`: `create-plugin`, and `try-in-browser`, which every change that is seen or clicked goes through before it counts as done. Rules that always apply belong in this file.

Never run git commands; the user handles git. Commit messages, when asked for: one short line, `<type>: <change>`, in English. Users read the lines with `feat` and `fix` under Settings → Updates, so describe what changes for them.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
