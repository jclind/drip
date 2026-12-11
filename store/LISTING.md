# Chrome Web Store listing answers

Submitted for review on 2026-11-20 as 1.0.0, tag `v1.0.0`. Live since 2026-11-21: https://chromewebstore.google.com/detail/drip-youtube-without-the/kfmmpkmfaoppoibioohgkfgfljfahdfj

Draft, 2026-10-06, checked against `main` on 2026-11-10 (d9fd578).

The images to upload are in `store/images-v5/`: `screenshot-1.png` to `-5.png`, and `tile.png` as the small promo tile. Jesse picked this set on 2026-11-23. Each screenshot has a headline and at most one line under it on the left, and one piece of drip in a white panel on the right, on a pale blue (`#e5f1fc`). The tile is the logo from `store/logo/` on the same blue. `store/art/pieces.js` takes the pictures of drip from the dev pages, and `store/art/capture.sh v5` shoots `store/art/frames-v5.html`.

1.0.0 went live with `store/images-v2/`, planned in `ART-PLAN.md`: a dark capture of drip beside a paper panel with a serif headline and notes. Jesse on 2026-11-23: "ours now just seems like there is too much going on". Its tile was `tile-c2.png`, then `tile-g.png` once the logo changed that day.

## Name

`drip: YouTube without the feed` (Q17, Jesse, 2026-11-10). The manifest's `name` holds it, and `short_name` is `drip`. Every page inside the extension still says drip alone.

The YouTube API branding guidelines (https://developers.google.com/youtube/branding) say not to use YouTube "in conjunction with the overall name" of an app, and allow saying an app is for YouTube. They bind apps that call the YouTube API, which drip doesn't, and the store has many names of this kind, such as "Enhancer for YouTube". If a reviewer objects anyway, fall back to `drip` and resubmit.

Jesse searched the store for "drip" on 2026-11-10 and got 15 results. Two share the name exactly: "Drip", a design token inspector, and "DRIP", a Twitter thread manager. Neither has a rating. The other 13 have "drip" inside a longer name, such as Textdrip, Sku Drip Fetcher, and Water Reminder Buddy - Drip. None of the 15 has anything to do with YouTube, video, or screen time. The store doesn't require a unique name, so the two matches don't block the upload, and the longer name sets drip apart from both.

## Category

Lifestyle > Well-being (Jesse, 2026-11-06). Feed-hiding extensions like UnDistracted sit there, and it's far smaller than Productivity > Workflow & Planning.

## Privacy policy URL

https://jesselind.com/projects/drip/privacy (jesselind PR 30). `PRIVACY.md` is a copy of the page's text. Change both together.

## Single purpose

drip reduces distractions on YouTube by replacing its endless home feed with a search box or one recommendation at a time. Optional daily allowances limit recommendations and watch time.

## Permission justifications

- `storage`: keeps your settings, token balances, stash, channel lists, and 90-day log in the browser. Nothing leaves it.
- Host permission `https://www.youtube.com/*`: when a channel goes on the allow or block list without its name or picture, as one added by handle in Settings does, the service worker loads that channel's public page, without cookies, to read its name and picture (`lookUpChannel` in `src/background.js`). Added 2026-11-04 with the channel lists.
- Content scripts on `https://www.youtube.com/*`: replace the home page, hide recommendations and distractions, and provide the optional watch clock, Stash, and channel lists described below.
- Content script on `https://m.youtube.com/*` and `https://www.youtube-nocookie.com/*`: sends the mobile site and directly opened embeds to the desktop watch page, so the clock applies.

One host permission (www.youtube.com, above), no remote code. For the store's data-use answers, disclose browsing activity and website content: drip processes both locally and sends none of it off the device. Local processing still needs disclosure under the [Chrome Web Store User Data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq). The privacy policy describes YouTube requests and reports you can choose to send through your own mail app.

## What drip changes on YouTube

Installing drip opens a welcome page that asks three questions, then gives a tour. Since 1.1; 1.0 opened on a mode picker.

- Home, Subscriptions, Explore, bare Shorts feeds, and hashtag feeds lead to drip's home page. Quiet shows a search box. Curated reveals one recommendation at a time for free. Full drip adds daily allowances for recommendations and watch time. You can customize these parts in Settings.
- Watch-page recommendations, end screens, and in-video recommendation cards are hidden. Autoplay is turned off, and each new video opens in theater mode. Playlists and mixes can keep playing.
- Comments stay behind a Show comments button for each video. The miniplayer is hidden, and playback pauses when you leave the watch page.
- YouTube's sidebar becomes a short menu. Create and Ask YouTube are hidden. The notification bell and Shorts shelves and links are hidden by default, with switches to show them again. Shorts always open as regular videos.
- Search ads, injected recommendation shelves, "people also" rows, and AI summaries are hidden. With the search cap on, 10 results show at a time, followed by a free More results button.
- Watch pages are centered when there is no playlist queue, live chat, or open panel beside them. Join, merchandise, Clip, Thanks, Ask, and game and channel cards in the description are hidden.
- With watch time on, playing videos use minutes bought with drops, and running out pauses the video behind a lock. Background audio counts, ads do not. Optional Dry hours stop watching on drops during a daily range. Allowed channels and "I need this one" unlocks play without using minutes. Embeds on other websites and music.youtube.com are outside drip's scope.
- "I need this one" on the lock unlocks one video for the day, with a typed reason, 3 times a week.
- With Stash on, you can keep videos for later from reveal cards, search, and watch pages.
- Channel lists: an allowed channel's videos play without using minutes, and a blocked channel never comes up in a reveal. Allow from Settings, or from the channel's page while watch time is on. Block from a reveal card's menu or Settings.
- Settings has three tabs: Settings (modes, each part's limits, Dry hours, the YouTube switches, Export and Import), Channels (the allow and block lists), and History (today's use and a week's chart, with the reasons typed for each unlock).

## Description

The store's Description field is plain text, and line breaks are the only formatting it keeps. The text is `store/description.txt`, 163 words, submitted with 1.0.0 on 2026-11-20. Paste it as is, with its blank lines.

Keep it at 200 words or fewer: what drip takes away, the three modes, the next-day rule, and privacy. Jesse, 2026-11-18: "concise and conveying only what is important to know, it should be easy to skim". The "What drip changes on YouTube" list above is the full record and stays in this file, out of the store description. Six council rounds settled the wording, and the run's record is `.council/store-description/STATE.md` on beacon.

## Short description (132 characters max)

Replaces YouTube's endless home feed with a search box or one recommendation at a time, with optional watch time limits.

## Before submitting

1. Bump `version` in `manifest.json`. 1.0.0 was the first upload.
2. `bin/build-release`, then load `dist/drip-<version>.zip` unzipped in Chrome and run `test/BROWSER.md`.
3. Check that https://jesselind.com/projects/drip/privacy is live and that `PRIVACY.md`'s copy still matches it. The contact email is `apps@jesselind.com` (forwards to Jesse's Gmail through ImprovMX), and the developer account should use it too.
