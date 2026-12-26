# Contributing

Thanks for helping Feedosaur survive. Small fixes, translations and ideas are all welcome.

- **Found a bug?** Open an issue. Say what you did, what happened and what you expected. If it is about a feed, include its address, unless it is private.
- **Have an idea?** Open an issue before you write the code, so that nobody does work that does not fit. Planned work is in [docs/TODO.md](docs/TODO.md).
- **Found a security problem?** Do not open an issue. See [SECURITY.md](SECURITY.md).

## Languages

You do not need to know how to code. The texts are in [`messages/`](messages), one file for every language, and `en.json` is the original. Every plugin has its own texts, in `src/plugins/<name>/messages/`.

### Correct a text

1. Open the file of the language on GitHub, such as `messages/en.json`, and press the pencil.
2. Change the text to the right of the colon.
3. Choose **Propose changes** and create the pull request. Say why the new text is better if it is not obvious.

### Add a language

1. Copy `messages/en.json` to a new file named after the [code of the language](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes), such as `messages/sv.json` for Swedish or `messages/pt-BR.json` for Brazilian Portuguese.
2. Translate the texts. You do not have to finish: remove the lines that you skip, and they are shown in English.
3. Add the code to the list in [`src/i18n/locales.ts`](src/i18n/locales.ts):

   ```ts
   export const LOCALES = ['en', 'sv'] as const
   ```

That is all. The language shows up in the settings, and is chosen by itself for everyone whose browser uses it.

### How the texts work

Only translate what people read. Names and code stay as they are:

| In the file | What to do |
| --- | --- |
| `"save": "Save"` | Translate the right side. Never change the left side. |
| `{appName} is hungry` | Keep `{appName}`. It is replaced by the name of the app. |
| `By {author}` | Keep `{author}`. It is replaced by a name, and you can move it. |
| `{count, plural, one {# article} other {# articles}}` | Translate `article` and `articles`. Keep the rest, also `#`, which becomes the number. |

Some languages have more plural forms than English. Add the ones that yours needs, such as `few` and `many`. `other` must always be there.

A few tips:

- Keep buttons short, since they have to fit on a phone.
- Buttons, settings and errors are plain. The jokes are on empty pages, and a joke that works in your language is better than an exact translation.
- Write `{appName}` instead of Feedosaur.

## Plugins

A plugin adds something that not everyone needs. It is a folder in [`src/plugins/`](src/plugins), and administrators turn it on under **Settings → Plugins**. It has the same access as the rest of the app, so plugins come with a pull request and cannot be installed from the app.

Look at [`reading-time`](src/plugins/reading-time) for one that is finished. This is how to make a small one, which shows how many links an article has:

1. Make a folder, `src/plugins/link-count/`. Its name is the id of the plugin and must never change.
2. Write the texts in `messages/en.json` in that folder. `name` and `description` are shown in the settings:

   ```json
   {
     "name": "Links",
     "description": "Shows how many links an article has.",
     "links": "{count, plural, one {# link} other {# links}}"
   }
   ```

3. Describe the plugin in `plugin.ts`. The worker runs `create` once for every article and saves the answer. Return `null` when there is nothing to show:

   ```ts
   import en from '@/plugins/link-count/messages/en.json'
   import type { Plugin } from '@/types/plugins'

   export const linkCount = {
     id: 'link-count',
     messages: { en },
     articleData: {
       version: 1,
       create: ({ html }) => html?.match(/<a /g)?.length ?? null,
     },
   } as const satisfies Plugin
   ```

4. Show it with a component, `LinkCount.tsx`. `data` is what `create` returned:

   ```tsx
   import { useTranslations } from 'next-intl'
   import type { PluginComponentProps } from '@/types/plugins'

   const LinkCount = ({ data }: PluginComponentProps) => {
     const t = useTranslations('plugin.link-count')
     return t('links', { count: Number(data) })
   }

   export default LinkCount
   ```

5. Add the plugin to the list in [`src/plugins/registry.ts`](src/plugins/registry.ts), and its component to [`src/plugins/components.ts`](src/plugins/components.ts):

   ```ts
   'link-count': { articleMeta: LinkCount },
   ```

6. Restart `pnpm worker`, and turn the plugin on. `pnpm dev` finds it by itself.

Good to know:

- `plugin.ts` is also used by the worker, so it may not import React, Next.js or MUI.
- Raise `version` when `create` gives another answer than before. All articles are then done again.
- Numbers that administrators can change go in `settings`, see `reading-time`.
- `articleMeta`, below the title, is the only place so far. Open an issue if you need another one, or something else that a plugin cannot do yet.
- An error in a plugin leaves out what it shows and is written to the log. The rest of the app goes on.
- Translations are in the folder of the plugin, `messages/sv.json`, and are added to `messages` in `plugin.ts`.

## Code

You need Node.js 22.18 or later and pnpm. [README.md](README.md#development) describes how to start the app and the worker.

1. Fork the repository and create a branch.
2. Make one change at a time. A small pull request is easier to review.
3. Follow the rules in [AGENTS.md](AGENTS.md). They are for people too.
4. Run the checks:

   ```sh
   pnpm biome:check:write
   pnpm typecheck
   pnpm build
   ```

5. Create a pull request to `main`. Say what it does, and include a screenshot if something looks different.

The same checks run on GitHub and must pass. Every pull request is then reviewed before it is merged.

Commit messages are one short line in English: `fix: keep the menu open`, `feat: add Swedish` or `docs: explain the settings`. The ones that start with `feat` and `fix` end up in the notes of the next release, so write them for those who use the app.

Keep private things out of the repository: addresses of your own feeds and servers, passwords, and databases.

## License

Feedosaur is licensed under [AGPL-3.0](LICENSE), and so is everything that you contribute.
