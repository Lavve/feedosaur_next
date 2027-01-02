# Contributing

Thanks for helping Feedosaur survive. Small fixes, translations and ideas are all welcome.

- **Found a bug?** Open an issue. Say what you did, what happened and what you expected. If it is about a feed, include its address, unless it is private.
- **Have an idea?** Open an issue before you write the code, so that nobody does work that does not fit. Planned work is in [docs/TODO.md](docs/TODO.md).
- **Found a security problem?** Do not open an issue. See [SECURITY.md](SECURITY.md).

## Languages

You do not need to know how to code. The texts are in [`messages/`](messages), one file for every language, and `en.json` is the original. Every plugin has its own texts, in `src/plugins/<name>/messages/`, and so does the [browser extension](#the-browser-extension).

### Correct a text

The easiest way is to [fill in a form](https://github.com/Lavve/feedosaur_next/issues/new?template=text.yml): the language, the text as it is now and a better one. All you need is an account on GitHub.

You can also change the file yourself:

1. Open the file of the language on GitHub, such as `messages/en.json`, and press the pencil.
2. Change the text to the right of the colon.
3. Choose **Propose changes** and create the pull request. Say why the new text is better if it is not obvious.

Have you read all the texts of a language that was translated by AI? Say so, or remove the language from `UNREVIEWED_LOCALES` in [`src/i18n/locales.ts`](src/i18n/locales.ts). The settings then stop saying that it was translated by AI.

### Add a language

1. Copy `messages/en.json` to a new file named after the [code of the language](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes), such as `messages/sv.json` for Swedish or `messages/pt-BR.json` for Brazilian Portuguese.
2. Translate the texts. You do not have to finish: remove the lines that you skip, and they are shown in English.
3. Add the code to the list in [`src/i18n/locales.ts`](src/i18n/locales.ts):

   ```ts
   export const LOCALES = ['en', 'sv', 'de', 'fr', 'es', 'pt-BR', 'ja'] as const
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

### The browser extension

Its texts are in [`extension/_locales/`](extension/_locales), in a folder for every language, and `en/messages.json` is the original. The file looks different, since the browser decides the format:

```json
"unreadCount": {
  "message": "$COUNT$ unread",
  "placeholders": {
    "count": {
      "content": "$1"
    }
  }
}
```

Translate only what is to the right of `"message"`. Keep words between dollar signs, such as `$COUNT$`, but move them if you need to. Leave `placeholders` as it is. Here you write Feedosaur, and not `{appName}`.

`description` is also shown in the Chrome Web Store, and can have 132 characters at most.

To add a language:

1. Copy the folder `extension/_locales/en` to a new one named after the code of the language, such as `extension/_locales/it`. With a country, the browser wants an underscore, as in `pt_BR`.
2. Translate all the texts. None can be left out here.
3. Add the language to [`extension/src/getText.ts`](extension/src/getText.ts), in two places:

   ```ts
   import it from '../_locales/it/messages.json'

   const LANGUAGES = { en, sv, de, fr, es, 'pt-BR': ptBR, it }
   ```

4. Add it to the list in [`extension/options.html`](extension/options.html), with its own name for itself, in alphabetical order:

   ```html
   <option value="it" lang="it">Italiano</option>
   ```

The text for the store is in [`docs/chrome-web-store/en/description.txt`](docs/chrome-web-store/en/description.txt), if you want to translate that too. Put yours in a folder named after the code of the language.

## Plugins

A plugin adds something that not everyone needs. Administrators turn it on under **Settings → Plugins**. There are two ways to make one:

| | In your own repository | In this repository |
| --- | --- | --- |
| How others get it | They paste the address of your repository | It comes with Feedosaur |
| Who checks it | Nobody. Users have to trust you | We test it, and accept or decline your pull request |
| What it can do | Show a text with each article | The same as the rest of the app, with components of its own |
| What it can reach | The article | Everything |
| Language | JavaScript, in one file | TypeScript and React |

Both can show something below the title of an article so far. Open an issue if you need another place, or something else that a plugin cannot do yet.

If you work with an AI agent, the skill [`create-plugin`](.claude/skills/create-plugin/SKILL.md) leads it through the steps below. It is found by itself in this repository. For a repository of your own, copy the folder to `.claude/skills/` there.

### In your own repository

The repository must be public and on GitHub, with two files at the top. This plugin shows how many links an article has.

`plugin.json` is what users see before they install it:

```json
{
  "apiVersion": 1,
  "name": "Links",
  "description": "Shows how many links an article has.",
  "version": "1.0.0",
  "settings": {
    "minimum": {
      "type": "number",
      "label": "Fewest links to show",
      "default": 1,
      "min": 0,
      "max": 100
    }
  }
}
```

`plugin.js` exports a function that gets an article and returns a text, or `null` when there is nothing to show:

```js
export const articleMeta = ({ html }, settings) => {
  const count = html?.match(/<a /g)?.length ?? 0
  if (count < settings.minimum) {
    return null
  }
  return count === 1 ? '1 link' : `${count} links`
}
```

- The article has `title`, `url` and `html`. The last two can be `null`.
- `settings` in `plugin.json` can be left out. Only whole numbers work so far.
- The text can have 80 characters. It is shown as it is, so HTML does not work.
- The function runs once for every article, and again when the article, the settings or the plugin changes.
- The code runs in a closed box with plain JavaScript. There is no `fetch`, `process`, `require`, `document` or `setTimeout`, and it cannot import other files. Put everything in `plugin.js`, with a bundler if you need to.
- It has one second for an article and 64 MB of memory. After five errors in a row, the plugin is turned off and the administrator sees the last one.

Try it on a feed before you publish it. This needs a copy of this repository, see [Code](#code), and saves nothing:

```sh
pnpm plugin:try ../my-plugin https://example.com/feed
```

To publish it:

1. Add the topic `feedosaur-plugin` to the repository, so that [others can find it](https://github.com/topics/feedosaur-plugin).
2. Change `version` in `plugin.json` when you have something new. Feedosaur looks once a day, and administrators choose when to update. What is in the main branch is what they get.

### In this repository

A plugin is a folder in [`src/plugins/`](src/plugins). Look at [`reading-time`](src/plugins/reading-time) for one that is finished. This is how to make a small one, which shows how many links an article has:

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
   pnpm test
   pnpm build
   ```

5. Create a pull request to `main`. Say what it does, and include a screenshot if something looks different.

The same checks run on GitHub and must pass. Every pull request is then reviewed before it is merged.

Commit messages are one short line in English: `fix: keep the menu open`, `feat: add Swedish` or `docs: explain the settings`. The ones that start with `feat` and `fix` end up in the notes of the next release, so write them for those who use the app.

Keep private things out of the repository: addresses of your own feeds and servers, passwords, and databases.

## License

Feedosaur is licensed under [AGPL-3.0](LICENSE), and so is everything that you contribute.
