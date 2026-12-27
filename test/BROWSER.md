# Browser checklist

What `node --test` can't cover: YouTube's real pages. Run it before a release and after any YouTube markup fix, on a computer whose Chrome window is visible. air's window is hidden, so videos there never play and lazy pages load little.

`bin/browser-check` runs part of this list on real YouTube in a headless Chrome for Testing, so a session can run it instead of a person: all of lines 10, 11, 22, 23, and 34, the first part of lines 1, 14, and 24, and a check that stopping drip's service worker loses nothing. With a signed-in test profile (`bin/browser-check --login` once) it also runs lines 2, 3, and 43; logged out, it skips them. `bin/browser-check --list` shows exactly what each one checks. A person still runs the rest, and the parts of 1, 14, and 24 it doesn't reach.

Start from a reloaded extension and refreshed YouTube tabs. The dev panel's Clock row shifts drip's own time (not YouTube's): Dry −6m jumps to 6 minutes before Dry hours start, Dry end −1m to a minute before they end, and Real puts it back. Jumping past the reset rolls the day, and Real doesn't undo that, so on an install whose history matters, try a range that doesn't hold the reset hour. With Developer mode on in Settings, the dev panel (bottom left) sets minutes and tokens, and its Run reset now does what the daily reset does, so items 11, 18, and 29 don't need to wait for a real day. Each line is an action, then what should happen. Note any line that fails, with the date.

## Token page

1. Open youtube.com. The page fades in, there's no video grid or chip bar, and the home page shows the glass, minutes left, the drop and card counts, +15m and Reveal video with their prices, and Stash open on 3 rows.
2. Click Reveal video. A gray placeholder holds the card's place, then one card appears with a thumbnail, title, channel, and length, and cards drop by 1. +15m and Reveal video go, and Stash collapses to its header.
3. Click Stash. The card stays up, the button says Stashed, and the Stash list's count goes up by 1. Click Stashed and it comes back out. Click Reveal next. A new card takes this one's place, cards drop by 1, and the first card is gone for good. Click ×. The card goes and the empty page comes back.
4. In Settings, set Reveal from to Subscriptions, then click Reveal video on the home page. "Checking your subscriptions…" shows, then a card from a subscribed channel, or "Nothing new from your subscriptions" with no card spent.
5. Open a second YouTube tab and play a video in it. Back on the home page, hover a button and click it a few times. Every click works, and the button doesn't flicker. Double-click +15m: it buys one drop, not two. Double-click × on a card: the card goes, with no error. With reduced motion on (System Settings, Accessibility, Display), Tab to +15m and hold Enter for two seconds: it buys one drop. Do the same on the lock screen's +15m, with reduced motion on and then off: it buys one drop each time, the lock drains away, and it stays down.
6. With 0 minutes and a card up, Watch reads "Watch · -1" with a drop. Clicking it spends a drop and the video plays. Stash rows show "-1" and a drop by their play icon, and work the same way.
7. Hover a Stash row and click its ×. The row reads "Removed · Undo" for 5 seconds. Undo puts it back where it was.
8. With YouTube in light mode and in dark mode, the page reads well: the glass outline is visible, Watch is black in light and white in dark, and Reveal video stays gold.
9. Narrow the window until the column is under 380px. Nothing overflows, and Stash shrinks to its icon.

## Watch page and clock

10. With 0 minutes left, open a watch page. The video never starts, not even for a moment. The water rises and the lock says "Time for a breather." with drops left, or "You've had your fill." with none.
11. Click +15m on the lock. The water drains, the video plays, and the pill says about 15m left.
12. Let it play 2 minutes. The pill counts down, and Today's minutes in Settings' History rise by 2.
13. Click Stash on the pill while the video plays, five times in a row on five videos. Every click works.
14. The page opens in theater mode. There's no sidebar, and the end screen shows no suggestions. The title, channel row, and description sit centered under the video, in theater and default mode. In YouTube's dark theme with Ambient mode on, leave theater mode on an HD video: the glow shows around the player and there's no scroll bar at the bottom. There's no Join and no "Shop the ... store" shelf, and the buttons are Like, Share, Save, Download, and "...". Expand the description: the transcript is there, but no game card and no channel card. Open the transcript, and the column on the right comes back; close it, and the page centers again. A playlist's queue and a live stream's chat keep their column. Close the chat, and the page centers; the chat card under the video opens it again. A premiere, whose chat replay starts closed, opens centered. In default view there's no strip of buttons down the right edge, and the description is under the video. On accounts YouTube gives that strip, the transcript in default view opens from the panel a click on the title brings up, and closing a playlist's queue brings the strip back until its Playlist button opens the queue again. A hashtag in the description opens the drip page.
15. Comments are hidden behind Show comments. Clicking it shows them for this video only. The next video hides them again.
16. In fullscreen, the player has no Comments button.
17. Let the minutes run out while a video plays, with grace mode off. It pauses within a second or two of 0 and the lock shows. With the pill in view, the paused picture stays up while the last drop falls, and the player doesn't go black before the water covers it.
18. Turn grace mode on (it applies at the next reset). The next day, run out of minutes mid-video. That video finishes, and opening another video shows the lock.
19. With minutes left, play two videos in two tabs for a minute. The minutes go down by about one minute, not two.
20. On the lock, click I need this one, type a reason, and unlock. The video plays, the pill says Unlocked, and the reason shows under Why you needed one in Settings.
21. On the lock with drops left, hover Done for now: thin blue rings leave the button. Click it: rings cross the panel, the water falls away onto the home page with no blank page between, the kept drops fall into the drop counter one at a time as the count rolls up, and a gray "N kept" tag slides out beside it for 3 seconds. Do it twice in one tab; the second time home was already built, and the drops still land. Then Run reset now in the dev panel: the new drops fall in with an "N new" tag, and the cards spin up with their own. Refresh: nothing lands again.

## Redirects and blocking

22. Open a `/shorts/` link. It opens as a normal watch page.
23. Open `/feed/subscriptions`, `/feed/explore`, and `/gaming`. Each lands on the token page.
24. Open `m.youtube.com`. It moves to `www.youtube.com`. Then open DevTools, turn on the device toolbar with any phone picked, and reload youtube.com: the desktop site loads once with the token page and `app=desktop` in the address, and doesn't reload in a loop.
25. Open a YouTube embed on another site, such as a news article. It plays without drip.
26. Search for something. At most 10 results show, with no Shorts or "People also watched" shelves, each has a Stash button, and More results shows the next 10. Signed in, the filter row has no Ask YouTube chip and no result has an AI "Summary" box, but chapters still show.

## Pages

27. The popup shows the glass, minutes left, and both balances, in Chrome's light and dark theme. Settings opens Settings. With a YouTube tab open in another window, Open YouTube brings that tab forward; with none open, it opens youtube.com in a new tab.
28. In Settings, click + on Balance cap and click Save. The stepper stays at 3 days, a gray "2 days until 4:00am · Undo" chip appears by the label, and the save bar says "Saved. 1 change starts at 4:00am." for a moment. Undo removes the chip and puts the stepper back at 2. Lower Drops per day and save, and it applies at once with no chip.
29. Tab to a stepper's number and use the arrow keys, Home, and End. − dims at the minimum and + at the maximum.
30. Turn Developer mode on, then pick each profile under "Show Settings with". Each shows the sample banner, and nothing overflows. Back on Your data, your real settings are unchanged.
31. History shows this week's bars with today's letter bold, the daily average, and last week's dashed line. ‹ steps back a week and the label and every number follow. Click a bar: the block below names that day and shows its drops, cards, and unlocks. Narrow the window to phone width: nothing overflows.

## Welcome page

32. Install drip in a fresh Chrome profile. The welcome tab opens on "What should replace the home feed?" with no answer picked, three gray progress drops, and no footer. Pick One recommendation at a time, then 2 hours, then Yes: the result says "That's Full drip." with three rows and the hash `#done`, and the popup shows 8 drops. Change on the Dry hours row's hour pickers: neither offers the other's hour, and Settings shows the new range. Change on A day, pick No limit: the Dry hours row goes and Settings shows watch time off. Reload on `#done`: the result shows what Settings has. A reload with no hash asks again with nothing picked. Then pick 1 hour again and press See how Full drip works. The tour's notes show the answers: the drop counter's note says 4 drops a day at 15m each, and after the first reveal the card counter's note says 10 cards a day. Change and Back on the first step go to the result, and so does the browser's Back. A reload keeps the step (`#tour-3`). Go through all five steps: +15m fills the glass, Reveal video shows a card, Watch opens the player, Play drains the pill until the lock rises, and Done for now falls away to the home page, where the kept drops land with an "N kept" tag. The stage stays the same height on every step, so Next never moves. Step 5's table lines up in columns, and at a narrow window it stacks with nothing cut off. Then Open YouTube on the last step goes to youtube.com. The popup shows the same drops and minutes as before the tour.

## After a day boundary

33. Leave a token page open past the reset hour. Within a second of the reset, its balances update without a refresh. To skip the wait, press +1h and +1m on the dev panel's Clock row until its clock reads a minute before the reset, then leave the page alone for that minute.

## Top bar and menu

34. On any YouTube page, at any window width, there's no sidebar and no icon strip down the left, and the page uses the full width. The top bar has no Create, no Ask YouTube, and no bell, and the search box says "Search". Logged out, Sign in still shows.
35. Click the menu button at the top left. drip's menu drops under it: Home; You, History, Playlists, Watch later, Liked videos, Your videos, Downloads; Channels. Each link opens its page, and Channels opens the list of your subscriptions. A click outside, Escape, or a page change closes the menu. Tab to the button and press Enter: the menu opens with Home focused, and Escape puts focus back on the button.
36. In Settings, turn off Hide the notification bell and save. It waits for the reset with a gray chip; after Run reset now, the bell is back. Turning it on again hides the bell at once.
37. In Settings, turn off Watch time. Its rows fold away under the header, the name and icon go gray, and Tab skips them. A bar at the bottom says "1 change not saved" with Undo all and Save. Scroll the page: the bar stays in view. Try to close the tab, and Chrome asks first. Click Undo all: the rows come back and the bar goes.
38. In Settings at a phone width (DevTools, 390px), Cards per day with Counted puts its two controls on a line under the label, and nothing runs off the right edge. With Unlimited, the picker sits beside the label.
39. On an install more than a day old (the first day has no waits), in Settings on Full drip, pick Quiet and save. The four switches stay off and their sections stay folded, each header has "On until 4:00am · Undo" (Cards: "Counted until 4:00am"), the mode row says "Quiet from 4:00am. Until then, Full drip.", and the save bar says "Saved. Quiet starts at 4:00am." YouTube still runs Full drip until the reset. Undo on Watch time turns its switch back on and the mode row reads "Your own mix from 4:00am". Pick Curated and save: Search and Stash come back on at once, and the line reads "Curated from 4:00am."

## Channel lists (Q31)

40. On a channel page, Allow in drip sits beside Subscribe. Click it: it reads "Allowed from 4:00am". After Run reset now it reads "Allowed in drip". In Quiet, in Curated, or with Watch time switched off, the channel page has no Allow button, and it comes back within a second of Watch time turning on.
41. With 0 minutes, click a link to that channel's video. It starts on its own (air can't show this: Chrome refuses autoplay there with no click on the page), plays, the pill says Allowed channel, and the minutes stay at 0. Click to another channel's video in the same tab: the lock rises within about 2 seconds.
42. With the allowed video playing, click Allowed in drip on the channel page in another tab. The video locks within a second or two.
43. On a reveal card, open ⋯ beside the title and click Block. It turns red, "Click again to block", and the menu keeps its width. Wait 3 seconds and it goes back. Click it twice: the card stays, dimmed with a Blocked chip, with Reveal next and ×, and that channel isn't dealt again. Escape or a click elsewhere closes the menu. Settings' Channels lists it.
44. In Settings, Channels has Allowed and Blocked tabs, with counts. Each channel is one tile with its picture (after drip has seen its channel page), name, and handle. Clicking the tile opens the channel in a new tab. A channel waiting for the reset has a gray clock tag with the time and a grayer name. With 5 allowed, the add field says "Full. Remove one to add another." and is grayed out. An empty list is a dashed tile, "No channels blocked yet." Left and Right arrows move between the tabs. × on a blocked channel unblocks it at once, and its tile reads "Unblocked <name> · Undo" for 5 seconds; Undo blocks it again.
