# Notifications

Add where the notifications go under **Settings → Notifications**: the device you are using, ntfy, Telegram, Discord, Slack or a webhook of your own. The page shows the steps for each.

If the service is on your own network, such as Home Assistant, add its host to `ALLOWED_PRIVATE_HOSTS`, which is described under [Configuration](../README.md#configuration).

## This device

**This device** sends notifications straight to the browser or the installed app, without another app or an account. Add it on every device that should get them.

- Feedosaur must be opened with HTTPS. Without it, use ntfy.
- On iPhone and iPad, first add Feedosaur to the home screen and open it from there.
- The device is removed when it is signed out, also from another device, and after 90 days without being used.
- The notifications go through the service of the browser, such as the one of Google, Apple or Mozilla. They are encrypted, so the service cannot read them, but it sees that something is sent. The server must be able to reach the internet.

If a device stops getting notifications, the list of services says so. Add it again from the device, and the templates that use it are kept.

## Templates

A **template** decides when a notification is sent, to which services and with what text. One about new articles can be for all feeds, or for the feeds or categories you choose, and is sent right away, at most once an hour, at most once a day, or every day at a time you choose. One about the clean-up can be sent every time, or only when something was deleted. Make as many as you like, and choose templates in each filter.

A chosen time follows the time zone of the device you save the template from, which is shown below the time. It stays the same when you travel, until you save the template again. What is new and unread is sent at that time, and nothing when there is nothing new. If the server was turned off then, it is sent when the server starts again.

## Summary by AI

The template **Summary by AI** sends a few sentences about the new articles instead of a list of titles. It is turned off from the start, and is sent at most once a day unless you change it. Connect a service under **Settings → AI** first. In a template of your own about new articles, write `%summary%` where the summary should be.

- The newest unread articles are read, at most 10, and only the beginning of long ones.
- Articles from feeds with a password in the address are never sent to the AI service. A secret in another part of the address is not noticed.
- The service is asked once for each notification, which most services charge for.
- If the service does not answer, the list of titles is sent instead, and **Events** says why.

## Webhook

A webhook of your own gets a `POST` with JSON:

```json
{
  "event": "filter",
  "title": "New in Meteorites (1)",
  "text": "• Large rock heading this way\nhttps://example.com/1",
  "filter": "Meteorites",
  "count": 1,
  "articles": [
    {
      "title": "Large rock heading this way",
      "url": "https://example.com/1",
      "feed": "The Cretaceous Times",
      "category": "Space",
      "date": "2026-12-28T09:30:00.000Z"
    }
  ],
  "unread": 12,
  "time": "2026-12-28T09:31:00.000Z",
  "app": {
    "name": "Feedosaur",
    "version": "2026.12.18",
    "url": "https://rss.example.com"
  }
}
```

When feeds stop working, `event` is `feed` and there is a `feeds` list with `title`, `url` and `error`. For a new version, `event` is `update`, with `version`, `changes` and `url`. The others are:

| `event` | Fields |
| --- | --- |
| `article` | `count` and `articles`, as for a filter |
| `signin` | `device` |
| `plugin` | `count` and `plugins`, a list with `name` and `version` |
| `member` | `member` |
| `cleanup` | `removedArticles`, `removedBackups`, `databaseBytes` and `freeBytes` |
| `problem` | `problem`, with `code` (`cleanup`, `disk` or `plugin`) and what is known about it |

**Send a test** sends an example with `event` set to `filter`, and `"test": true` so that you can tell it apart.

## Home Assistant

The fields are in `trigger.json`:

- `trigger.json.event` tells what it is about. With the condition below, only problems on the server get through:

  ```yaml
  condition: template
  value_template: "{{ trigger.json.event == 'problem' }}"
  ```

- `trigger.json.unread` is the number of unread articles.
- `trigger.json.articles` is the list of new articles, each with `title`, `url`, `feed`, `category` (`null` if the feed has none) and `date`.
