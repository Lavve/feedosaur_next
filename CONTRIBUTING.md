# Contributing

Thanks for helping Feedosaur survive. Small fixes, translations and ideas are all welcome.

- **Found a bug?** Open an issue. Say what you did, what happened and what you expected. If it is about a feed, include its address, unless it is private.
- **Have an idea?** Open an issue before you write the code, so that nobody does work that does not fit. Planned work is in [docs/TODO.md](docs/TODO.md).
- **Found a security problem?** Do not open an issue. See [SECURITY.md](SECURITY.md).

## Languages

You do not need to know how to code. The texts are in [`messages/`](messages), one file for every language, and `en.json` is the original.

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

Commit messages are one short line in English: `fix: keep the menu open`, `feat: add Swedish` or `docs: explain the settings`.

Keep private things out of the repository: addresses of your own feeds and servers, passwords, and databases.

## License

Feedosaur is licensed under [AGPL-3.0](LICENSE), and so is everything that you contribute.
