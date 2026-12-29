# Privacy policy for the Feedosaur browser extension

Last changed: 29 December 2026

The extension connects your browser to a Feedosaur server that you choose, normally your own. It has no server of its own. We who make it receive nothing: no data, no statistics and no reports of errors.

## What is sent, and where

Everything is sent to the Feedosaur server whose address you filled in, and nowhere else.

| What | When | Why |
| --- | --- | --- |
| The address of the page you are on | When you click the icon of the extension | So that your server can look for feeds there |
| The feeds and the category you choose | When you press **Add** | To add them to your account |
| Your API key | With every request | So that the server knows who you are |

Every five minutes, and when the browser starts, the extension also asks your server for the number of unread articles. Only the key is sent then.

The extension does not read what is on the pages you visit, and it cannot see their addresses until you click the icon.

If the address of your server starts with `https`, all of this is encrypted on its way. With `http` it is not, so only use that on a network you trust.

## What is saved

This is saved in your browser, and is not synced to other devices:

- the address of your server
- your API key, without encryption
- the name of your account on the server
- the language you chose for the extension

The addresses of the pages you visit are not saved by the extension. What your server saves is up to whoever runs it.

## How to remove it

**Remove connection** in the settings of the extension deletes the address of the server, the key and the name. Uninstalling the extension deletes everything. The key itself works until you remove it in Feedosaur, under **Settings → API**.

## Sharing

Nothing is sold, used for advertising or given to anyone else.

The use of information by the extension complies with the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), including the Limited Use requirements.

## Questions

Ask in the [issues on GitHub](https://github.com/Lavve/feedosaur_next/issues). Changes to this policy are made in this file, where the history shows what is new.
