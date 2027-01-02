# To do

## Planned

- [ ] Log in with an external service, such as Google or GitHub. Each server has to be registered with the service by its admin
- [ ] Create a filter by describing it in your own words. AI fills in the form, and the user checks and saves it
- [ ] Maybe: translate the app to more languages with other writing systems. Check the fonts, line breaks and the direction of the text
- [ ] Maybe: show the number of unread in the icon of the browser tab, as a choice instead of the egg and the number in the title. At most 99+, which hides most of the logo and is hard to read on a screen with few pixels. Try it in Safari
- [ ] Maybe: a setting for how numbers are written. They are in about 45 texts, and the library for translations has no choice of separators
- [ ] Maybe: choose the time zone of notifications, instead of only taking it from the device that a template is saved from. For those who travel, or use devices in different zones. The app itself keeps following the clock of the device
- [ ] Quick navigate with keyborad shortcut (Ctrl/Cmd+Q?), type/search for page/description and hit enter to navigate to that page

# Done

## Articles

- [x] Article list: read, save, undo, keyboard shortcuts
- [x] An expanded list, where every article is open
- [x] Escape closes the open article, unless the list is expanded
- [x] Choose how much the list of articles shows: compact, cozy or detailed
- [x] Order of articles: newest or oldest first
- [x] Full text as a plugin: fetch the whole article from the site
- [x] Choose the button in the corner of an article, and which ones are shown below it. A button is only shown in one of the places
- [x] A button that summarizes an article with AI, below the article or in the corner. It asks first, unless the user has turned that off, and the summary is saved so that it is only paid for once. Only shown to those who have connected an AI service
- [x] The buttons of an article show what is on with a filled icon and a tint: unread, saved and summarized
- [x] Read saved articles offline, as a choice for each device. Only the text of the last 200, and only reading. Signing out removes them from the device, and the pages of the app are not kept, so that an update never shows old ones
- [x] Article search
  - [x] A dialog that shows matches while typing, also with Ctrl+K
  - [x] Words of one or two characters in writing systems without spaces between words
- [x] The reading time, full articles and summaries by AI count the words in writing systems without spaces between them
- [x] Fetch new articles now, with a button or R
- [x] Swipe an article to mark it as read or save it
- [x] Choose if the buttons for previous and next are to the left, in the center or to the right
- [x] A setting that marks articles as read when scrolling past them
- [x] Decide where "Show all articles" and "Mark all as read" belong
- [x] Ask before all articles are marked as read
- [x] An empty list tells when new articles are waiting, with the button below the heading
- [x] Attachments: video, sound, images and other files
- [x] Podcasts
  - [x] Keep playing while browsing
  - [x] Remember the position
  - [x] Change the speed
  - [x] Add a setting that keeps the article unread until the episode has been heard
  - [x] Add a setting that plays the next episode by itself
- [x] Remove old articles that nobody has saved
- [x] Articles are marked with the language of their feed, for screen readers and the translation of the browser
- [x] The categories fade out at the edge where there are more, and the chosen one is scrolled into view

## Feeds and categories

- [x] Add feeds, import OPML
- [x] Export OPML
- [x] Find a feed on the page with feeds
- [x] Edit, pause and remove feeds
- [x] Edit categories: name, color, icon and feeds
- [x] Icons of feeds, fetched by the worker
- [x] How many days back a new feed counts as unread (3 by default)
- [x] Persistent toast when force-fetching feed(s) from /feeds view
- [x] Click a message to close it, except one with an action button
- [x] Create a category while adding or editing a feed
  - [x] A tidier way to choose its icon and color
- [x] Mark the articles of a feed as read automatically after a number of days. Those marked as unread by the user stay unread
- [x] Choose several feeds in the list and move them to a category, pause them, start them again or unsubscribe from them at once
- [x] Ask before two categories are merged, and before the address of a feed is changed
- [x] Ask before all feeds are fetched
- [x] The latest articles of a feed that is found are in a list, with how old they are
- [x] Suggest feeds from the sites that the user's own articles often link to. The worker looks for the feeds, without AI or other services, and an administrator can turn it off
  - [x] Hide a suggestion for good. The hidden ones are in a list, where one or several are shown again
  - [x] New suggestions are shown at the top of the feeds and with a dot on Library and Suggestions in its menu, until the page with them is opened

## Filters and notifications

- [x] Filters
- [x] The page of a feed or a category shows the filters that apply to it, also those for all feeds
  - [x] A switch to turn one off without opening it
- [x] An icon for what a filter does, in every list of filters
- [x] Filters find whole words in writing systems without spaces between words
- [x] The page of a filter shows the matching articles beside the conditions on wide screens, and they stay in view
- [x] Show all articles that a filter matches, also those it has hidden, and open them from there
- [x] Several words in one condition of a filter, and it says if all conditions are needed or one is enough
- [x] A filter can be turned off on its own page, and one that is off stays off when it is changed
- [x] Choose several filters in the list and turn them on, turn them off or delete them at once
- [x] Bug: a filter that was turned off in the list looked like it was on after going back to the list
- [x] Notifications about new articles that match a filter: ntfy, Telegram, Discord, Slack and webhooks, with templates
- [x] Push notifications straight from the app, to each device that is added
- [x] The page of a template shows the message and its preview beside the rest on wide screens
- [x] A template or a service can be turned off on its own page
- [x] Notifications about feeds that fail, and about new versions for administrators
- [x] Notifications: choose how often new articles are sent, a template for them from the start, a warning when no filter uses a template, and when each template last sent something
- [x] Send a notification about new articles at a chosen time of the day, in the time zone of the user, which the browser tells. The date and time in notifications follow it too, instead of the clock of the server
- [x] Clean-up notifications: choose to always send, or only when something was deleted
- [x] Bug: notifications does not work
- [x] A summary of the newest unread articles in a notification, at most 10, made by the AI service of the user: `%summary%` in the templates, and a template for it that is turned off from the start. The form explains how it works. If the AI does not answer, the usual list of titles is sent, and Events says why
- [x] A list of events, for what happens when nobody is looking. It works without any service for notifications
  - [x] Everyone: a feed that stops working, and a new sign-in. A device that is known is marked as read from the start
  - [x] Administrators also: a new version of the app or a plugin, someone who has joined, and problems on the server
  - [x] Each event is marked as read by hand, or all at once. What has been solved is marked by itself
  - [x] Each user chooses how long events are kept after they were read. What is not solved stays
  - [x] Opening a notification marks its events as read, and those without a service see a link to add one
  - [x] It is at the top of Settings, which has a dot when something is unread

## Look and navigation

- [x] Buttons with only an icon have a light background under Library, so that they look like buttons
- [x] Every button with only an icon says what it does when the mouse is over it
- [x] Theme mode and primary color
- [x] Choose how dates and the clock are written, apart from the language. Also in notifications and offline
- [x] Font: 4 or 5 to choose from. Load only the chosen one
- [x] Text size for the app and for articles, per device
- [x] Choose where messages are shown, per device
- [x] Fine-tune the colors
- [x] Logo and icon
- [x] Polish the logo
- [x] Navigation, make it more like an app
  - [x] Back leaves a page instead of adding a step
  - [x] Remember the place in a list when going back
  - [x] Go to the top with the menu choice that is already open
  - [x] Movement between pages
- [x] Page titles with the page and its section, such as Feeds · Library
- [x] Replace the tabs of the pages with feeds with a menu like the one in settings, so that they look the same. Each menu remembers on its own if it is collapsed
- [x] Collapse the menu in settings on wide screens
- [x] Make subpages of /feeds and /settings easier to access on sm devices
- [x] A floating button for adding something, on the pages with feeds, categories, filters and plugins
- [x] A setting for the corners of boxes and buttons, 0 - 4, with a preview
- [x] Choose if the page glides or jumps when going to another article
- [x] A setting that turns the browser's own pull to refresh on or off
- [x] A setting for a short vibration when a button is pressed or an article is swiped. Off from the start, and disabled where the browser cannot vibrate
- [x] Relative times count up while the page is open, and a setting shows date and time instead
- [x] Show unread outside the app: title, icon of the tab, and icon of the app
- [x] PWA: installable, share a site to find its feed
  - [x] Share an url to the installed app and search for its feeds
  - [x] Keep the shared address while signing in
- [x] Support for more languages. English only for now
  - [x] German
  - [x] French
  - [x] Spanish
  - [x] Brazilian Portuguese
  - [x] Japanese, also in the browser extension
  - [x] The settings say when a language was translated by AI, with a link to a form for correcting a text
- [x] Bug: the toolbar stays hidden after closing an article in a list that is too short to scroll
- [x] Bug: the background of the confirmation dialogs is too light for the color of the text in the dark theme

## Users and settings

- [x] Sign-in
- [x] Users: add, disable and delete, and links for a new password
- [x] Two-step sign-in (2FA), optional for each user: a code from an authenticator app, and recovery codes. An admin can turn it off for a user who is locked out
- [x] Settings and profile
  - [x] Icons for the headings on the settings pages and on import and export, as in the statistics
  - [x] The groups on the settings pages and on import and export in boxes, like those under notifications, so that it is clear where each one ends
  - [x] Reset the settings for appearance or reading
  - [x] Two columns on the pages for appearance and articles on wide screens
- [x] A page for administrators, Settings → Features, that turns parts of the app on and off for everyone
  - [x] The page, and one place that both the app and the worker ask. Everything is on from the start. What is turned off is hidden and stops, also when its address is opened, but nothing is removed
  - [x] API: every key stops working, with an error of its own that the browser extension can explain
  - [x] Notifications: nothing is queued or sent, and what waits is dropped. Warn that administrators are not told about problems on the server either
  - [x] Podcasts: no player, only a link to the file
  - [x] Pull to refresh: off for everyone, on Android and iPhone. The setting for it is always shown, and says why when it cannot be used
  - [x] Look for new versions: the server never asks GitHub by itself, only when an administrator presses the button
  - [x] Ask before a part is turned off
- [x] The list of users is in a box, with the button that adds one at the top
- [x] A page where each user connects an AI service with a key of their own: one of the well-known ones, Ollama, or the address of another one. An administrator can turn it off for everyone
  - [x] The list of models is saved, with a mark on one that is good for summaries and a link to the models and prices of each service

## Plugins, API and browser extension

- [x] Plugins, with reading time as the first one
- [x] Install plugins from other repositories
- [x] Skills for AI agents: create a plugin, and try a change in the browser
- [x] A REST API for other programs
  - [x] Keys, errors, limits and who the key belongs to
  - [x] The keys are in a box, with what each may do as a label and a bin that deletes it
  - [x] Articles, search, sync, counts and podcasts
  - [x] Feeds and categories, with OPML
  - [x] Filters and settings
  - [x] Review the security, and a page that shows the documentation
- [x] A browser extension for Chrome and Edge, in `extension/`
  - [x] Add several feeds at once, a summary of the site, and a choice of language
  - [x] "New category" with a name in the list
  - [x] A zip file, so that nobody has to build it
  - [x] Installation in the README
  - [x] Find and add the feeds of a page
  - [x] Settings, and the number of unread on the icon
  - [x] Texts, screenshots and a privacy policy for the Chrome Web Store
  - [x] Published in the [Chrome Web Store](https://chromewebstore.google.com/detail/feedosaur/hbpgodfnfgkedhbaodhcdmdfcpmmbojo), and linked from the README

## Server

- [x] Project setup, database and theme
- [x] Worker: fetch and parse feeds
- [x] First deploy to an LXC
- [x] Docker image
- [x] Tell administrators when there is a new version
- [x] Automatic updates
- [x] Show the current step and a progress bar while a new version is installed, one step at a time: getting it, installing packages, building, restarting
- [x] Statistics for administrators: articles per day, feeds to look at and the size of the database
  - [x] How many fetches there were in the last day, and how many gave something new or failed
  - [x] How many feeds wait to be fetched, and for how long, when fetching has fallen behind
  - [x] Two columns where there is room
- [x] Tests that run with every change
- [x] Check the history for private data
- [x] Screenshots of the app in the README, in light and dark
- [x] The details about notifications in `docs/notifications.md` instead of the README
- [x] Forgotten password and two-step sign-in in `docs/accounts.md` instead of the README
- [x] How filters work, in `docs/filters.md`
