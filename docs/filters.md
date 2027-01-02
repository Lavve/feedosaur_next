# Filters

A filter does something with articles as soon as they come in. Create one under **Library → Filters**, from the page of a feed or a category, or from an open article. Filters are your own, and change nothing for other users.

## What a filter can do

| | |
| --- | --- |
| **Hide** | The articles are not shown in your lists or when you search, except those you have saved. They are not deleted |
| **Mark read** | The articles are no longer unread. If you mark one as unread yourself, it stays that way |
| **Save** | The articles are put under **Saved**. If you remove one from there, it is not saved again |
| **Nothing** | Only for a filter that sends notifications |

Every filter that does not hide articles can also [send a notification](notifications.md) about new ones that match.

**Applies to** decides if the filter is for all feeds, one category or one feed.

## Conditions

A condition looks in the title, the text, the author or the link of an article. Capital and small letters are the same.

| | With `car` |
| --- | --- |
| **contains** | Also finds "scar" and "cars" |
| **contains the word** | Finds "car", but not "cars" |
| **does not contain** | Finds what has no "car" in it, and so not "scar" either |
| **is exactly** | The whole title, text, author or link must be "car" |

In writing without spaces, such as Chinese, Japanese and Thai, **contains the word** uses a dictionary to see where words end. It can be wrong about names and new words. Use **contains** for those.

### And, or

- **Several words in one condition** mean *or*: one of them is enough. Put a comma or Enter between them. With **does not contain**, none of them may be there.
- **Several conditions** mean *and* if you choose **All**, and *or* if you choose **Any**.

If an article must have two words, make one condition for each and choose **All**.

## Examples

**Hide advertising**

- Title *contains the word* `advert`, `sponsored`, `deal`
- What to do: **Hide**

**Save what is about Mars, but not the chocolate**

- Title *contains the word* `mars`
- Title *does not contain* `chocolate`, `candy`
- How many conditions must be met: **All**
- What to do: **Save**

## Good to know

- A filter also works on the articles that are already there. **Matching articles** shows the latest of them before you save. When the filter is saved and enabled, **Show all** opens the whole list, also with those it has hidden. Notifications are only about new ones.
- If you turn off or delete a filter, the articles it has hidden come back, and those it has marked as read are unread again unless you have opened or marked them yourself. Saved articles stay saved.
- When several filters match an article, all of them work. If one of them hides it, no notification is sent about it.
- **Text** is what the feed sends. Many feeds only send the beginning of the article.
