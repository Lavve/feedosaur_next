---
name: try-in-browser
description: Try a change to Feedosaur in a real browser, on phone and desktop, in light and dark, with a database of its own. Use after changing anything that is seen or clicked, and before reporting it as done.
---

# Try it in the browser

Two scripts do the work: one builds a copy of the project, the other starts it with made-up data and four signed-in windows. The user's own `pnpm dev`, `data/` and `.env*` are never touched.

They need Chrome or Edge, and packages that are already in the pnpm store.

## 1. Build a copy

```sh
node .claude/skills/try-in-browser/prepare.mjs <folder>
```

The folder must be outside the project, such as one in the scratchpad. The first time takes up to a minute, and after that about ten seconds. Run the same command again after every change in the code: it keeps the packages and only builds. Run it at the same time as the type check and the tests.

## 2. Write a check

Save it outside the copy, since that is emptied by the next build:

```js
export default async ({ views, db, sheet }) => {
  await Promise.all(
    views.map(async view => {
      const isSwedish = view.language === 'sv'
      await view.go('/settings/api')
      await view.click(isSwedish ? 'text=Skapa nyckel' : 'text=Create key')
      await view.shot('new-key')
      console.log(view.name, 'too wide:', await view.isTooWide())
    })
  )
  await sheet('new-key')
}
```

`views` are `phone-light-sv`, `phone-dark-sv`, `desktop-light-en` and `desktop-dark-sv`. Each has its own administrator (`view.user`, with `id`, `email`, `password`, `categoryId` and `subscriptionIds`), two feeds and six articles.

| | |
| --- | --- |
| `go(page)` | Opens a page and waits until it can be used |
| `click(target)`, `type(target, text)`, `press(key)` | A real click or key. A target is a selector, or `text=` and the whole text or label |
| `run(js)`, `waitFor(js)` | Reads something from the page, or waits until it is true |
| `slowDown(ms)` | A slow network, to see what is shown while something loads |
| `shot(name)`, then `sheet(name)` | A picture of each window, and then all four in one |
| `call(method, params)` | Anything else in the Chrome DevTools Protocol |
| `db`, `insert(table, row)` | The database, to prepare something or see what was saved |

## 3. Run it, and look

```sh
node .claude/skills/try-in-browser/run.mjs <folder> <check.mjs>
```

It stops what it started, also when it fails, and gives up after 90 seconds. Errors in the browser make it fail, and if the check itself fails there is a picture of how far it came.

- **Open the picture and look at it.** That a script passes does not mean that the page looks right.
- Print what the page says and what is in the database after a click. A picture does not show that something was saved.
- Try what goes wrong too: empty, long names, a refused answer, a click twice.
- If something fails, find out if it is the check or the app before changing either.

A menu of MUI opens with `click('[role=combobox]')`, and its choices are then `text=…`. The menu at the side is inside `main`, so `main li` finds that too. The worker does not run, so what it would have saved has to be put in the database.

## 4. Clean up

```sh
node .claude/skills/try-in-browser/prepare.mjs <folder> --remove
```

Remove the check too. In the report, say what was tried and what was not. This never covers a real phone, a screen reader or Safari and Firefox.
