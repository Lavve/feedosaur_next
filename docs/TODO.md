# To do

## Next

- [x] Project setup, database and theme
- [x] Sign-in
- [x] Worker: fetch and parse feeds
- [x] Add feeds, import OPML
- [x] Article list: read, save, undo, keyboard shortcuts
- [x] Support for more languages. English only for now
- [x] Remove old articles that nobody has saved
- [x] Fetch new articles now, with a button or R
- [x] First deploy to an LXC
- [x] Edit, pause and remove feeds
- [x] Edit categories: name, color, icon and feeds
- [x] Icons of feeds, fetched by the worker
- [x] Attachments: video, sound, images and other files
- [x] Filters
- [x] Settings and profile
- [x] Users: add, disable and delete, and links for a new password
- [x] PWA: installable, share a site to find its feed
- [x] Plugins, with reading time as the first one
- [x] Install plugins from other repositories
- [x] Find a feed on the page with feeds
- [x] Export OPML

## Settings

- [x] Order of articles: newest or oldest first
- [x] Theme mode and primary color
- [x] Font: 4 or 5 to choose from. Load only the chosen one
- [x] Text size for the app and for articles, per device
- [x] How many days back a new feed counts as unread (3 by default)

## Later

- [ ] Bug: notifications does not work
- [ ] A browser extension for Chrome and Edge, in `extension/`
  - [ ] A zip file, so that nobody has to build it
  - [x] Add several feeds at once, a summary of the site, and a choice of language
  - [x] Installation in the README
  - [x] Find and add the feeds of a page
  - [x] Settings, and the number of unread on the icon
- [x] Notifications: choose how often new articles are sent, a template for them from the start, a warning when no filter uses a template, and when each template last sent something
- [x] Show the current step and a progress bar while a new version is installed, one step at a time: getting it, installing packages, building, restarting
- [x] Bug: the background of the confirmation dialogs is too light for the color of the text in the dark theme
- [x] Persistent toast when force-fetching feed(s) from /feeds view
- [x] Bug: the toolbar stays hidden after closing an article in a list that is too short to scroll
- [x] Make subpages of /feeds and /settings easier to access on sm devices
- [x] A REST API for other programs
  - [x] Keys, errors, limits and who the key belongs to
  - [x] Articles, search, sync, counts and podcasts
  - [x] Feeds and categories, with OPML
  - [x] Filters and settings
  - [x] Review the security, and a page that shows the documentation
- [x] Podcasts
  - [x] Keep playing while browsing
  - [x] Remember the position
  - [x] Change the speed
  - [x] Add a setting that keeps the article unread until the episode has been heard
  - [x] Add a setting that plays the next episode by itself
- [x] Navigation, make it more like an app
  - [x] Back leaves a page instead of adding a step
  - [x] Remember the place in a list when going back
  - [x] Go to the top with the menu choice that is already open
  - [x] Movement between pages
- [x] Page titles with the page and its section, such as Feeds · Library
- [x] Notifications about feeds that fail, and about new versions for administrators
- [x] Notifications about new articles that match a filter: ntfy, Telegram, Discord, Slack and webhooks, with templates
- [x] Statistics for administrators: articles per day, feeds to look at and the size of the database
- [x] An expanded list, where every article is open
- [x] Choose how much the list of articles shows: compact, cozy or detailed
- [x] A setting that marks articles as read when scrolling past them
- [x] Replace the tabs of the pages with feeds with a menu like the one in settings, so that they look the same. Each menu remembers on its own if it is collapsed
- [x] Relative times count up while the page is open, and a setting shows date and time instead
- [x] A setting that turns the browser's own pull to refresh on or off
- [x] Article search
- [x] Decide where "Show read articles" and "Mark all as read" belong
- [x] Swipe an article to mark it as read or save it
- [x] Tests that run with every change
- [x] Fine-tune the colors
- [x] Full text as a plugin: fetch the whole article from the site
- [x] Choose if the page glides or jumps when going to another article
- [x] Collapse the menu in settings on wide screens
- [x] Logo and icon
- [x] Polish the logo
- [x] Docker image
- [x] Tell administrators when there is a new version
- [x] Automatic updates
- [x] Show unread outside the app: title, icon of the tab, and icon of the app
- [x] Check the history for private data
