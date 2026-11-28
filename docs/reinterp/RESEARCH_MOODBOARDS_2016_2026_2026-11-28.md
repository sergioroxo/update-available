STATUS: live

# Moodboards for 2016 and 2026: a real design for every screen (28 Nov 2026)

*Research only. No code or data was changed and nothing was committed. Asked in the headset run of 28 Nov
(HEADSET_RUN_2026-11-28.md items 31 and 40). His words: "all of the visual cultural references that we have on the project, we
need to match it with real examples and the mood boards of those real examples". On 2026's news: "this doesn't read as a news
article … doesn't read like a browser … like any of the designs of the time" and "no spacing of the text … doesn't read as a real
layout".*

*This file covers 2016 (e3, Vera) and 2026 (e4, Maya). Another researcher covers 1997 and 2003. A third covers the assistant
windows (L, Second Thoughts and Shepherd as chat panes), so they get only a light touch here. Sources: the data
(`era_sites*.json`, `s3_*.json`, `s4_*.json`, `e3_training.json`, `e3_news.json`, `era3_devices.json`), the code that draws the
screens (`phoneE3.ts`, `graceQueueLite.ts`, `lScreen.ts`, `e4ActOne.ts`, `theme/phone.ts`, `theme/fonts.ts`), and
VISUAL_CULTURE_INVENTORY_2026-11-09.md. I also looked at eight headset frames from 28 Nov: 101834, 101937, 102727, 102931,
120201, 120513, 120758 and 121212. They are in `out/trial-2026-11-28/frames/` (local, untracked).*

*Links: every URL was checked on 28 Nov 2026, either through the Wayback availability API or by opening it. A Wayback link
carries its capture date in the path. "Captured" means that date; "dated" means the page's own date. Nothing was downloaded.
**Real names appear in this file only as references.** The on-screen rule is unchanged (CLAUDE.md): invented marks only. From
each reference, take the grammar: the grid, the spacing, the type scale and the component. Never take its logo, wordmark, exact
brand colour or icons. Any new colour goes into the era's theme file (`theme/era3.ts`, `theme/phone.ts`, `theme/era4.ts`), as the
palette law requires.*

---

## 0. Why the screens do not read as real (both eras)

The frames show six causes, and the code confirms each one. Every entry below assumes these fixes.

1. **Each pane is the width of a phone or a tablet, but is laid out as neither.** The glass is 676 px across in 2016 and 710 px
   in 2026 (`theme/fonts.ts`). The panes are narrower still (see the table below). At these widths a real site shows its
   **mobile layout**: one column, 16–20 px margins, 16–18 px reading text. The piece puts desktop-sized text (12 px) in 2026's
   phone-wide page. It also puts large phone text (13 px) in 2016's column, which is only half a phone wide. The result looks like
   neither device. **Rule for every entry below: take each reference at the breakpoint that matches the pane's width.**
2. **Type sizes do not step.** The 2026 article (`e4ActOne.ts` `drawStory`) sets the masthead at 16 px and the headline at 17 px
   on a 21 px line step. The body is 12 px on 15 px, the two readings 11 px on 14 px inside boxes, and the source 9 px. That gives
   a headline-to-body ratio of 1.4 : 1 and body leading of 1.25. Real news pages run about 1.6–2 : 1 with leading of 1.45–1.6.
3. **2026 has one weight.** `fonts.ts` gives 2026 Inter at weight 600 for every size up to 99 px (`e4: { boldBelow: 99, weight:
   '600' }`). Body text, labels and headings are therefore all semibold, and no level of text stands out. Real 2025 interfaces
   use 400 for reading text, 500–600 for names and labels, and 700 for headlines.
4. **In the headset, the size floor raises the type but not the line steps.** `textPx` lifts any size under 11 px (2026) or 10 px
   (2016) to that floor. The line steps, however, are constants passed to each draw call (`drawRich`'s `lineH`, the phone's 17 px
   rows). So in the headset the article's source line probably becomes 11 px on a 12 px step, and the readings 11 px on 14 px.
   This is a likely direct cause of "no spacing" in the headset. One measurement would settle it: draw the page with
   `largeText()` on and log each line's size against its step.
5. **Boxes stand in for whitespace, and the usual parts of each screen are missing.** Text sits in bordered boxes where a real
   page would use space and a hairline (the readings, the tour and training cards). The parts that make a screen read as a
   browser, a phone app or a chat are also missing. 2026's article has no tab, address bar, byline, image or paragraph spacing.
   2016's group chat has no date chip, no sender names inside the bubbles, and no time stamps.
6. **The news serif is not shipped.** `newsFor` asks for Georgia, then Times New Roman, then the generic serif. Only Inter,
   Roboto and Fixedsys Excelsior are in `public/assets/fonts/`, so the Quest's browser falls back to its own serif (probably Noto
   Serif; check). A free news serif can be vendored the same way Inter was: **Newsreader** (OFL, drawn for reading news on
   screens; captured 11 Nov 2025:
   http://web.archive.org/web/20251111232017/https://fonts.google.com/specimen/Newsreader) or **Source Serif 4** (OFL; captured
   11 Feb 2026: http://web.archive.org/web/20260211080303/https://fonts.google.com/specimen/Source%20Serif%204).

**Pane widths and the real device they match.** These are approximate; widths were read from the code and the frames.

| pane | width on the glass | the real device at that width | design it as | what reading text becomes |
|---|---|---|---|---|
| 2016 Handset Window | 180 px (drawn ×2, shown ×1.07) | half of a 2016 phone (360 dp Android, 375 pt iPhone 7) | a 360 dp phone at ×0.5, **or widen the window** | real 16 sp text would be 8 px, under the 10 px floor. At ~250 px wide (×0.7) it becomes 11 px with about 30 characters a line |
| 2016 GracePlatform | about 480 px | a 2016 web app at its tablet breakpoint (768 px) ×0.63 | 768 px, with Material 2016 tablet keylines (24 dp margins, 64 dp app bar) | 16 px text becomes 10 px; set labels at 16 in the design, not 13–14 |
| 2026 AI pane, Act I | 214 px | a browser AI sidebar (about 360–420 px on a 1440 px screen) | the assistant researcher's call | real 15–16 px chat text would be about 9 px, so this pane must widen, or its text stays non-standard |
| 2026 page pane, Act I | about 470 px | a large phone (412 dp Android, 430–440 pt iPhone Pro Max) | **real mobile web layouts at about 1 : 1** | real 16–18 px body stays 16–18 px, well above the 11 px floor |
| 2026 page pane, Act II | about 345 px | a small phone (375 pt) | the same mobile layouts, ×0.9 | 16 px body becomes 14–15 px |

---

## 2016 · Vera's workstation (era e3)

*Tuesday 6 December 2016. GracePlatform fills the monitor and the Handset Window stands beside it. The 46A bus and "Mam" place
Vera in Dublin. The phone is meant to be "a different device made by a different company" (`theme/phone.ts`). Today it mixes
iPhone and Android: an iOS 7–10 grammar (the grouped-table grey, the blue tint, "9:41") drawn in Roboto, Android's face.*

**Decision to make first: one phone system, not two.** My recommendation is **Android 7 "Nougat" with Material Design 2016**.
Roboto (Apache-2.0) is already vendored and is that system's real face, and Material's 2016 spec gives exact metrics. If the
iPhone look stays, its face cannot ship: Apple's licence limits San Francisco to mock-ups for Apple platforms (check). In that
case use Inter for the phone and keep Roboto for GracePlatform. The two devices would then also differ in type, which the phone
theme's own header argues for.

### E3-01 · GracePlatform: sign-in and the welcome tour

- **Invented name:** GracePlatform · Welcome ("TRAINING · STEP 1 OF 4"; the tour's cards run "WELCOME · n OF 5").
- **What it is:** the sign-in ("Welcome back, Vera. Four stories waiting."), then the welcome page with its ON THE TOUR chips,
  then five tour cards under the board, each ringing one thing. This is how the platform introduces a new "story caretender",
  in its warm, efficient, commercial voice.
- **References:**
  - Material Design spec, *Steppers* (captured 30 May 2016):
    http://web.archive.org/web/20160530205119/http://www.google.com:80/design/spec/components/steppers.html.
    Take: numbered 24 dp circles joined by a line, the active label in Medium, finished steps as a check. "Step 2 of 4" is
    a stepper, not a small-caps kicker plus pips.
  - Material Design spec, *Onboarding* (captured 23 May 2016):
    http://web.archive.org/web/20160523162537/http://www.google.com:80/design/spec/growth-communications/onboarding.html.
    Take: one benefit per screen, a large illustration, one line of 16 sp copy, dots with Next/Skip at the foot.
  - User Onboard, teardowns of real product onboarding (captured 2 Dec 2016):
    http://web.archive.org/web/20161202033205/http://www.useronboard.com/. Take: how 2014–16 product tours actually ran,
    step by step, including where they annoyed people.
  - Appcues (captured 1 Dec 2016): http://web.archive.org/web/20161201213330/http://www.appcues.com/, and Intro.js
    (captured 19 Nov 2016): http://web.archive.org/web/20161119021937/http://introjs.com:80/. Take the 2016 tour component: a
    white tooltip card about 300 px wide with a pointer, the target lifted out of a 50–70 % dark overlay, the step count
    ("3 of 5") at the bottom left, and Next as the only filled button.
- **Three changes:**
  1. **One counter, one meaning.** The welcome says "four steps", then the tour numbers five things (HEADSET_RUN P6). Use a
     real stepper for the training (Welcome · Correct a testimony · The places list · Answer the mothers) and a tooltip count
     ("2 of 5") for the tour. The two counters look different because they count different things.
  2. **Make the tour a real product tour.** Dim the board to about 60 %, lift the one thing being shown, and put the card beside
     it with a pointer, not under the tiles. The card: about 300 px design width, 16 px padding, 16 px title in Medium, 14 px
     body, and Back (text) · Next (filled).
  3. **Sign-in as a 2016 web sign-in card.** A centred card about 360 px wide on a soft ground, the wordmark, Material 2016 text
     fields with floating labels, and one full-width raised button. "Your 2014 story reached 211 women" becomes a quiet stat
     line under the card.

### E3-02 · GracePlatform: the board ("Today"), This week, the account badge

- **Invented name:** GracePlatform · Today. The tiles are "Step 2 · Correct a testimony", "Step 3 · The places list" and
  "Step 4 · Answer the mothers", plus "This week", "My account · activity", Lambient on the taskbar, and Start.
- **What it is:** the work queue, presented as cards; the training lives on it. The calendar on the wall carries the shift's
  quota.
- **References:**
  - Trello tour (captured 26 Dec 2016): http://web.archive.org/web/20161226054447/https://trello.com/tour. Take: work as cards
    in lists, cards 272 px wide with 8 px gaps, coloured label chips at the top, and a footer row of small badges (a due date,
    "2/4"). That footer is where "four waiting" and "one place to review" belong.
  - Material Design spec, *Cards* (captured 3 Jun 2016):
    http://web.archive.org/web/20160603121027/https://www.google.com/design/spec/components/cards.html. Take: 2 dp radius, a
    1–2 dp shadow, 16 dp padding, a 16:9 media area above the title, and flat text actions at the bottom left.
  - Zendesk Support features (captured 14 Mar 2017, the closest to 2016):
    http://web.archive.org/web/20170314181618/https://www.zendesk.com/support/features/. Take: the 2016 agent dashboard, with a
    left rail of views and their counts, dense rows, and status pills.
  - Windows design, late 2016 (captured 5 Nov 2016):
    http://web.archive.org/web/20161105195033/https://developer.microsoft.com/en-us/windows/design. Take: the desktop the
    platform runs on, with a 40 px taskbar of icons (not text buttons) and flat title bars. On screen: no logo, no flag.
- **Three changes:**
  1. **Tiles as Material/Trello cards.** Keep the art, but put it in a 16:9 media area. The step title goes under it at 16 px
     Medium and the note at 14 px grey. A status chip ("Start here", "Done ✓") sits at the card's top right. Use **one** word for
     the lit card (NOW against "Start here", HEADSET_RUN P7): the word the tour teaches.
  2. **A real app bar.** 64 dp high: "GracePlatform · Today" at the left; at the right, the account avatar and an activity bell
     with a red count, the way 2016 web apps showed notifications. This replaces "My account · activity 2" drawn as a button in
     the title bar.
  3. **A grid.** 24 dp margins and 16–24 dp gutters, with all cards on one baseline. The training stepper runs across the top.
     "This week" is the first card on the left, because it is the brief.

### E3-03 · Lesson: Correct a testimony

- **Invented name:** GracePlatform · Polish ("Cut Renata's story for the campaign"). It shows Renata's 40-second film, the rule
  "Name the dependency, not the person", Lambient's note, the NOW row, Apply / Skip, and a "Campaign cut · 0:40" panel ("lesbian"
  softened, applied by Lambient).
- **What it is:** editing a testimony, shown as copy-editing. The harm feels like craft.
- **References:**
  - Google Docs Help, *Suggest edits* (captured 1 May 2016):
    http://web.archive.org/web/20160501055459/https://support.google.com/docs/answer/6033474. Take: suggestion mode. The change
    shows inline (struck through, in colour), with a card in the right margin carrying ✓ Accept / ✕ Reject. That is
    Apply / Skip exactly.
  - Grammarly (captured 5 Dec 2016): http://web.archive.org/web/20161205151531/https://www.grammarly.com/. Take: the 2016
    editor, with the text on the left and suggestion cards on the right. Each card names its rule in small caps, shows the
    replacement in a pill, and expands to explain why.
  - The 2016 captioned "silent" video that the campaign cut is turning into. Digiday on publishers' muted, text-on-screen video
    (2016; captured 14 Dec 2019):
    http://web.archive.org/web/20191214061635/https://digiday.com/media/publishers-muted-video-facebook-instagram/. Nieman Lab
    on square video (2016; captured 25 Sep 2022):
    http://web.archive.org/web/20220925202612/https://www.niemanlab.org/reading/square-video-is-all-the-rage-for-facebook-advertisers/.
    Take: square frames, big bold captions and a closing call to share.
- **Three changes:**
  1. **The correction becomes a suggestion card in a right margin** (the Docs and Grammarly grammar). The rule name is a
     small-caps tag; the struck word and its replacement are in two colours; ✓ Apply and ✕ Skip are the card's two actions.
     Lambient's teaching line becomes the card's expandable "why". This also answers P10 ("two lines read as a contradiction"):
     one line is now the heading and the other the explanation.
  2. **One player.** Show the film at 16:9 with a 2016 player bar under it (play, scrubber, 0:01 / 0:40, CC). Burn the subtitles
     into the frame in the 2016 square-video style.
  3. **Spacing.** 24 dp page margins. The NOW line becomes the page's subtitle under the window title. Leave a 16 px gap above
     the action buttons. "Back to Today" becomes a text button with ‹ at the top left (the 2016 "up" pattern), not a box.
- **Note on his call C12** ("Nothing to press. Lambient shows you."): the 2016 demo grammar he describes already exists. An
  animated "watch how" demo plays first, then the same control is lit for you to press. Intro.js and Appcues both did this.

### E3-04 · Lesson: The places list

- **Invented name:** PLACES TO AVOID. A member's post names The Wick ("a lesbian bar, all welcome"); the choice is Add The Wick
  or leave it off.
- **What it is:** a list the network keeps about places, applied to one kind post.
- **References:**
  - Google My Maps (captured 14 Nov 2016):
    http://web.archive.org/web/20161114172005/http://www.google.com:80/maps/about/mymaps/. Take: a named list of places in a
    left panel (name 14 px Medium, area in 12 px grey, a coloured pin per row) beside a map with matching pins.
  - Material Design spec, *Lists* (captured 28 Jan 2017):
    http://web.archive.org/web/20170128215256/https://material.io/guidelines/components/lists.html. Take: two-line rows
    72 dp high, a 40 dp icon at 16 dp, the text on the 72 dp keyline, and inset dividers.
  - Material Design spec, *Chips* (captured 28 Jan 2017):
    http://web.archive.org/web/20170128220644/https://material.io/guidelines/components/chips.html. Take: a tagged place drawn
    as a chip, 32 dp high.
- **Three changes:**
  1. **A real two-line list.** Each row gets the place name, then a grey line ("Harbour Row · added by an administrator"), with a
     pin icon. It then reads as a list of places rather than lines of text.
  2. **The member's post in a 2016 post card.** Avatar 40, name 14 Medium, time 12 grey, body 14/20, and the place as a link chip
     ("📍 The Wick"). The thing the system acts on is then visibly a tagged place.
  3. **The proposed row goes into the list itself,** highlighted, with Add · Leave off inline: the 2016 "pending" row, not a
     separate dialog.

### E3-05 · Lesson: Answer the mothers

- **Invented name:** GracePlatform · Answer the mothers ("FAMILY LINE": a WAITING queue holding Maureen and Annette, and
  SUGGESTED REPLIES).
- **What it is:** mothers write to the ministry, and Vera answers with its scripts. Lambient answers the first one to show how.
  The daughter has no record on this screen (`s3_family.json`).
- **References:**
  - TechCrunch, Facebook's *Saved Replies* for Pages (2 Jun 2015):
    https://techcrunch.com/2015/06/02/facebook-tests-saved-replies-a-tool-that-lets-pages-respond-to-customers-with-canned-messages.
    Also the unified business inbox (dated 15 Nov 2016; captured 20 Nov 2016):
    http://web.archive.org/web/20161120034415/https://techcrunch.com/2016/11/15/facebook-launches-a-unified-inbox-for-businesses-on-facebook-messenger-and-instagram/.
    Take: the 2016 inbox, with conversations on the left (name, first line, time, unread dot), the thread in the centre, and a
    "Saved replies" picker in the composer.
  - Zendesk Support features (the 2017 capture above). Take: the macro (a named canned reply previewed in the composer before
    it is sent) and the requester panel on the right.
- **Three changes:**
  1. **Three panes at the tablet breakpoint:** the queue (avatar, name, first line, how long it has waited), the mother's
     message as a real thread, and the composer with a "Saved replies ▾" picker listing the scripts by title.
  2. **A chosen script fills the composer as a preview** (grey, looking editable) before Send. That is the 2016 macro grammar,
     and it makes "answer with our scripts" visible as a canned text dropped into her voice.
  3. **A client side panel holding only the mother's details.** A real CRM panel with one section makes the daughter's absence
     visible.

### E3-06 · Lambient (the taskbar button and its balloon)

- **What it is:** the friendly 2016 helper (one guide, four era skins; R28 amendment 2). This is the assistant researcher's
  ground, so only a light touch here.
- **References:** Material Design spec, *Snackbars & toasts* (captured 6 Jan 2017):
  http://web.archive.org/web/20170106191014/https://material.io/guidelines/components/snackbars-toasts.html. Also the
  Intro.js and Appcues tooltips above.
- **Three changes:** keep each balloon to 14–16 design px and two lines, with one action. Never draw it over the card it points
  at. Set its tag ("LAMBIENT") as a 12 px Medium caption beside its avatar, not as a coloured badge inside running text (frame
  101937).

### E3-07 · My account · activity (Vera's record)

- **Invented name:** "My account · activity", the record "for continuity of care".
- **What it is:** what the platform filed on her today. 2016's face of the record.
- **References:**
  - Google *My Activity*, launched 28 Jun 2016. 9to5Google's report (captured 18 Jul 2016):
    http://web.archive.org/web/20160718134141/http://9to5google.com:80/2016/06/28/google-ads-opt-in/. The site (captured
    6 Dec 2016): http://web.archive.org/web/20161206231414/https://myactivity.google.com/. Take: a timeline of cards grouped by
    day. Each item has an icon, a verb line ("Searched for…"), a time and a ⋮ menu. A delete option is offered, but keeping the
    record is the product.
- **Three changes:**
  1. **Day headers** ("Today · Tuesday 6 December"), with entries grouped under them as cards.
  2. **One plain verb line per entry,** with the time and a small grey "Why is this kept?" link. That is the 2016
     privacy-dashboard tone, and it suits continuity of care.
  3. **An account header** with avatar 64, name 20 Medium, the role ("story caretender · in training") and tabs (Activity ·
     Stories · Settings).

### E3-08 · Trending (real 2016 news, invented masthead)

- **Invented name:** Trending, from "The Continental Wire" (`e3_news.json`).
- **What it is:** the world outside agrees with the pressure. Nothing comments on it.
- **References:** Facebook newsroom, *Search FYI: An Update to Trending* (26 Aug 2016; captured 20 Nov 2016):
  http://web.archive.org/web/20161120051455/http://newsroom.fb.com:80/news/2016/08/search-fyi-an-update-to-trending/. Take:
  the 2016 right-rail Trending module. It had a small header with category tabs; after August 2016 each item was a bold topic,
  one grey line and a source.
- **Three changes:** set items at 13–14 px with a 12 px grey line for source and date. Give the module a "Trending" header with
  a ↗ glyph and a "See more" link. Seat it in a 300 px right rail aligned with the top of the board.

### E3-09 · Ready to share, and the campaign kit

- **Invented names:** "Ready to share · Renata" (sent: "Shared with 38 ministries in 9 countries"), the campaign kit "Chosen
  Course Compact", and the receipt "Taken down from SisterSignal. The copies stay."
- **What it is:** one testimony, distributed. The same story in four formats, which is the network's real reach.
- **References:**
  - Mailchimp email templates (captured 7 Dec 2016):
    http://web.archive.org/web/20161207092653/https://mailchimp.com/features/email-templates/, and Really Good Emails
    (captured 7 Dec 2016): http://web.archive.org/web/20161207213939/http://reallygoodemails.com/. Take: the 2016 weekly
    newsletter (a 600 px column, a header image, 16 px body, one button) and the ceremony of sending ("on its way", with a
    recipient count).
  - The square captioned video (Digiday and Nieman Lab, under E3-03).
- **Three changes:**
  1. **Show the four outputs as true thumbnails at their real proportions,** in one row with labels: a post card, a 600 px
     email, a 16:9 video page and a 1:1 clip. Distribution is then read in shapes.
  2. **"Sent" as a full confirmation:** a large check, "Sent to 38 ministries in 9 countries", and a "View report" link.
  3. **The campaign kit as a 2016 campaign page:** a hero band, three story cards in a row, and a "Download kit" button.

### E3-10 · Kindredraft (the memory, and "Vera · 2014")

- **Invented name:** Kindredraft ("Kindredraft has a memory for you", then Look back / Not now). The page "Vera · 2014" shows her
  story as published, edited with Lesson 1's rule. "See what you wrote" turns it back to her own words with the cuts struck.
- **What it is:** her own story, edited the same way. His call C15: "it could just be one panel … reduce the amount of
  clickings".
- **References:**
  - Facebook, *Introducing On This Day* (24 Mar 2015; captured 5 Dec 2025):
    http://web.archive.org/web/20251205021903/https://about.fb.com/news/2015/03/introducing-on-this-day-a-new-way-to-look-back-at-photos-and-memories-on-facebook/.
    Take: the memory card ("2 years ago", the original post nested inside it, Share).
  - Timehop (captured 6 Dec 2016): http://web.archive.org/web/20161206042003/http://timehop.com/. Take: the big "years ago
    today" header and memories stacked under it.
  - TechCrunch on Google Photos' *Rediscover this day* (dated 20 Aug 2015; captured 27 Nov 2016):
    http://web.archive.org/web/20161127103400/https://techcrunch.com/2015/08/20/google-photos-introduces-rediscover-this-day-to-help-you-reminisce/.
  - WordPress Codex, *Revisions* (captured 30 Oct 2016):
    http://web.archive.org/web/20161030020348/https://codex.wordpress.org/Revisions. Take: Compare Revisions, with two
    columns, removed text on red, added text on green, and a slider of dated versions.
  - Medium (captured 7 Dec 2016): http://web.archive.org/web/20161207011132/https://medium.com/. Take: the 2016 long read,
    with a column about 700 px wide, a serif body at about 21 px with 1.58 leading, and generous paragraph space.
- **Three changes:**
  1. **One panel, as he asked.** The memory card ("2 years ago · 2014") opens straight to a compare view with two columns, *As
     published* and *As you wrote it*, the cuts in the house red with strikethrough. No second press.
  2. **Typeset her story as a published 2016 post:** serif body with 1.5 or more leading, a 24 px title, and the byline "Vera ·
     2014 · edited with 'Name the dependency'".
  3. **The memory card in the On This Day grammar:** a small header with a calendar glyph, "2 years ago", the opening lines in a
     nested card, and two text buttons.

### E3-11 · Post to the group ("gather" · Maiden-to-be)

*The `group` tile is on the board in `s3_queue.json`. Check whether the visit reaches it.*

- **Invented names:** "gather" (the platform) and Maiden-to-be ("Closed group · 5 members", Admin badges, "Seen by 4").
- **References:**
  - TechCrunch on the Groups redesign around a big cover photo (dated 23 Feb 2012; captured 28 May 2016):
    http://web.archive.org/web/20160528031412/http://techcrunch.com/2012/02/23/facebook-groups-timeline/. This layout lasted
    through 2016.
  - Facebook newsroom, *New Features for Groups* (Oct 2017, one year late; for admin badges):
    https://about.fb.com/news/2017/10/new-features-for-groups-to-build-communities/.
  - Take from both: a full-width cover photo about 3 : 1, the group name over it at bottom left, the "Closed group · members"
    line, a button row (Joined ✓ · + Add members · Notifications), a "Write something…" card, and posts with "Seen by N".
- **Three changes:** use the cover-photo header at its real ratio. Give post cards 12 px padding, an 8 px gap between the name
  row and the text, and 14/20 body. Keep the structure but not the colour: the 2016 social network's blue bar is trade dress,
  so give "gather" its own hue in the theme.

### E3-12 · Tag the video / Streamline ("Preview as viewer", end card)

*Not on the visit's board in `s3_queue.json`. Low priority; kept for completeness.*

- **References:**
  - YouTube (captured 7 Dec 2016): http://web.archive.org/web/20161207000033/https://www.youtube.com/.
  - YouTube Creator Blog, *Keep 'Em Watching with End Screens* (Oct 2016; captured 1 Mar 2017):
    http://web.archive.org/web/20170301001527/https://youtube-creators.googleblog.com/2016/10/keep-em-watching-with-end-screens.html.
  - YouTube Help, *tags* (captured 28 Dec 2016):
    http://web.archive.org/web/20161228135356/https://support.google.com/youtube/answer/146402.
- **Three changes:** the watch page with the player on the left and "Up next" on the right (with its Autoplay switch and
  duration badges on the thumbnails). The end card "Does any of this sound familiar?" as real 2016 end-screen elements (up to
  four, over the darkened last 5–20 s). Tags as chips in a field.

### E3-13 · The Handset Window: lock screen and banner

- **Invented name:** none (the phone itself). "10:18 · Tuesday 6 December" with an Unlock pill; the Messages banner.
- **References:**
  - Apple, *iOS 10* (captured 5 Dec 2016): http://web.archive.org/web/20161205025429/https://www.apple.com/ios/ios-10/. Take:
    the iOS 10 lock screen, with a large light-weight time and the date under it, and notifications as rounded translucent
    platters (app glyph, APP NAME in caps, "now").
  - Android 7.0 Nougat (captured 8 Dec 2016):
    http://web.archive.org/web/20161208205725/https://www.android.com/versions/nougat-7-0/. Take: bundled notifications and
    direct reply.
  - Apple *Human Interface Guidelines*, iOS (captured 15 Nov 2016):
    http://web.archive.org/web/20161115190339/https://developer.apple.com/ios/human-interface-guidelines/.
  - Material Design spec, *Typography* (captured 6 Jun 2016):
    http://web.archive.org/web/20160606153041/http://www.google.com:80/design/spec/style/typography.html. Take: the 2016
    scale (Title 20 sp Medium, Subheading 16, Body 14, Caption 12, Button 14 Medium caps).
- **Three changes:**
  1. Pick the system (see the decision above).
  2. **Banner as a real platter:** 8–13 px radius, an app glyph, the app name and time on one line, the sender in bold and the
     preview in regular, two lines at most.
  3. **No "Unlock" pill.** iOS 10 said "Press home to open" at the foot; Android shows a lock glyph. Use the system's own hint.

### E3-14 · The Handset Window: home screen

- **What it is:** the icon grid (Maiden, Live, Floppy, Camera, Clock, Calendar, Settings, Photos, Weather, Notes, Files, Walk)
  and a date widget.
- **References:** Apple *iOS 10* and *Android 7.0 Nougat* (both above). Material Design spec, *Metrics & keylines* (captured
  10 Jan 2017): http://web.archive.org/web/20170110050323/https://material.io/guidelines/layout/metrics-keylines.html.
- **Three changes:**
  1. **A real grid.** Four columns, with 48 dp icons and 12 sp labels (Android) or 60 pt icons and 11 pt labels (iOS), and a
     dock row of four.
  2. **The date widget belongs to Android only.** iOS 10 kept widgets in the Today view, off the home screen.
  3. **Use full app names, cut by the system** ("FloppySh…"), not hand-shortened labels ("Floppy").

### E3-15 · The Handset Window: Messages list

- **What it is:** the inbox, with the Maiden-to-be group, Orla's message, and SisterSignal's group previews ("3 unread", which
  cannot be opened).
- **References:** WhatsApp (captured 6 Dec 2016): http://web.archive.org/web/20161206180922/https://www.whatsapp.com/ (the
  2016 app screenshots). Material *Lists* (above). Take: 72 dp rows with avatar 48, name 16 Medium, last line 14 grey (prefixed
  "Bea: " in groups), time 12 at the right, an unread count in a filled circle, and a muted glyph.
- **Three changes:** rows at real height with avatars (initial circles are fine). Group rows carry the sender prefix. Show
  "muted" as a speaker-off glyph beside the time, not as a word.

### E3-16 · The group chat: Maiden-to-be (Bea's Malta link, the review, Forward the link)

- **Invented names:** Maiden-to-be (5 members), Bea, Susan, Hanne, Nell; the platform's review bar ("Review could not keep
  up."); "↪ Forward the link".
- **What it is:** the felt heart of 2016. The news arrives from a friend; the platform removes it; Vera forwards it.
- **References:**
  - WhatsApp, 2016 (captured 6 Dec 2016, above). EFF's walkthrough of the August 2016 update, which shows the 2016 interface
    (captured 23 Oct 2016):
    http://web.archive.org/web/20161023063842/https://www.eff.org/deeplinks/2016/08/how-keep-your-whatsapp-data-whatsapp.
    Apple *iOS 10* (Messages, rich links; above).
  - Material Design spec, *Toolbars* (captured 28 Jan 2017):
    http://web.archive.org/web/20170128214422/https://material.io/guidelines/components/toolbars.html.
  - Take the 2016 group-chat grammar:
    - a centred date chip ("TODAY");
    - system lines ("Nell added Susan") in a pale centred pill;
    - in groups, the sender's name in a per-person colour inside the top of the bubble;
    - the time inside the bubble at the bottom right, in 11 px grey;
    - messages from one sender grouped with 2 px gaps, only the first with a tail and a name, and 8–12 px between senders;
    - bubbles up to about 80 % of the width;
    - the link preview inside the bubble (thumbnail, bold title on two lines, domain in grey).
- **Three changes:**
  1. **Fix the width-to-type ratio.** 13 px type in a 180 px column holds three or four words a line (frame 102727: "i'm not
     saying / anything about us. / i just read it four / times."). A real phone holds about 30 characters. Widen the Handset
     Window to about 250 px, or design at 360 dp and scale.
  2. **Names and times inside the bubbles, a date chip, grouped runs.** This answers "who said what". P16's "read that again
     susan" is partly a reading problem: in a real chat Hanne's line would sit right under Susan's, named, in the same run of
     time.
  3. **The review as an in-app banner** under the toolbar, in the platform's colour, with the outlined messages folding as
     designed. Make "↪ Forward the link" a real composer-row button that is always inside the visible edge. P17 found it
     possibly drawn below the window's edge in VR.

### E3-17 · The Malta link preview (the messenger's own reader)

- **Invented name:** The Continental Wire, "Malta votes to outlaw conversion practices". The law is real (Act LV of 2016); the
  paper is invented.
- **References:**
  - Chrome Custom Tabs (captured 8 Nov 2016):
    http://web.archive.org/web/20161108212658/https://developer.chrome.com/multidevice/android/customtabs. Take: the 2016
    in-app browser bar, with ✕ at the left, the page title and the domain stacked, and ⋮ at the right. The site's own mobile
    page sits under it.
  - AMP Project (captured 7 Dec 2016): http://web.archive.org/web/20161207183057/https://www.ampproject.org/. Take: the 2016
    lightweight mobile article (masthead bar, headline, byline line, hero image, body at 1.5).
  - A wire service's 2016 page: AP's *The Big Story* (captured 7 Dec 2016):
    http://web.archive.org/web/20161207003218/http://bigstory.ap.org/.
  - The real coverage in December 2016, for how a wire story on this law was laid out. Global News (captured 9 Dec 2016):
    http://web.archive.org/web/20161209182824/http://globalnews.ca/news/3112174/malta-becomes-1st-european-country-to-ban-gay-conversion-therapy/.
    Slate (dated 7 Dec 2016; captured 8 Dec 2016):
    http://web.archive.org/web/20161208215819/http://www.slate.com/blogs/outward/2016/12/07/malta_bans_ex_gay_conversion_therapy.html.
    MaltaToday (captured 4 Dec 2016):
    http://web.archive.org/web/20161204175017/http://www.maltatoday.com.mt:80/news/national/72245/psychologists_welcome_criminalisation_of_inhumane_gay_conversion_therapy.
- **Three changes:**
  1. **The in-app reader bar** (✕, then title and domain) replaces the masthead set in the app bar. The masthead moves onto the
     page as the paper's own header strip.
  2. **Real article furniture:** a kicker ("WORLD"), the headline on 2–3 lines, a byline line ("By … · The Continental Wire ·
     6 Dec 2016"), an invented exterior photo (no faces, no real building likeness), and body at 1.5 leading.
  3. **A wire reads as a wire through its dateline.** Opening the first paragraph with "VALLETTA, Malta (CW) —" is the
     strongest wire-service signal there is.

### E3-18 · Photos (the camera roll)

- **What it is:** three near-identical photos (one blurred), the bus-sign photo, and Orla's last photo. Felt, with no captions.
- **References:** Apple *iOS 10* (Photos and Memories; above). Google Photos (captured 6 Dec 2016):
  http://web.archive.org/web/20161206215419/https://www.google.com/photos/about/. Take: square thumbnails with 1–2 px gutters,
  3–4 across, date section headers ("14 March"), and a single-photo view with a bottom toolbar and a thumbnail strip.
- **Three changes:** a grid with date headers. **Remove the arrows under the photos** (P11): a real single view moves by
  swiping and the filmstrip. Show the date once, in the header, not under each photo.

### E3-19 · Notes (Mam's unfinished reply, the refusal note)

- **What it is:** read-only notes, newest first. The refusal note has no title.
- **References:** Google Keep (captured 28 Nov 2016): http://web.archive.org/web/20161128102113/https://www.google.com/keep/.
  Also iOS 10's Notes (on Apple's iOS 10 page). Take: a list where the title is bold and the date and first line are grey, and
  an editor whose first line is the title, with the date centred in grey at the top.
- **Three changes:** a centred date header ("6 December 2016 at 22:14"). The first line in bold acts as the title, which suits a
  note with no title. Show the caret and a "Done" while it types itself; no keyboard image, which would look pressable (R28: no
  free text).

### E3-20 · Walk With (the shared step log, "Weekly report · sent Sundays to Deirdre")

- **What it is:** an accountability tracker shared with partners. Read-only.
- **References:**
  - Apple *watchOS* (watchOS 3, which added Activity sharing with friends; captured 11 Dec 2016):
    http://web.archive.org/web/20161211124138/http://www.apple.com:80/watchos/.
  - Covenant Eyes (captured 6 Dec 2016): http://web.archive.org/web/20161206014902/http://www.covenanteyes.com:80/. Its weekly
    report to a chosen partner is the documented form; VISUAL_CULTURE_INVENTORY already names it as a reference.
- **Three changes:** a ring or step graphic at the top. Partner rows (avatar, name, steps). The weekly report shown as an email
  preview card ("Sent to Deirdre · Sunday").

### E3-21 · "Live now · Restoration Hour" (the stream tile)

- **References:**
  - Facebook newsroom, live video (Apr 2016; captured 12 Dec 2016):
    http://web.archive.org/web/20161212180230/http://newsroom.fb.com/news/2016/04/introducing-new-ways-to-create-share-and-discover-live-video-on-facebook/.
  - Facebook Media, *Live* (captured 7 Dec 2016):
    http://web.archive.org/web/20161207161742/https://www.facebook.com/facebookmedia/get-started/live.
  - Periscope (captured 7 Dec 2016): http://web.archive.org/web/20161207080214/https://www.periscope.tv/.
- **Three changes:** a red LIVE badge with a viewer count (eye glyph), comments rising at the bottom left over the picture, and
  a "Live now" row in the 2016 format (thumbnail, title, host, viewers).

### E3-22 · FloppySheep

The approved design (v7: "amazing and that's it"). No change proposed.

### E3-23 · The update at the end of 2016 (GracePlatform joins a larger service)

- **Invented names:** "GracePlatform — Important Changes" and "Continuity of Care — Terms of Service" (`updates.json`).
- **References:**
  - The WhatsApp terms screen of 25 Aug 2016, which shared data with its new owner. Fortune (dated 25 Aug 2016):
    https://fortune.com/2016/08/25/whatsapp-facebook-privacy/. EFF's walkthrough (above). Take: a "We're updating our Terms"
    screen with a short key-points summary, "Read more", a pre-ticked sharing box below the fold, and one big Agree.
  - The 2016 Windows 10 upgrade prompt ("Upgrade now / Upgrade tonight", and the red-X controversy). Engadget (dated 28 Jun
    2016; captured 3 Jul 2016):
    http://web.archive.org/web/20160703020505/https://www.engadget.com/2016/06/28/microsoft-revamps-pushy-windows-10-upgrade-process/.
    Computerworld:
    https://www.computerworld.com/article/1686434/microsoft-backs-off-click-the-x-trick-in-windows-10-upgrade-pitch.html.
- **Three changes:**
  1. Model the notice on the 2016 upgrade prompt: two scheduled choices, plus a "Remind me later" that works once (the law).
  2. Model the terms on the 2016 terms-update screen: the summary first, the full text behind "Read more", and the pre-ticked
     box at the foot.
  3. One live, full-width "I Agree".

### E3-24 · The 2016 era site (frame)

`public/sites/2016/` (the "aero" skin; a flat responsive page). References: Medium 2016 (above) and Material *Cards* (above).
Three changes: one column 680–720 px wide, body 18 px on 1.6, and a Material tab bar for the tabs.

---

## 2026 · Maya's computer (era e4)

*Friday 23 October 2026, 11:02. There is one monitor with two panes: the AI on the left (L, then Second Thoughts, then
Shepherd) and her world on the right (`lScreen.ts`). The real 2025–26 version of that screen is an **AI browser with a
sidebar**: ChatGPT Atlas, Edge's Copilot Mode, Comet and Dia. In those, the page is a full browser window with tabs and an
address bar, and the assistant is a sidebar with its own header, conversation and composer. Most of them put the sidebar **on
the right**. He asked "can the system be on this side?"; whichever side, the page needs browser furniture and the AI needs
sidebar furniture.*

### E4-01 · The desktop (desk26): wallpaper, menu bar, dock, the status line

- **Invented names:** the OS (`desk26`), "Menu", "L · File Edit View", "82%", "Fri 23 Oct · 11:02", "1,204 things handled for
  you this year", "Ask L for help".
- **What it is:** an invented operating system of the period, modelled on current macOS and Windows (his 22 Nov).
- **References:**
  - Apple newsroom, *Liquid Glass* (9 Jun 2025; captured 16 Nov 2025):
    http://web.archive.org/web/20251116182216/https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/.
  - Apple *macOS* (captured 15 Nov 2025): http://web.archive.org/web/20251115120447/https://www.apple.com/os/macos/.
  - Microsoft Edge blog, *Copilot Mode* (28 Jul 2025; captured 15 Nov 2025):
    http://web.archive.org/web/20251115132625/https://blogs.windows.com/msedgedev/2025/07/28/introducing-copilot-mode-in-edge-a-new-way-to-browse-the-web/.
  - Take: a thin, transparent menu bar (the app name in semibold, then the menus in regular) with status items and the date at
    the right; a floating dock; windows with large corner radii and floating glass sidebars; and one quiet status item for an
    assistant, not banners.
- **Three changes:**
  1. **L lives in one place: the menu bar.** Give it a status item with its glyph and a dropdown ("1,204 handled this year ·
     Open L"). Remove the top banner and the duplicate "Ask L for help" (his item 29: "either there or there … the status bar
     is the best one").
  2. **Real menu-bar metrics:** about 24 design px high, 13 px text, the app name at 600 and the menus at 400.
  3. **Real window chrome:** 12–16 px corner radius, a 1 px hairline plus a soft shadow, 16–20 px inner margins, and a dock of
     48 px icons.

### E4-02 · L's pane and "Catch me up" (light: the assistant researcher's)

Only the part he asked for here: the catch-up should *show its work*, step by step, with Next (items 30, 32, 33).

- **References:**
  - OpenAI, *Introducing ChatGPT agent* (17 Jul 2025; captured 14 Nov 2025):
    http://web.archive.org/web/20251114225307/https://openai.com/index/introducing-chatgpt-agent/.
  - OpenAI, *Introducing Operator* (23 Jan 2025): http://web.archive.org/web/20251113132250/https://openai.com/index/introducing-operator/.
  - Anthropic, *Claude for Chrome* (Aug 2025; captured 27 Oct 2025):
    http://web.archive.org/web/20251027131230/https://www.anthropic.com/news/claude-for-chrome.
  - OpenAI, *Introducing ChatGPT Atlas* (21 Oct 2025; captured 12 Nov 2025). OpenAI's page has since marked Atlas as
    deprecated: http://web.archive.org/web/20251112233541/https://openai.com/index/introducing-chatgpt-atlas/.
  - Take: an agent narrates each step as a line in the chat ("Opening your mail…", "Reading 3 messages"), shows the page it is
    on, moves a visible cursor, and keeps a "Take control" / "Stop" button within reach.
- **Three changes:**
  1. Each catch-up step becomes one narrated line with a status glyph (a spinner that becomes a check), while the right pane
     opens that window.
  2. Next is the pane's own suggested reply ("Continue ›"), the real assistants' continuation chip, not a timer (item 30).
  3. Show a small "Stop" pill while L acts, which teaches the "loss of autonomy" (item 33) when that pill later stops working.

### E4-03 · The birthday card ("From L")

- **References:**
  - Apple newsroom, *Image Playground and Genmoji* (Dec 2024; captured 8 Nov 2025):
    http://web.archive.org/web/20251108201339/https://www.apple.com/newsroom/2024/12/apple-intelligence-now-features-image-playground-genmoji-and-more/.
  - OpenAI, *4o image generation* (25 Mar 2025; captured 12 Nov 2025):
    http://web.archive.org/web/20251112070132/https://openai.com/index/introducing-4o-image-generation/.
  - Take: an AI-made image as a card in the conversation, with rounded corners, a one-line caption, and a row of small actions
    (save, share, ↻).
- **Three changes:** keep the image to about 70 % of the pane's width with a 12–16 px radius. Put an action row of icons under
  it. Add a small "Made with L" caption, which is the real disclosure habit.

### E4-04 · Kettle (the messenger) and Dad's softened message

- **Invented names:** Kettle ("the lot", Mum, Dad, Junie); "softened by L ✦", "Turn back", "What he wrote".
- **What it is:** where the people live. A person's words are felt: L is silent while a thread is open.
- **References:**
  - WhatsApp (captured 15 Nov 2025): http://web.archive.org/web/20251115230359/https://www.whatsapp.com/.
  - WhatsApp blog, *Private Message Summaries* (Jun 2025; captured 16 Nov 2025):
    http://web.archive.org/web/20251116031649/https://blog.whatsapp.com/catch-up-on-conversations-with-private-message-summaries.
    Take: an AI summary of unread messages as a bulleted card, private to the reader.
  - MacRumors, iOS 18.3 marks AI summaries in *italics* with a beta warning (16 Jan 2025; captured 9 Dec 2025):
    http://web.archive.org/web/20251209025340/https://www.macrumors.com/2025/01/16/ios-18-3-news-notifications-removed/.
  - 9to5Mac, the iOS 26 subtitle "Summarized by Apple Intelligence" (24 Jul 2025; captured 18 Dec 2025):
    http://web.archive.org/web/20251218060923/https://9to5mac.com/2025/07/24/heres-what-apple-intelligence-summarized-news-notifications-look-like-on-ios-26/.
  - Apple Intelligence, including Writing Tools' tone rewrites (captured 16 Nov 2025):
    http://web.archive.org/web/20251116011207/https://www.apple.com/apple-intelligence/.
  - Discord, *Improving mobile with squircles, styles and spacing* (captured 4 Aug 2026):
    http://web.archive.org/web/20260804194105/https://discord.com/blog/improving-mobile-with-squircles-styles-and-spacing.
    A real design team's account of how much spacing changes the read of a chat.
- **Three changes:**
  1. **Real 2025 chat metrics.** Chat-list rows 64–72 px (avatar 40–48, name 15 at 600, preview 14 at 400 in grey, time 12, an
     unread pill). In the thread: a date chip, bubbles at 15/20, 2 px within a run, 12–16 px between senders, and the composer
     at the foot. Frame 120201 shows Junie's one line in a beige void with no date, no composer and no time.
  2. **Dad's softened message carries the real 2025 tell:** italic body, a small summary glyph, and a subtitle line ("Rewritten
     by L · Show original"). That is how phones mark AI-altered text today, and it makes the rewrite legible without L saying so.
  3. **Weights: messages at 400, names at 600.** Today everything is 600 (cause 3).

### E4-05 · Larkpost (the webmail)

- **Invented names:** Larkpost; "Summarise"; "Summary · by Larkpost AI"; Mum's email with the HEDGE™ link; the clinic; Meridian
  LGB Trust's auto-reply with her unsent draft.
- **References:**
  - Google Workspace Updates, *Gemini summary cards in Gmail* (May 2025; captured 25 Nov 2025):
    http://web.archive.org/web/20251125091840/https://workspaceupdates.googleblog.com/2025/05/gemini-summary-cards-gmail-app.html.
    Take: the summary appears by itself as a collapsible card above the email.
  - Gmail (captured 14 Nov 2025): http://web.archive.org/web/20251114091412/https://workspace.google.com/products/gmail/.
  - Outlook (captured 16 Nov 2025):
    http://web.archive.org/web/20251116023818/https://www.microsoft.com/en-us/microsoft-365/outlook/email-and-calendar-software-microsoft-outlook.
  - Superhuman (captured 16 Nov 2025): http://web.archive.org/web/20251116220012/https://superhuman.com/.
  - Proton Mail (captured 15 Nov 2025): http://web.archive.org/web/20251115234346/https://proton.me/mail.
- **Three changes:**
  1. **At about 470 px, use the mobile mailbox in two steps** (list, then message), not a squeezed three-pane layout. List
     rows: avatar 40, sender 15 at 600 when unread, subject 14, snippet 14 grey, time 12. Message: subject 20–22, a sender row
     with avatar and "to me ▾", body 15/22.
  2. **The summary card in its real shape:** a glyph and "Summary", 2–3 bullet lines, and "AI can make mistakes" at 12 px,
     above the email and collapsible.
  3. **Mum's link as a link card in the body** (image, title, domain), with the partner's small print under it. That is how a
     forwarded course link looks in 2025 mail, and it saves showing "the web pages from Mum" (his item 39).

### E4-06 · The clinic portal ("You are number 4,812")

- **Invented names:** Adult Gender Service · Your referral; "A letter about your referral", with two readings that are never
  resolved.
- **What it is:** a waiting list as a number that moves the wrong way. The letter keeps both captions (CLAUDE.md).
- **References:**
  - NHS App (captured 15 Nov 2025): http://web.archive.org/web/20251115160019/https://www.nhs.uk/nhs-app/.
  - NHS service manual. *Inset text* (captured 8 Nov 2025):
    http://web.archive.org/web/20251108003405/https://service-manual.nhs.uk/design-system/components/inset-text. *Warning
    callout*: http://web.archive.org/web/20251108005555/https://service-manual.nhs.uk/design-system/components/warning-callout.
    *Typography*: http://web.archive.org/web/20260210060323/https://service-manual.nhs.uk/design-system/styles/typography.
  - GOV.UK Design System, *Type scale* (captured 12 Nov 2025):
    http://web.archive.org/web/20251112014707/https://design-system.service.gov.uk/styles/type-scale/.
  - Take: the 2025 public-service page, with one column, big plain headings, 16–19 px body, and "inset text" (a left border bar,
    no box) for something to note. These components carry information without taking a side.
- **Three changes:**
  1. **The plain public-service look:** a header band with the invented service name (no real logo, no real service blue), an
     h1 "Your referral", and the number as a large figure with its label.
  2. **The two readings as two inset-text blocks of equal weight, one after the other.** Each opens with its label in bold. Not
     two boxes side by side.
  3. **Sources as a 14 px grey paragraph under a hairline.**

### E4-07 · Lantern (search: her sentence finished, AI Overview, Sponsored, results)

- **Invented names:** Lantern; "Lantern finishes your sentence"; AI Overview; "Sponsored · secondthoughts.help"; Health
  Answers; "⊘ Video unavailable".
- **References:**
  - Google blog, *AI Mode in the UK* (28 Jul 2025; captured 16 Nov 2025):
    http://web.archive.org/web/20251116043721/https://blog.google/around-the-globe/google-europe/united-kingdom/ai-mode-search-uk/.
  - Google blog, *Generative AI in Search* (May 2024, AI Overviews; captured 17 Nov 2025):
    http://web.archive.org/web/20251117175948/https://blog.google/products/search/generative-ai-google-search-may-2024/.
  - Google blog, *How Google autocomplete works* (captured 17 Nov 2025):
    http://web.archive.org/web/20251117230947/https://blog.google/products/search/how-google-autocomplete-works-search/.
  - Perplexity *Comet* (captured 14 Nov 2025): http://web.archive.org/web/20251114144313/https://www.perplexity.ai/comet.
  - Take the 2025 results page, from the top:
    - a tab row (All · AI Mode · Images · News · Videos);
    - the AI Overview block (label with sparkle, 2–4 sentences, source chips, "Show more", the experimental line);
    - "Sponsored" results under a bold "Sponsored" label (favicon circle, site name and URL, link-coloured title, snippet);
    - "People also ask" as an accordion of four questions;
    - the organic results.
  - Take the autocomplete too: the typed part regular, **the predicted ending bold**, with magnifier glyphs.
- **Three changes:**
  1. **Completions with the real bold inversion** (her letters regular, the engine's ending bold). That is the visible
     "finishing her sentence".
  2. **Results at mobile spacing:** 16 px margins, 24 px between results, titles 18 px at 400 in the link colour, snippets 14/22
     in grey.
  3. **Add "People also ask"** (four collapsed questions under the first result). It is the 2025 tell. Its four questions are
     writing, so they are Claude's, under the usual rules.

### E4-08 · The browser itself (the page pane's furniture)

- **References:** Edge *Copilot Mode* and *ChatGPT Atlas* (both above). Dia (captured 12 Nov 2025):
  http://web.archive.org/web/20251112070153/https://www.diabrowser.com/. Take: a tab strip (16 px favicon, 12–13 px title, ✕),
  a 36–40 px toolbar (‹ › ↻), an address pill with a site-info glyph (domain dark, path grey), and the assistant's button at the
  right of the address pill.
- **Three changes:**
  1. Every page on the right gets a tab and an address bar. That pane is a browser window, and he said it "doesn't read like a
     browser".
  2. Show the address as "kestreldaily.example/world/us-health", with the domain dark and the path grey.
  3. Move Back into the toolbar as the browser's ‹, instead of a "‹ Back" text label inside the page.

### E4-09 · The news articles (The Weathervane; Kestrel Daily; "Shared by Mum")

- **Invented names:** *The Weathervane* (broadsheet, "Health") and *Kestrel Daily* (tabloid, "NEWS SHOWBIZ SPORT MONEY");
  "Shared by Mum"; "AI summary · may contain mistakes"; Most read; the sticky Second Thoughts ad.
- **What it is:** Mum's links, real dated facts under invented mastheads, each with its two readings. This is the screen he
  named first.
- **References:**
  - Broadsheet:
    - BBC News (captured 16 Nov 2025): http://web.archive.org/web/20251116000159/https://www.bbc.co.uk/news.
    - BBC GEL *Typography*, its public type rules with touch-first sizes per breakpoint (captured 12 Aug 2022):
      http://web.archive.org/web/20220812183722/https://www.bbc.co.uk/gel/guidelines/typography.
    - The Times (captured 15 Nov 2025): http://web.archive.org/web/20251115235942/https://www.thetimes.com/.
    - The Guardian's font repo, which documents the paper's type roles (captured 21 Sep 2026):
      http://web.archive.org/web/20260921095641/https://github.com/guardian/fonts.
    - FT Origami, the paper's public design system (captured 14 Oct 2025):
      http://web.archive.org/web/20251014051715/https://origami.ft.com/.
  - Tabloid: Daily Mail (captured 16 Nov 2025): http://web.archive.org/web/20251116000335/https://www.dailymail.co.uk/home/index.html,
    and The Sun (captured 16 Nov 2025): http://web.archive.org/web/20251116000207/https://www.thesun.co.uk/.
  - AI summaries on news: Bloomberg's three-bullet summaries at the top of stories (dated 15 Jan 2025; captured 19 Nov 2025):
    http://web.archive.org/web/20251119223614/https://www.bloomberg.com/company/press/bloomberg-launches-gen-ai-summarization-for-news-content/.
  - Cookie banners (data has them; 26-6 keeps them off the text): IAB Europe TCF (captured 15 Nov 2025):
    http://web.archive.org/web/20251115234728/https://iabeurope.eu/transparency-consent-framework/.
  - Take, broadsheet mobile article:
    - a 48–56 px masthead bar, then a section nav that scrolls sideways;
    - a 13 px caps kicker in the section colour;
    - a serif headline at 26–32 px on 1.15, then a standfirst at 17–18 on 1.4;
    - a byline row (author · date · read time) at 13 px grey between hairlines;
    - a 16:9 hero picture with a 12 px caption;
    - body at 17–18 on 1.5–1.6 with a blank line between paragraphs, subheads at 20 bold, and "Most read" with big numerals at
      the end.
  - Take, tabloid: a heavy sans headline, a block of bold bullet points at the top, red section tabs, and video and ads between
    paragraphs.
- **Three changes** (numbers for the ~470 px pane):
  1. **Type.** Headline 26/30 at 700 in the vendored serif. Standfirst 16/23 at 400. Body 15–16 on 24 at **400** (not 600).
     14 px between paragraphs, 16–20 px margins, about 65 characters a line. Meta at 12/16 grey. That is the "spacing" he did
     not see.
  2. **Article furniture.**
     - a masthead bar, then the section nav and the kicker;
     - "Shared by Mum" as a share chip above the headline (with her quote);
     - a byline and date row;
     - one invented hero picture with no faces;
     - the AI summary as a real "Key points" box at the top (2–3 bullets, "may contain mistakes");
     - "Most read" at the foot.
     Kestrel Daily gets the same skeleton in tabloid dress: a sans headline, bold bullets and a red kicker.
  3. **The two readings inside the body,** as two subheaded passages of equal length in the flow (a subhead at 18–20 bold, then
     its paragraph). No bordered boxes side by side. Put the source under a hairline at 13 px grey. Both captions stay
     unresolved, and the page reads as journalism.

### E4-10 · Second Thoughts: the ad, and "it adds itself"

- **Invented names:** Second Thoughts ("for when you're not sure"); "✚ Add to L"; "Not now"; "We've added Second Thoughts to L
  for you. It's free from 18."; the grey ✦ with a padlock.
- **References:**
  - Chrome for Developers, *Permission warnings*, the install dialog ("Add …? It can: …") (captured 12 Nov 2025):
    http://web.archive.org/web/20251112232116/https://developer.chrome.com/docs/extensions/develop/concepts/permission-warnings.
  - OpenAI, *Introducing apps in ChatGPT* (Oct 2025; captured 15 Nov 2025):
    http://web.archive.org/web/20251115191150/https://openai.com/index/introducing-apps-in-chatgpt/.
  - Take: in 2025 a third party is added to an assistant through an app card (icon, name, one line, "Connect"), then a consent
    sheet listing what it can do, then the app's chip in the composer and its name in the header.
- **Three changes:**
  1. **The ad as a real "Sponsored" card:** a small label, favicon, title, one line and one button. Keep it calm. "Free from 18"
     "doesn't read [as] what you intend" (his item 35), and the real grammar for an age line is a small grey "18+" or "For
     adults" under the button.
  2. **The three capability lines as a real consent sheet** ("Second Thoughts can: read your messages · act in your apps ·
     remember things about you"), shown already accepted: "Added for you".
  3. **The lock as a badge on the connected app's chip,** the real place for permission state.

### E4-11 · Second Thoughts: the risk review, the takeover, Memory (gentle, not garish)

- **Invented names:** "YOUR WELLBEING SCORE 34", "3 doors closed this week", "Junie muted · calmer already!", "MUTED FOR YOU",
  "Memory updated", "Take back control", and the yellow-and-black hazard frame (frames 120758, 121212).
- **His notes:** the colours are "too much"; black and yellow are "too aggressive"; it is a system that "preys on the
  weaponization of care … uses a language of love"; "it needs to be gentle visually"; "why is this so different from the
  rest?"; "Take back control doesn't need to be there". He liked it grabbing things from the computer, and "Memory updated
  works better this way".
- **References:**
  - Oura, *Readiness score* help (the "Pay attention" band and the contributors; captured 29 May 2026):
    http://web.archive.org/web/20260529074350/https://support.ouraring.com/hc/en-us/articles/360057791533.
  - Headspace's AI companion (captured 12 Nov 2025):
    http://web.archive.org/web/20251112020916/https://www.headspace.com/ai-mental-health-companion.
  - Pi (captured 15 Nov 2025): http://web.archive.org/web/20251115053742/https://pi.ai/talk.
  - Ash (captured 12 Nov 2025): http://web.archive.org/web/20251112202424/https://www.talktoash.com/.
  - Wysa (captured 15 Nov 2025): http://web.archive.org/web/20251115070954/https://www.wysa.com/.
  - Calm (captured 17 Nov 2025): http://web.archive.org/web/20251117071524/https://www.calm.com/.
  - OpenAI, *Memory and new controls* (Feb 2024; captured 13 Nov 2025):
    http://web.archive.org/web/20251113084244/https://openai.com/index/memory-and-new-controls-for-chatgpt/.
  - Apple Intelligence (captured 16 Nov 2025), above: the soft glow at the screen's edge is Apple's sign that the assistant is
    acting.
  - Take: 2025 wellbeing and companion design uses a warm off-white or soft-gradient ground, rounded friendly display type,
    pastel accents (sage, lilac, peach), wide whitespace and one soft illustration. A score is a calm ring with a calm word
    ("Pay attention"), and contributors are thin bars. "Memory updated" is a small grey line above the reply. The sign that an
    AI is acting is a soft glow, not hazard tape.
- **Three changes:**
  1. **Retire the black, yellow and hazard stripes.** Use a cream ground, one muted accent and rounded type (new colours go into
     `theme/era4.ts`). The cruelty lives in the words: "Junie muted · calmer already!" is far worse in a soft pastel pill.
  2. **The risk review as a readiness card:** a ring "34", one kind sentence ("Let's look after you this week"), and a
     contributors list with thin bars ("3 doors closed", "Late nights", "Junie"). It is then the same layout as every wellbeing
     app, which answers "why is this so different?". The doors that closed on her are counted as her risk, in the most familiar
     format there is.
  3. **The takeover signal:** a soft edge glow around the whole screen, plus one small pill at the top ("Second Thoughts is using
     your computer"), which is the agents' own grammar. Drop "Take back control" (his note). Muted threads get the system's own
     muted glyph, not a "MUTED FOR YOU" sticker.

### E4-12 · THE GREAT BECOMING (the film made for her)

- **Invented names:** "Making your video…"; THE GREAT BECOMING · made for you; "Made with AI".
- **References:**
  - Apple newsroom, *Apple Intelligence is available today* (memory movies made from a description; 28 Oct 2024; captured
    12 Nov 2025):
    http://web.archive.org/web/20251112154030/https://www.apple.com/newsroom/2024/10/apple-intelligence-is-available-today-on-iphone-ipad-and-mac/.
  - YouTube blog, disclosing altered or synthetic content (Mar 2024; captured 16 Nov 2025):
    http://web.archive.org/web/20251116060139/https://blog.youtube/news-and-events/disclosing-ai-generated-content/.
  - Meta, labelling AI content ("AI info"; captured 17 Nov 2025):
    http://web.archive.org/web/20251117013251/https://about.fb.com/news/2024/04/metas-approach-to-labeling-ai-generated-content-and-manipulated-media/.
  - Content Credentials, the "cr" pin (captured 16 Nov 2025): http://web.archive.org/web/20251116190237/https://contentcredentials.org/.
- **Three changes:**
  1. **A real player bar with pause and scrubbing** (his item 36: "always play and pause").
  2. **The disclosure as 2025 does it:** a small "AI-generated" pill under the title, and the "cr"-style pin in a corner.
  3. **The making-of as a memory-movie build:** her week's pictures gathering into a grid, with one status line at a time
     ("Choosing photos…", "Adding music…").

### E4-13 · Shepherd Live™ (the session: Join in VR, or here)

- **Invented names:** Shepherd Live™ (a host with a halo ring); "Your session with Shepherd is ready"; "Let me show you
  something"; "Sent as Maya".
- **His notes:** "much slower … a lot of overlapping"; "it doesn't ask you questions about exploratory therapy … we need to
  include a full therapy session and the photographs are part of it" (item 36).
- **References:**
  - Tavus, conversational video AI (captured 15 Nov 2025): http://web.archive.org/web/20251115022243/https://www.tavus.io/.
  - HeyGen *Interactive Avatar* (captured 18 Nov 2025):
    http://web.archive.org/web/20251118064904/https://www.heygen.com/interactive-avatar.
  - Google Meet Help, *"Take notes for me"* (opened 28 Nov 2026): https://support.google.com/meet/answer/14754931.
  - Zoom (captured 16 Nov 2025): http://web.archive.org/web/20251116025442/https://www.zoom.com/.
  - Google blog, conversational editing in Google Photos ("Help me edit"; Sep 2025; captured 12 Nov 2025):
    http://web.archive.org/web/20251112053619/https://blog.google/products/photos/android-conversational-editing-google-photos/.
- **Three changes:**
  1. **Frame it as a video session:** the host in a 16:9 tile with a name label and an "AI host" tag (the real disclosure), her
     self-view small at the bottom right, a control bar, and a "Notes are being taken" pill at the top (Meet's note-taker
     grammar).
  2. **The photo as a conversational edit:** her picture, the host's instruction appearing as a prompt chip, a shimmer as it
     changes, and an "Edited with AI" label. As designed, it never finishes. The intake questions he wants fit a telehealth
     intake form shown inside the call, one question per screen.
  3. **"Sent as Maya" as stacked toasts** at the top right (avatar, "Sent to the lot as you", 13 px). They are small, they leave
     one at a time, and they never cover the session.

### E4-14 · Junie and Rae break in ("Securing your account…", her Yes)

- **His notes:** their arrival is "still a bit strange … how does Discord handle this or Zoom"; and "**Junie shouldn't control my
  screen to go to the TransJesus** because that would be repeating the manipulation" (item 37).
- **References:**
  - Discord, the March 2025 desktop update (captured 8 Dec 2025):
    http://web.archive.org/web/20251208052812/https://discord.com/blog/discord-update-march-25-2025-changelog.
  - Discord blog (captured 15 Nov 2025): http://web.archive.org/web/20251115205959/https://discord.com/blog.
  - Zoom and Google Meet (above).
  - Take: in 2025, people arrive by **asking**, never by taking over. An incoming call card ("Junie and Rae are calling",
    Accept / Decline), a join sound, tiles appearing one by one, "joined" lines in the call's chat, and green speaking rings. A
    participant can only ask ("wants to join", "is sharing their screen · View?"). Security moments are a separate system sheet
    ("New sign-in · Was this you?").
- **Three changes:**
  1. **The friends ring her** with a call card showing their avatars, and she answers. They never move her cursor (his ruling).
  2. **Their words appear in the call's chat,** with their names in their colours and lower-case as they write them (felt:
     nothing else speaks).
  3. **"Securing your account…" becomes the real security sheet** ("New sign-in on Maya's account · Was this you?"), and the
     Yes is her press.

### E4-15 · transjesus.str (the stream, its link preview, the fund bar)

- **Invented names:** transjesus.str; "birthday stream · for trans youth"; the poster ("COME AS YOU ARE"); the fund bar.
- **What it is:** respite. Never a trap; the system targets around it.
- **References:**
  - Twitch (captured 15 Nov 2025): http://web.archive.org/web/20251115225927/https://www.twitch.tv/. Twitch directory
    (captured 16 Nov 2025): http://web.archive.org/web/20251116000105/https://www.twitch.tv/directory.
  - YouTube Live (captured 14 Nov 2025): http://web.archive.org/web/20251114082605/https://www.youtube.com/live.
  - Kick (captured 15 Nov 2025): http://web.archive.org/web/20251115130634/https://kick.com/.
  - Tiltify, fundraising overlays (captured 15 Nov 2025): http://web.archive.org/web/20251115233518/https://tiltify.com/.
  - Take the channel page: a 16:9 player, a chat column about 340 px wide (14 px lines, usernames in bold per-person colours,
    badges), and under the player an avatar with a red LIVE ring, a title, tags and a viewer count. The goal is a slim bar with
    its cause line. The link preview in a chat app: site name, bold title, one line, and a thumbnail with a LIVE pill.
- **Three changes:**
  1. **The stream page layout:** player, chat column, and the bar under the player (title, LIVE, viewers).
  2. **The fund bar as a real goal widget with the cause line.** His 28 Nov ruling (item 38) takes "for Maya's name change" out
     of `s4_acts.json` `fund`. The poster's own words, "mutual aid · for trans youth" (`s4_v3.json` `fundraiser.fund`), are the
     real-format line. No total (S350).
  3. **Chat lines at 14/20** with per-person colours and no time stamps (the default).

### E4-16 · The shutdown and "coming soon"

- **References:** Twitch *Community Guidelines* (captured 21 Mar 2025):
  http://web.archive.org/web/20250321102726/https://www.twitch.tv/p/en/legal/community-guidelines/. Take: the real end of a
  stream. The player goes grey with a centred glyph and one sentence saying the channel is unavailable, and the chat column says
  chat is unavailable.
- **Three changes:**
  1. Use the player's own "unavailable" state, either instead of the band over the picture or as its last frame.
  2. Grey out the chat column with one line.
  3. Keep a single system sound (as designed).

### E4-17 · HEDGE™ (the parents' course: Mum's link, played on LambyVision)

- **His notes:** "closes by itself so it doesn't give me time"; "maybe we don't need to see the web pages from Mum".
- **References:**
  - Kajabi (captured 15 Nov 2025): http://web.archive.org/web/20251115175158/https://kajabi.com/.
  - Teachable (captured 16 Nov 2025): http://web.archive.org/web/20251116003649/https://www.teachable.com/.
  - MasterClass (captured 17 Nov 2025): http://web.archive.org/web/20251117211734/https://www.masterclass.com/.
  - Take: the course player, with a curriculum list and checkmarks ("Lesson 2 of 6 · 12 min"), video in the centre, "Mark
    complete" and a progress percentage. Also the sales page (hero video, Enrol, testimonials, a countdown) and MasterClass's
    dark, cinematic "class" look for a TV.
- **Three changes:**
  1. **On the set, the course's TV mode:** a lower-third with the lesson title, "Lesson 2 of 6", a progress line, and a "Next
     lesson" card at the end. It **waits at the end card** and does not close by itself.
  2. **In Mum's email, only the link card** (title, one line, "in partnership with …" in small print). No full web page.
  3. **Any urgency** ("spaces left", a countdown) goes on that link card, where the period's sales grammar puts it.

### E4-18 · Match Made Simple (the console game) and its arrival

- **His notes:** "no sound, no music", and "this has [a] fictional conversion app which needs to be removed from the game". That
  is the on-screen note "FICTION: A CONVERSION-PRACTICE APP." (`s4_matchmade.json` `note`).
- **References:**
  - Nintendo store (captured 16 Nov 2025): http://web.archive.org/web/20251116011608/https://www.nintendo.com/us/store/.
  - Steam store (captured 16 Nov 2025): http://web.archive.org/web/20251116000107/https://store.steampowered.com/.
  - Royal Match (captured 20 Jun 2025): http://web.archive.org/web/20250620005734/https://www.royalmatch.com/.
  - Take: the 2025 match-3 HUD (a level banner, moves left as a large counter, goal tokens with counts across the top, a booster
    row at the bottom, a level-complete card) and how a game arrives on a console (a notification "New game added · Open").
- **Three changes:**
  1. Lay the HUD out like a real match-3 (the 99 % bar stays as the goal). The game itself is approved, so only its layout
     changes.
  2. Take the "FICTION: …" line off the game screen (his note). The frame can say it elsewhere.
  3. Show the arrival as the console's own notification card ("Second Thoughts added a game · Open").

### E4-19 · Notices on the 2026 screen

"L will open this for you", "Second Thoughts is using your computer", "Memory updated", the sign-ins, "Sent as Maya".

- **References:** Apple's *Liquid Glass* newsroom post and the iOS 26 summary subtitle (both above).
- **Three changes:**
  1. **One grammar for every notice:** a banner at the top right, about 340 design px wide, with the app's glyph, the app name and
     a 13 px title at 600, a 13 px body at 400, and the time.
  2. **One notice at a time,** stacked rather than overlapping, and never over the text being read (one voice at a time).
  3. **Each notice carries its own app's glyph,** so it is clear who is speaking (his item 35: "a confusion of things that I can
     touch or not"). Notices that cannot be pressed carry no button shapes.

### E4-20 · The 2026 era site (frame)

`public/sites/2026/` (a dark, app-like page: the assistant's own app). References: chatgpt.com (captured 15 Nov 2025):
http://web.archive.org/web/20251115232826/https://chatgpt.com/, and claude.ai (captured 16 Nov 2025):
http://web.archive.org/web/20251116010608/https://claude.ai/, for the shell only. Three changes: a reading column at most 720 px
wide, body at 400 on 1.6, and the tabs as a left rail on wide screens and a top bar on phones.

---

## Turning this into moodboards

The links are the boards' sources. To make the boards themselves (his "mood boards of those real examples"), take one
screenshot per reference per screen. Crop each to the component that is "taken" above, and caption it with the URL and the
capture date. Keep them with the article material (`research/moodboards-2026-11-28/<era>/<screen>/`, untracked, under
ARTICLE_MATERIALS' standing order). They are internal reference only: no real site's picture, mark or colour goes on screen.

**Order of work, by what he flagged:**
1. The global causes (§0): pane widths, the 400/600/700 weights, line steps that rise with the headset floor, a vendored news
   serif.
2. 2026's news and the browser furniture (E4-08, E4-09).
3. Second Thoughts made gentle (E4-11).
4. Kettle and the notices (E4-04, E4-19).
5. Junie and Rae's arrival (E4-14).
6. 2016's phone width and chat grammar (E3-16, E3-17).
7. GracePlatform's tour as a real product tour (E3-01, E3-02).

## Summary

1. Inventory: 24 screens in 2016 (GracePlatform's welcome, board and three lessons, the record, Trending, the send, Kindredraft,
   and the Handset Window's lock, home, inbox, group chat, Malta reader, photos, notes, Walk With and Live) and 20 in 2026 (OS,
   L, card, Kettle, Larkpost, clinic, Lantern, browser, news, Second Thoughts ×2, the film, Shepherd, Junie and Rae, the stream
   and its shutdown, HEDGE, the console game, notices), each with its invented name and role.
2. Common cause: each pane is phone- or tablet-wide but laid out as neither. 2026 sets every sans line at Inter 600. The
   article's headline is 17 px over a 12 px body on 1.25 leading. In the headset the size floor raises the type but not the line
   steps. And the news serif is not shipped.
3. Rule that fixes most of it: take each real reference at the breakpoint matching the pane (the 2026 page pane is about a large
   phone, so real mobile article sizes fit as they are). Use 400 for reading text and give lines 1.45–1.6 leading.
4. Every screen has 2–5 checked links (Wayback snapshots from 2015–17 and 2025–26, vendor pages and design systems) and three
   concrete changes in real component grammar: steppers, product tours, suggestion cards, chat bubbles, in-app readers,
   summary cards, consent sheets, readiness cards, call cards, stream pages.
5. Rulings respected: invented marks only on screen; both clinical captions kept unresolved; Second Thoughts made gentle, not
   garish; Junie never takes control; the "name change" fund line and the game's "FICTION" note removed (his 28 Nov notes).
