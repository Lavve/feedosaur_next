---
name: create-plugin
description: Make, change or debug a plugin for Feedosaur, either in a repository of its own (plugin.json and plugin.js) or included in src/plugins/. Use when someone wants to show something with each article or add an optional feature as a plugin.
---

# Create a plugin

The section **Plugins** in `CONTRIBUTING.md` is the documentation, with the files, the limits and an example of each kind. Read it first. This is the order to work in, and what is easy to miss. If the two differ, `CONTRIBUTING.md` and the code are right.

Without the repository at hand, read https://github.com/Lavve/feedosaur_next/blob/main/CONTRIBUTING.md#plugins.

## 1. Decide if it can be a plugin

A plugin can show something below the title of an article. Look at `PluginComponents` and `Plugin` in `src/types/plugins.ts` for what is possible now.

If the idea needs more, such as a button, a secret, a setting that is not a number, or settings for each user, say so before writing any code. In this repository, suggest the smallest extension point that it needs and wait for an answer. In a repository of its own it cannot be done, so do not try to work around the closed box.

## 2. Choose where it lives

- **In a repository of its own**: it only needs the article, and shows a short text. This is the default for someone who does not maintain Feedosaur.
- **In this repository**: it needs a component, translations, the network or the database, and is useful to many. It has to be accepted as a pull request.

Ask if it is not clear from what the user has said.

## 3a. In a repository of its own

1. Make `plugin.json` and `plugin.js` at the top of the repository.
2. Handle an article without `html` or `url`, and return `null` when there is nothing to show.
3. Keep the text far below the limit of 80 characters. It is one line below a title on a phone, and it is not translated, so write it in the language of those who will use it.
4. The html is long and comes from anyone. Avoid regular expressions that can take very long, since the plugin is turned off after a few errors in a row.
5. Try it on two feeds, one with whole articles and one with only introductions. Nothing is saved:

   ```sh
   pnpm plugin:try ../my-plugin https://example.com/feed
   ```

   It uses the default of every setting. To try another value, change the default for a moment.

6. Tell the user how to publish it, as described in `CONTRIBUTING.md`. Do not publish it yourself.

## 3b. In this repository

1. Follow `AGENTS.md`, and the steps in `CONTRIBUTING.md`. Start from `src/plugins/reading-time/`, or `src/plugins/full-articles/` if it does something in the background.
2. The name of the folder is saved in the database. Settle it with the user, since it can never change.
3. Write the texts in both `en.json` and `sv.json`, and add both to `messages`.
4. Save what the text is made from, not the text itself. `reading-time` saves words and not minutes, so that a changed setting or language does not need all articles again.
5. Work in the background goes in `src/plugins/tasks.ts`, and addresses are fetched with `feedAgent` and `assertAllowedUrl`.
6. Write a test if the logic can go wrong, beside the file it tests.
7. Run `pnpm biome:check`, `pnpm typecheck` and `pnpm test`.
8. Try it with the skill `try-in-browser`. That one does not run the worker, so put what `create` returns in `plugin_article_data` yourself. Look at an article with and without a result.

## 4. Report

Say what it shows and when it shows nothing, which feeds it was tried on, what was not tried, and what the user has to do: restart `pnpm worker` and turn it on under **Settings → Plugins**.
