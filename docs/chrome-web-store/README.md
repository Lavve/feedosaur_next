# Chrome Web Store

The extension is [in the store](https://chromewebstore.google.com/detail/feedosaur/hbpgodfnfgkedhbaodhcdmdfcpmmbojo). What to fill in when it is published, in the order of the [dashboard](https://chrome.google.com/webstore/devconsole).

## Package

Upload `feedosaur-extension.zip` from the latest [release](https://github.com/Lavve/feedosaur_next/releases/latest). The name and the summary come from it. Every upload needs a higher version than the last one, which a new release always has.

## Store listing

| Field | Value |
| --- | --- |
| Category | News & Weather |
| Language | English |
| Store icon | `extension/icons/128.png` |
| Small promo tile | `small-promo-tile.png` |
| Homepage URL | https://github.com/Lavve/feedosaur_next |
| Support URL | https://github.com/Lavve/feedosaur_next/issues |
| Mature content | No |

Every language has a folder named after its code, with the text for the store in `description.txt`. Choose the language above the description, and paste the text there. A language can only be chosen when the uploaded package has it.

The pictures in `en` are for all languages. A folder with pictures of its own, such as `sv`, has them for that language only.

### Screenshots

| File | Shows |
| --- | --- |
| `1-add-feeds.png` | The feeds of a site |
| `2-unread.png` | The number of unread on the icon, beside Feedosaur |
| `3-choose-feeds.png` | Several feeds and a category, in dark mode |
| `4-connect.png` | How the extension is connected |

The sites in them are made up. The windows of the extension and Feedosaur are real, placed in a drawn browser.

## Privacy

**Single purpose**

```text
Connects the browser to the user's own Feedosaur server, an RSS reader, to subscribe to the feeds of the current site and show the number of unread articles.
```

**activeTab**

```text
When the user clicks the icon, the extension reads the address of the current tab and sends it to the user's own Feedosaur server, which looks for feeds there. The content of the page is not read.
```

**alarms**

```text
Refreshes the number of unread articles on the icon every five minutes.
```

**storage**

```text
Keeps the address of the user's server, the API key, the name of the account and the chosen language in the browser.
```

**Host permissions**

```text
Feedosaur is self-hosted, so the address of the server is different for every user and cannot be listed in advance. The permission is optional: the extension asks for access to one single host, the server that the user fills in, when the user presses Connect. The access is removed when the user removes the connection.
```

**Remote code:** No, I am not using remote code.

**Data usage:** choose these, and certify the three statements below them.

| Type | Why |
| --- | --- |
| Personally identifiable information | The name of the account is shown and saved |
| Authentication information | The API key is saved and sent to the user's server |
| Web history | The address of the current page is sent to the user's server on click |

**Privacy policy URL**

```text
https://github.com/Lavve/feedosaur_next/blob/main/extension/PRIVACY.md
```

## Test instructions

The reviewers cannot see anything without a server. Make a separate user on a Feedosaur that is reached from the internet over HTTPS, with a few feeds and a key of its own, and remove both after the review. Never write the key in this file.

| Field | Value |
| --- | --- |
| Username | The address of the server, such as `https://rss.example.com` |
| Password | The API key, with the access **Read and change** |

**Additional instructions**, 500 characters at most:

```text
Username is the server address and Password is an API key. There is no login.

1. Click the extension icon. Its settings open.
2. Enter the Username as "Address" and the Password as "API key". Press Connect and allow access to the server.
3. The icon shows the number of unread articles.
4. Open https://github.blog and click the icon. The feeds of the site are listed.
5. Choose one and press Add.

Feedosaur is a self-hosted RSS reader, so every user has a server of their own.
```
