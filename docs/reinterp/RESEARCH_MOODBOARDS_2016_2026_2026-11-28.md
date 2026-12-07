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
- **Its period pair (job 44 Part F item 9, 7 Dec; for the mood board only, nothing on screen):** his own reference,
  https://en.wikipedia.org/wiki/Cortana_(virtual_assistant) (his link, 24 Aug), and the desktop assistant of 2016 at its
  maker's own page: Windows Experience Blog, "Delivering Personalized Search Experiences in Windows 10 through Cortana"
  (28 Apr 2016; read 7 Dec): https://blogs.windows.com/windowsexperience/2016/04/28/delivering-personalized-search-experiences-in-windows-10-through-cortana/
  ("The Cortana search box, in the bottom left of the Windows 10 taskbar, allows you to easily search across apps, documents,
  settings and the Web"). Windows 10 came out on 29 July 2015 (the same blog, "Hello World: Windows 10 Available on July 29",
  1 Jun 2015). Take: the assistant as a place on the taskbar, beside Start, that speaks from there. Lambient already sits there
  (its taskbar button, its balloon). Not taken: the name, the mark, the colour, the wake word (S429). Links only: no picture is
  copied, and web.archive.org is not fetched from this Mac.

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

---

## Lineage: where each screen came from (for before/after compositions)

*Added 28 Nov 2026 (research only; no code, data or other doc changed; nothing committed). His ask: the mood boards must be
"quite deep and thorough so later we can make actual composition of images of the before and after, and to showcase how
those internet culture elements got integrated here". One block per entry, in this file's order, then the two rooms, then
L. Lambient's block is E3-06.*

**How it was traced.** BUILD_LOG.md (grepped by each invented name), `git log -S` on `data/` `src/` `docs/` (the first commit
of each name), the docs of the original build (`docs/PRODUCTION_SCRIPT_v0.2–v0.3`, `SCRIPT_UPDATE_v0.4–v0.8`,
`CREATIVE_ANALYSIS_v1`, the `CHATGPT_DEEPRESEARCH_*` files), the reinterpretation's docs, his typed messages, and the
picture folders. A read-only helper read the pre-reinterpretation docs and the Codex, Arena and restored Claude
conversations (grep only). Every path below was checked with `ls` or `find` on 28 Nov. Dates are 2026 unless a year is given.

**Short names used below** (all local, none in git unless it says `docs/`):
- `ORIG` = `/Users/sergiogalvaoroxo/update-available/docs/`, the first checkout. Its June ERA3_/ERA4_ docs were **never
  committed**: `main` has 16 commits, all of them Era 1 (12–13 Jun). 2016 was built there in June and never kept in git.
- `UIB` = `~/update-available-uib/research/`, the UiB worktree's own research folder. It holds the photos of 18–28 Nov.
- `ARCH` = `~/Documents/YUHF-research-archive/` (archived worktrees).
- `REVIEW` = `docs/reinterp/review-2026-09-22/img/`, the first photo set of the whole piece (S171–S173, 22 Sep).
- `PLATES` = `docs/reinterp/plates/` (7 and 9 Sep).
- `T44` = `research/article-images-2026-11-10/visual-culture-2016-2026/vc-before/` and `vc-after/`: the 9 Nov restyle (S349,
  UiB job 8, item T44), the same views before and after.
- `S362-2016` = `research/article-images-2026-11-11/fixes-1997-2016-S362/2016/`: the phone, before and after, 11 Nov.
- `MIRROR` = `ARCH/worktrees-2026-11-15/codex-e3-mirror/out/codex-e3-mirror/`: 2016 on 7 Nov (Codex brief 8).
- `S421-today` = `UIB/article-images-2026-11-23/job35/S421/today/`: 2016 as it stood on 23 Nov, before job 35 (T01–T36).
- `S433-after` = `UIB/article-images-2026-11-27/job40/S433/after/`: 2016's welcome, 27 Nov.
- `V3` = `ARCH/worktrees-2026-11-20/agent-abb257c5d4cef3192/out/tour-e4-v3/`: 2026 v3, 7 Nov.
- `S363` = `research/article-images-2026-11-11/2026-screens-S363/`; `S364` = `…/2026-ai-takeover-S364/tour/` (11 Nov).
- `S417-after`, `S418-after` = `UIB/article-images-2026-11-22/job34/S417/after/` and `…/S418/after/` (22 Nov). Their B01–B13
  are the beats of `STORYBOARD_2026_BEATS_v3` (B01 the card · B02 Dad · B03 the three doors and Mum's course · B04 the search
  · B05 it adds itself · B06 the review and takeover · B07 the film · B08 her answer · B09 the session · B10 the friends ·
  B11 the stream · B12 the shutdown · B13 "coming soon"). I opened B03d, B03m, B05, B06, B07 and B09d to confirm.
- `RUN28` = `out/trial-2026-11-28/frames/` (the headset frames this file's §0 cites).  Since 29 Nov only the frames this file and the run's reports name are kept, as `.jpg` (S357ig).
- His words come from `research/co-creation-evidence-2026-11-20/logs_A_jun-aug.txt`, `logs_B_sep-oct.txt` and
  `logs_C_nov.txt` (his typed messages, extracted 20 Nov), and, after 20 Nov, from the docs that record them. The big
  archive `~/Documents/YUHF-conversations-archive/2026-11-10/` is three `.tar.gz` files: **listed, not opened**.

### The spine, in one table

| date | what happened to 2016 or 2026 | where it is recorded |
|---|---|---|
| 13 Jan | A Copilot chat names the first two ideas: a **search simulator** that pushes you toward conversion therapy, and a **TransJesus counter-livestream**. These are the oldest seeds of Lantern (E4-07) and transjesus.str (E4-15). | `RESEARCH_NOTE_EARLY_VERSIONS_2026-11-18.md` §0a |
| 26 Jan | `Trans-Jesus.md` (file date) | `~/Pc_Simulation/Sources/Random Ideas/` (helper's reading) |
| 29 Mar | The Design Document (claude.ai): "emails from parents, pastors, a friend"; "the straight-photo filter"; autocomplete | `RESEARCH_NOTE_EARLY_VERSIONS` table under §0-pre |
| 7 Jun | The first picture of the idea (ChatGPT): a desktop with "AI Jesus.exe" and "Google Simulator – Surveillance Edition" | `research/article-images-2026-11-26/early-concepts/2026-06-07_chatgpt-concept_the-first-desktop.png` (real marks in it: his call) |
| 9–10 Jun | Stage 3 "Chastity / Flourishing" (a wellness app) and Stage 4 (autocomplete, a 3 am AI counsellor, the Restoration Filter, a clinic corridor). First explicit "2016". Helpers Sol (2016) and Ami™ (2026). | `docs/PRODUCTION_SCRIPT_v0.2.md:240, 285–306`; `v0.3:76–86`; `SCRIPT_UPDATE_v0.4.md:193–199` (Sift™) |
| 18–28 Jun | 2016 locked and built (uncommitted): Windows 7 Aero, Vera Vale, SisterSignal, GraceQueue, Witness Studio, **Lambient**, Malta. 2026 planned: the OS "Settle", the companion "Echo", Maya ~33. | `ORIG/ERA3_SPEC_LOCKED_2026-06-18.md`; `ORIG/ERA4_LOGIC_v2.md:24–34, 110–134` |
| 25 Jun | **The first pictures of 2016**: SisterSignal's Windows 7 sign-in, the room, the "True Daughters · Steward view" record | `research/article-images-2026-11-26/from-downloads-jun-jul/2026-06-25_*` (4 webp + 1 png) |
| 2 Jul | The reinterpretation's worktree | commit 8a04d7aa |
| 4–7 Jul | Round 20: Lambert → Lamby → **Lambient** → **"L"**. Three rooms that age (R24): Room 2 = Vera, Room 3 = Maya. **GracePlatform** first (as 2016's update). | `docs/REINTERP_NARRATIVE_MASTER_SCRIPT_2026-07-04.md:52–64`; commit 7dd5b128 (S17) |
| 16 Jul | The three-screen room (laptop, tablet, phone); GraceQueue rebuilt | Session 37 (532e023e), Session 38 (386ec92e) |
| 30 Jul–1 Aug | The correction list; Malta and the light; FloppySheep | BUILD_LOG l.284–286; S64, S65; cf34e199 |
| 5–13 Aug | 2026 as a room and a headset: L's voice, the memories, the offers, the ball | S74, S77, S78, S79 |
| 24 Aug | The phone rebuilt; Maiden-to-be; the family line; Lambient's initiation (Cortana) | BUILD_LOG l.341–356 (no S-number); de91530c, e55a6c77 |
| 1 Sep | Room 3's laptop gets chrome: "GraceOS" | S101 (fd7058b6) |
| 7–13 Sep | 2026 becomes a browser: Lantern, Second Thoughts, Chrome tabs, the Commons, Junie's link, SESSION TERMINATED | d50f88a2; S135–S139 |
| 22 Sep | The whole piece photographed for the first time | S171–S173 (`REVIEW`) |
| 1–3 Nov | The era websites; Vera's own story (Kindredraft); 2026 v2 (Meridian; the TransJesus ending) | S280, S283, 2c146e75, S277, S293 |
| 7–9 Nov | The Handset Window; 2026 v3 (Kettle, The Weathervane, Kestrel Daily, the clinic's number, THE GREAT BECOMING); one screen; the T44 restyle | fcc2bf5c, S320–S321, S328, S332, S349 |
| 10–15 Nov | Shepherd Live™; Larkpost; the AI takeover; HEDGE™; LambyVision | S354–S356, S360, S363–S364, S387–S394 |
| 21–22 Nov | 2026 rebuilt as three acts on one screen (job 33), then a desktop with three brands (job 34) | S412–S415, S417–S418 |
| 23–27 Nov | 2016 rebuilt as a training (job 35), then a welcome (job 40) | S421–S426, S433–S435 |
| 28 Nov | His headset run; job 42 written (2026 rethought); jobs 43 and 44 written | `HEADSET_RUN_2026-11-28.md`; `UIB_JOB_42/43/44` |

---

### Lineage · §0 · Why the screens do not read as real

- **First seen:** the type problem was first named on 24 Aug (BUILD_LOG l.348): `chrome.ts`'s `setFont` was hardcoded to
  monospace, so "every surface in the piece is one terminal face". The phone then got its own sans (`theme/phone.ts`).
- **Its reference then:** 2016 was **Windows 7 Aero** (`ORIG/ERA3_SPEC_LOCKED` §1, 18 Jun); 2026 was **Chrome** (his note of
  7 Sep, E4-08). Neither pointed at a real layout grid.
- **How it changed:**
  - 24 Aug (no S-number): `phone.ts` and a system sans for the phone only.
  - S321, 7 Nov: 2026's "bolder face" (the v3 presentation rules). This is where **Inter at 600 for everything** came from.
  - S327, 8 Nov: one face per era, after his note on mixed fonts.
  - S349, 9 Nov (T44): 2016 from Aero glass to flat Material, its phone to iOS 7; 2026 to the "soft rounded AI-assistant idiom".
  - S373, 12 Nov: Inter, Roboto and Fixedsys finally ship in `public/assets/fonts/`. No news serif.
  - S328 (8 Nov) one screen; S412 (21 Nov) the AI pane at 214 px; S417 (22 Nov) the panes as rounded windows; S426e (24 Nov)
    the Handset Window kept in its narrow column ("never wide").
  - The headset size floor (`textPx`, about 0.8° of view) is in use by S418b (22 Nov). The session that added it: not found.
- **His words:** "Different fonts. This is not well done." (8 Nov, logs_C) · "no spacing of the text … doesn't read as a real
  layout" (28 Nov, `HEADSET_RUN_2026-11-28.md` item 31).
- **Earlier pictures on disk:** the T44 pairs (`vc-before/` and `vc-after/`: `e3-close-board.png`, `e3-close-handset-group.png`,
  `e4-close-browser-kettle.png`, `e4-close-bot.png`); `RUN28/120201.jpg`, `120758.png`, `121212.png`.
- **Dropped along the way:** monospace everywhere (until 24 Aug); Windows 7 Aero glass on the workstation (until 9 Nov).
- **The pair to compose:** the Material 2016 *Typography* spec (link in E3-13) and the BBC GEL type page (E4-09) beside the
  T44 pair `e3-close-board.png` before/after. It shows one screen in two idioms, and neither is laid out at its real width.
- **Job 42:** Part A item 6 takes §0 on for 2026 (breakpoints, weights, a vendored news serif, measuring the line steps). Job 44
  Part B takes it on for 2016.

---

### Lineage · E3-01 · GracePlatform: sign-in and the welcome tour

- **First seen:** 25 Jun, the original build (uncommitted, in `ORIG`). The screen read "SisterSignal · Windows 7 · Story
  Stewardship", then "Vera Vale · Story Steward" and "© 2016 SisterSignal · a Flourishing community". In the reinterpretation,
  Sign in appears on the laptop in Session 37 (16 Jul, 532e023e).
- **Its reference then:** the **Windows 7 / Aero login** ("Windows 7 / Aero, ~2014–2017", `ORIG/ERA3_SPEC_LOCKED` §1). From
  24 Aug, the screen after sign-in was a permission card "in the shape every assistant of the mid-2010s used", after his
  Cortana ask (see E3-06).
- **How it changed:**
  - 24 Aug (no S-number, BUILD_LOG l.343): "THE INITIATION". Signing in lands on Lambient's permission card, not on the work.
  - S158, 20 Sep: sign in → Lambient's question → the board. The phone and the workstation read one clock (9:41).
  - S349, 9 Nov: Aero to flat.
  - 3 Nov (2c146e75): "Story Steward" became "story caretender".
  - S421/S424, 23 Nov: 2016 becomes a training; the board is TRAINING and the role "story caretender · in training".
  - S433, 27 Nov (job 40): Sign in opens GracePlatform's welcome (step 1 of 4), then "Show me around" with six things, one at
    a time. The kicker becomes "TRAINING · STEP n OF 4".
  - Job 41 (28 Nov, Part B items 9 and 11): the Sign in hint, and the words for "four steps" against the five numbered things.
- **His words:** "Like this needs that logic of someone being introduced to the system" (27 Nov, BUILD_LOG S433).
- **Earlier pictures on disk:**
  - 25 Jun: `research/article-images-2026-11-26/from-downloads-jun-jul/2026-06-25_image-1782384252579.png` and
    `…1782384233821.webp`.
  - 22 Sep: `REVIEW/e3-02-look-signin.png`.
  - 31 Oct (a real headset cast): `out/cast-2026-10-31b/marked/233200_2016-sign-in-vera.jpg`.
  - 7 Nov: `MIRROR/01-signin.png`.
  - 23 Nov: `S421-today/T01_consent_desktop.png`.
  - 27 Nov: `S433-after/01_signin_desktop.png`, `02_welcome-hello_desktop.png`, `03_welcome-board_desktop.png`.
- **Dropped along the way:** SisterSignal as the platform's name (it lives on as the network's, in 9 data/src files: "Taken
  down from SisterSignal"); "Story Steward"; the Windows 7 login; the wake-word opt-in on the consent card (24 Aug; gone by
  S429, 27 Nov: "no wake word").
- **The pair to compose:** Appcues and Intro.js, 2016 (links in E3-01) beside `S433-after/03_welcome-board_desktop.png`. Also
  the project's own pair: the 25 Jun SisterSignal sign-in beside `S433-after/01_signin_desktop.png`, the same door five months
  apart.

### Lineage · E3-02 · GracePlatform: the board ("Today"), This week, the account badge

- **First seen:** the June **GraceQueue** moderation inbox (`ORIG/ERA3_SPEC_LOCKED` §3, 18 Jun). In the reinterpretation:
  Session 38 (16 Jul, 386ec92e), "the GraceQueue pattern strip + card set", one card at a time. The board of tiles came on
  24 Aug (BUILD_LOG l.342–343), a three-column grid.
- **Its reference then:** a moderation queue with glimpses of "a Facebook-group / forum-subreddit / microblog" (June spec §3).
  His later framing: Vera's job is "a composite experience inferred … of all the censorship caused by organizations like
  facebook" (8 Nov, logs_C).
- **How it changed:**
  - S64/S65, 1 Aug: GraceQueue's moderation verbs deleted; the window renamed "GracePlatform · Polish".
  - 24 Aug: a board where each tile leads with a picture. The window maximised (his "It should be maximized").
  - S192/S198, 28–29 Sep: more jobs (Tag the video, Post to the group). S224 (9 Oct) counts nine tiles.
  - S332, 8 Nov: four jobs plus Malta; Cut the Story and Clear the comments retired; one comply-or-refuse ladder; Trending.
  - S349, 9 Nov: flat cards. S376, 12 Nov: the Today thumbnails (map and pins, phone disc and count, the group bar).
  - S382, 13 Nov: the taskbar's three dead launchers removed (his "yellow square and circle").
  - S399/S403, 16–17 Nov: the default board is the testimony, the places and the mothers.
  - S424, 23 Nov: the board is the TRAINING; This week comes first. S433, 27 Nov: "Step 2 · Correct a testimony" and so on.
- **His words:** "the Grace software is so filled with text… we need something more dynamic" (24 Aug, BUILD_LOG l.342) · "I
  would redo the whole OS system of the Era-3 and the whole UXUi of grace platform" (23 Aug, logs_A).
- **Earlier pictures on disk:**
  - 4 Aug: `out/shots-s72/dev_laptop_list.png`.
  - 21 Aug: `~/Desktop/Screenshot 2026-08-21 at 18.22.36.png` and four more from that evening. The T63 sweep says one shows
    GracePlatform on the monitor; I did not open them.
  - 2 Sep: `out/shots-review/dev_workstation_list.png`.
  - 22 Sep: `REVIEW/e3-03-look-board.png`.
  - 11 Oct: `ARCH/worktrees-2026-11-20/agent-ab1ae7bb9812f2810/out/a6/e3-speedrun-board-monitor.png`.
  - 7 Nov: `MIRROR/platform/job-*.png`, the last pictures of the nine-job day (course, podcast, comments, recommend, group …).
  - 9 Nov: `T44 e3-close-board.png`, before and after.
  - 12 Nov: `ARCH/worktrees-2026-11-20/agent-af8f0e1367c79d5e9/out/s376/pairs/10-2016-board.browser.png`.
  - 23 Nov: `UIB/article-images-2026-11-23/job35/S424/after/02_board-lesson1-lit_desktop.png`.
  - 27 Nov: `S433-after/05_welcome-board-start-now_desktop.png`.
- **Dropped along the way:** approve and **bury** (June; his "I woulndt not go again to the 'bury' the story", 31 Jul); the
  nine-job day (course builder, podcast order, story cut, clear comments, the True Daughters tablet: still in code, off the
  board since S332); the dead launchers (S382).
- **The pair to compose:** the Trello tour and Material *Cards*, 2016 (links in E3-02), beside
  `S433-after/05_welcome-board-start-now_desktop.png`. Project pair: `out/shots-review/dev_workstation_list.png` (2 Sep)
  beside the same.

### Lineage · E3-03 · Lesson: Correct a testimony

- **First seen:** the June "polish" beat (`ORIG/ERA3_SPEC_LOCKED` §4): clothing thumbnails, posture tags and a "soften this"
  caption edit, "visual-first". Renata first appears on 16 Jul (Session 38, 386ec92e).
- **Its reference then:** the June "Witness Studio", a YouTube-like studio (Codex, 16 Jun). On 30 Jul it became "THE
  CORRECTION LIST" (BUILD_LOG l.284): keep the list of changes, drop "bury". The inventory of 9 Nov calls it "a tracked-changes
  copy-editing tool with a house style guide". The research pull of 24 Aug found that Renata's first correction ("lesbian" →
  "same-sex attracted") is the movement's own move (l.344).
- **How it changed:**
  - S64/S65, 1 Aug: the list built; the laptop shows tracked changes while the tablet publishes the clean result.
  - S69, 3 Aug: 2016 reframed as a job (a social-media manager). S70: "route for mentorship" became a comment thread.
  - S158, 20 Sep: Renata's corrections are three (soften the term, clip for the broadcast, route for mentorship).
  - 3 Nov (Codex, 2c146e75): the rule "Name the dependency, not the person"; Vera's own 2014 sentence cut the same way.
  - S332, 8 Nov: Lambient teaches each rule.
  - S382, 13 Nov: Renata's film "as sent" against "as published". S386, 14 Nov: the film made new (four cuts in a row, 0:40 to
    0:20).
  - S403, 17 Nov: send from the editor; "Sent. Shared with 38 ministries in 9 countries."
  - S424, 23 Nov: Lesson 1 (Watch → Your turn → On your own). S429, 27 Nov: "Lesson 1 · Cut Renata's story for the campaign."
  - S433, 27 Nov: "Step 2 · Correct a testimony". Job 41 Part B item 4: she presses; Lambient only points (his call C12).
- **His words:** "this is a play on editing and supression of voices" (30 Jul, logs_A) · "much better" (on the new film,
  14 Nov, BUILD_LOG S357cl).
- **Earlier pictures on disk:**
  - 3 Aug: `docs/reinterp/S69_noa_video_ungraded_vs_graded.png` (the film was Noa's then).
  - 4 Aug: `out/shots-s72/dev_laptop_list.png`. 2 Sep: `out/shots-review/dev_workstation_noa.png`.
  - 22 Sep: `REVIEW/e3-05-look-task.png`, `e3-06-look-applied.png`.
  - 3 Nov: `out/design-e3-before/01-renata.png` and `out/design-e3-after/01-renata.png`; `out/tour-e3-v2/05-renata-as-sent.png`
    to `08-renata-edit-3.png`.
  - 14 Nov: `research/article-images-2026-11-14/job24-partA-S386/before/film/` and `…/after/film/`.
  - 23 Nov: `S421-today/T03_lesson-rule1-soften_desktop.png`, `T05_rule3-film-cut_desktop.png`.
  - 27 Nov: `S433-after/12_lesson1-watch-intro_desktop.png` to `19_lesson1-sent_desktop.png`.
- **Dropped along the way:** Noa (the earlier woman whose video was cut; retired from 2016 in UiB job 8, 9 Nov); "bury";
  Approve / Move to review / Let it stand (S64); the visual "polish" of clothes and posture (June; not found after June); "Cut
  the Story" as its own tile (S332).
- **The pair to compose:** Google Docs *Suggest edits* (2016) and Grammarly 2016 (links in E3-03) beside
  `S433-after/15_lesson1-turn-1_desktop.png`. Project pair: the S386 film, `before/film/` against `after/film/`.

### Lineage · E3-04 · Lesson: The places list

- **First seen:** The Wick first appears on 24 Aug (de91530c) as a birthday coupon in her texts, "dated 14 March … sitting
  unread for nine months" (BUILD_LOG l.347). It became a place to remove in "Vera 2016 v2" (1–3 Nov: Dee and the stamp card).
  It became a job in S332 (8 Nov, be1135ca): "Áine's post names The Wick, add it to the places to avoid".
- **Its reference then:** none at first. On 10 Nov (S356) his find gave it one. A ministry showed new members a map of the
  city with safe and forbidden zones (Love in Action, 2004, in Garrard Conley's account). The log calls it "the documented
  ancestor of 2016's places list" (BUILD_LOG l.2142; `RESEARCH_2016_VERA_APPARATUS_2026-11-01.md` §4 row 20).
- **How it changed:**
  - S359, 10 Nov: the Wick card on the desk lifts and lies down again. S357fr, 22 Nov: it no longer rises; the BANNED stamp
    lands where it lies.
  - S424, 23 Nov: Lesson 2. The Wick is marked in Áine's post; "Some places aren't safe to show. We keep a list."
  - S433, 27 Nov: "Step 3 · The places list".
- **His words:** "I dont want objects as points of connection... unless something happen to them visually" (8 Nov, logs_C). That
  is why the stamp card is stamped.
- **Earlier pictures on disk:**
  - 3 Nov: `out/tour-e3-v2/16-wick-dee.png`, `17-wick-stamp-card.png`.
  - 7 Nov: `MIRROR/stills/e3-lead-01-wick-conducted.png` (also in
    `research/article-images-2026-11-10/visual-culture-2016-2026/before/`).
  - 23 Nov: `S421-today/T13_places-list_desktop.png`, `T14_place-removed-orla_desktop.png`;
    `UIB/article-images-2026-11-23/job35/S424/before/14_lesson2-places_desktop.png`.
  - 24 Nov: `ARCH/worktrees-2026-11-27/update-available-uib-j35d/out/s426/after-desktop/025_before-places-add.png`.
- **Dropped along the way:** the coupon in her texts; the card rising on the desk (S357fr).
- **The pair to compose:** Google My Maps 2016 (link in E3-04) beside `S421-today/T13_places-list_desktop.png`. For the
  article only: the cited account of the 2004 map (`RESEARCH_2016_VERA_APPARATUS` source 23; link only, a video).

### Lineage · E3-05 · Lesson: Answer the mothers

- **First seen:** 24 Aug (e55a6c77, "The family line: the mother is the client, and her daughter is not here"); FAMILY LINE and
  Maureen first in data that day. An older seed: the 29 Mar Design Document's "emails from parents, pastors, a friend"
  (`RESEARCH_NOTE_EARLY_VERSIONS` table).
- **Its reference then:** `RESEARCH_PULL_E3_2026-08-24.md`: a family worker knows the mother's story, not the daughter's. The
  inventory (9 Nov) calls it "a parent-support helpline queue".
- **How it changed:**
  - S227, 10 Oct: "Return the family calls", Annette first, Lambient calls the order. S255, 19 Oct: "Annette first".
  - S332, 8 Nov: the job leads to Mam.
  - S399, 16 Nov: behind "The other jobs". S403, 17 Nov: back on the default board as "Answer the mothers", with one line:
    "Mothers write when a daughter stops coming home. You answer for the ministry."
  - S405, 18 Nov: filed in her own file (`e3-family:`). S357eq, 20 Nov: her activity page keeps the corrections above them.
  - S424, 23 Nov: Lesson 3. Lambient answers Maureen ("Watch: warmth first, then the truth."). S429, 27 Nov: then Annette at
    once. S433: "Step 4 · Answer the mothers". Job 41 Part B item 4: she presses.
- **His words:** "maybe the order of the 3 jobs can make sense to have Lambient message calling you to start with the order"
  (10 Oct, logs_B) · "Oh my God, sent by Lambient. Oh, wow. Really good." (spoken in his playthrough, 10 Nov, logs_C).
- **Earlier pictures on disk:**
  - 7 Nov: `MIRROR/platform/job-family.png`, `MIRROR/reading/family-wrapped-replies.png`.
  - 8 Nov: `ARCH/worktrees-2026-11-20/agent-ad96c415ee2635f4d/out/e3-connections/detour/15-family-screen.png`.
  - 11 Nov: `S362-2016/family-calls-open-before.png` and `…-after.png`.
  - 23 Nov: `S421-today/T15_mothers-maureen_desktop.png`, `T16_mothers-annette_desktop.png`;
    `UIB/article-images-2026-11-23/job35/S424/after/15_lesson3-lambient-answers-maureen_desktop.png`.
- **Dropped along the way:** Ruth, the third mother (S403: "Annette (Ruth left)"); the "parents' circle" reply; the name "Return
  the family calls" (17 Nov).
- **The pair to compose:** Facebook's saved replies for Pages and the Zendesk macro (links in E3-05) beside
  `…/S424/after/15_lesson3-lambient-answers-maureen_desktop.png`.

### Lineage · E3-06 · Lambient (Lamby's 2016 skin)

- **First seen:** 18 Jun, `ORIG/ERA3_SPEC_LOCKED` §2: "**Lambient** — Lamby + ambient: distributed across the crowd, not a
  mascot window (Sérgio Q6 LOCKED)". In git: 8a04d7aa (2 Jul). In code: Session 33 (12 Jul, 46ccbc57), the dispersal.
- **Its reference then:**
  - June: an ambient presence with no window.
  - 4 Jul (Round 20): "flat pastel blob, softly animated, lowercase UI", in a "wellness-smooth, passive-voice" voice
    (`docs/REINTERP_NARRATIVE_MASTER_SCRIPT_2026-07-04.md:56`). Its June ancestor was **Sol**, "a soft pastel orb, breathing",
    "wellness-coach" (`docs/PRODUCTION_SCRIPT_v0.3.md:76`).
  - 24 Aug: **Cortana**, from his link to Wikipedia's Cortana page. The consent card took "the shape every assistant of the
    mid-2010s used", with a wake-word opt-in (BUILD_LOG l.343).
- **How it changed:**
  - Session 33 (12 Jul): its marks scattered on the screens. Session 38 (16 Jul): a LAMBIENT band under each card.
  - 31 Jul: his "Grace Software shoudl be Lambient (making the conenction)". Lambient became the software's voice.
  - 24 Aug: the initiation card ("It's Lamby. I grew up." / "I do more now, and I do it quietly."). Lambient blocks Bea's link
    and "tells the team", in a sheet.
  - S155, 20 Sep: a chime with every line (his "Dont remove the chime for Lambient", 4 Oct).
  - S321 (7 Nov, brief 8): Lambient's lane repaired after his "Lambient wasnt really functional".
  - S324, 8 Nov: the "Focus mode" offer cut (his "probably not, since that removes the felt pa[rt]", 7 Nov).
  - S332, 8 Nov: the ladder (it pushes, reprimands, does the job itself; then an administrator does).
  - S424, 23 Nov: the teacher ("Watch. I'll do the first one.").
  - S428, 27 Nov: its taskbar button answers on every surface that can be operated. S429: the opt-in "Let Lambient answer for
    you when you're busy." (no wake word). S429b/c: one rule for its balloon. S431: Heartwood is offered in its own balloon.
  - Job 41 Part B items 4 and 10: it only points; its Show me shows.
  - Job 42 Part A item 3: 2026's new Lamby must keep Lambient's ears and tuft.
- **His words:** "more like 'cortana' used to be but in a more pkayful way like Lamby" (24 Aug, logs_A) · "Lets use Lambient as
  the guidance system the figurative aspect of oppresion" (23 Aug, logs_A).
- **Earlier pictures on disk:**
  - 20 Oct: `out/lambient/lambient_queue.png`.
  - 31 Oct (headset cast): `research/article-images-2026-10-31/with-ui/13_2016-lambient-asks_233554.jpg`.
  - 3 Nov: `out/tour-e3-v2/03-lambient-question.png`. 7 Nov: `MIRROR/guide-consent.png`, `MIRROR/guide-work.png`.
  - 10 Nov (headset): `research/article-images-2026-11-10/headset-session-frames/205817_2016-lambient-alongside.png`.
  - 26 Nov: `UIB/article-images-2026-11-26/job38/S429/before/03_lambient-board_desktop.png`.
  - 28 Nov: `out/trial-2026-11-28/small/D_lambient.png`; `RUN28/101937.jpg`.
- **Dropped along the way:** "distributed across the crowd" (June); the wake word (24 Aug, gone 27 Nov); Focus mode (S324);
  blocking the link itself (24 Aug) in favour of the platform's review (S426).
- **The pair to compose:** his own reference, https://en.wikipedia.org/wiki/Cortana_(virtual_assistant) (his link, 24 Aug), or a
  2016 Windows 10 Cortana panel (needs a checked capture), beside `S433-after/08_welcome-lambient_desktop.png`. The
  moodboard's Material snackbar and Intro.js links fit its balloon.

### Lineage · E3-07 · My account · activity (Vera's record)

- **First seen:** the June witness side. A picture of 25 Jun shows "TRUE DAUGHTERS · STEWARD VIEW", "Story Steward ·
  community health", "STATUS: IN GOOD STANDING" (`…/from-downloads-jun-jul/2026-06-25_image-1782384249640.webp`). In the
  reinterpretation: THE RECORD, one file with four faces (S144, 15 Sep). "My account" first appears on 7 Nov (ec8e92e2).
- **Its reference then:** June: "an audience-analytics + moderation dashboard … surveillance dressed as a creator dashboard"
  (`ORIG/ERA3_SPEC_LOCKED` §3). Google *My Activity* was not named before this file.
- **How it changed:**
  - S144–S146, 15–16 Sep: the record and its 2016 chip. His 7 Nov note: the button was "too on your face".
  - S401, 17 Nov: "My account · activity" in GracePlatform's title bar, lit for 1.6 s on each filing.
  - S405, 18 Nov: each story's entries in its own file. S357eq, 20 Nov: the corrections shown again.
  - S410, 21 Nov: the badge stops lighting. S427, 26 Nov: a refusal is filed under its job's card.
  - S433, 27 Nov: the welcome shows "her record (My account · activity)".
- **His words:** "the 'your record' button was a bit too on your face" (7 Nov, logs_C) · "fix Vera's activity page so the
  corrections show" (20 Nov, BUILD_LOG S357eq).
- **Earlier pictures on disk:** 25 Jun (above); 16 Sep `out/show/6-record-chip-2016.png`; 22 Sep `REVIEW/e3-07-look-record.png`;
  3 Nov `out/tour-e3-v2/33-update-retained-record.png`; 7 Nov `MIRROR/platform/record-0.png`; 20 Nov
  `UIB/article-images-2026-11-20/S357eq-vera-activity/after-eq-2016-my-account-activity.png`; 27 Nov
  `S433-after/10_welcome-record_desktop.png`.
- **Dropped along the way:** "souls reached" and the creator analytics (June); "STATUS: IN GOOD STANDING"; the lit badge (S410).
- **The pair to compose:** Google *My Activity*, Dec 2016 (link in E3-07), beside `…/after-eq-2016-my-account-activity.png`.

### Lineage · E3-08 · Trending (real 2016 news, invented masthead)

- **First seen:** S332 (8 Nov, be1135ca), with `SOURCES_2016_FRAME_2026-11-08.md`. The masthead *The Continental Wire* is older:
  24 Aug (de91530c), as the paper that carried Malta.
- **Its reference then:** "a social platform's 'Trending' sidebar" (inventory). His ask of 8 Nov, quoted in the sources doc,
  named the platform's own record and the US election as the pressure.
- **How it changed:** two dated items on screen; his "Yes" (8 Nov) to the sources going on the 2016 site; S429 (27 Nov) keeps
  Lambient's balloon clear of the panel.
- **His words:** "there is a societal pressure that agrees with these perpetrators against queer people" (8 Nov,
  `SOURCES_2016_FRAME` head).
- **Earlier pictures on disk:** none named "trending" was found. The 8 Nov e3-connections set
  (`ARCH/worktrees-2026-11-20/agent-ad96c415ee2635f4d/out/e3-connections/`) may hold it: listed, not opened.
- **Dropped along the way:** a third verified item (a messaging app removing same-sex stickers, 13 Feb 2016), kept off screen
  for space. The optional "Trending in your group: the bathroom petition · 4x average engagement" (his ask 5, 1 Nov;
  `RESEARCH_2016_VERA_APPARATUS` §5b) was never built: no "bathroom" in data or src.
- **The pair to compose:** Facebook's *Search FYI: An Update to Trending* (Aug 2016; link in E3-08) beside **a new still of the
  Trending panel** on Lesson 2's page.

### Lineage · E3-09 · Ready to share, and the campaign kit

- **First seen:** Vera 2016 v2 (Codex, 1–3 Nov; 2c146e75): "Ready to share" and "Chosen Course Compact". Older ancestors:
  the June funnel (testimony reel → email capture → webinar → mentorship → retreat → subscription; `NARRATIVE_SCRIPT_v0.1`,
  9 Jun, helper's reading) and S57's "survival by scattering" (25 Jul, BUILD_LOG l.268).
- **Its reference then:** "a 2010s content-distribution dashboard: group post, email, video page, clip" (inventory).
- **How it changed:**
  - S332, 8 Nov: Kindredraft → Nuala → the kit. S362, 11 Nov: an URGENT pop-in that opened itself after 22 s.
  - S403/S403b, 17 Nov: "Ready to share" left the default visit. Renata's editor sends: "Sent. Shared with 38 ministries in 9
    countries."
  - S426, 24 Nov: the kit pops in ("URGENT · Campaign kit · the Malta vote" / "GracePlatform chose your story."; "We answer
    with three stories. We chose yours.").
  - S428, 27 Nov: the kit no longer opens by itself. S429: the take-down receipt "Taken down from SisterSignal. The copies stay."
- **His words:** "Yes, change it" (17 Nov, BUILD_LOG S403b, on the receipt's words). Nothing else was found in the logs.
- **Earlier pictures on disk:**
  - 3 Nov: `out/design-e3-before/05-distribution.png` and `…-after/05-distribution.png`;
    `out/tour-e3-v2/18-campaign-kit.png`, `19-campaign-approved.png`, `20-take-down-retains-original.png`.
  - 7 Nov: `MIRROR/14-distribution.png`, `17-kit.png`, `19-take-down.png`.
  - 11 Nov: `S362-2016/kit-urgent-popin-before.png` and `…-after.png`.
  - 23 Nov: `S421-today/T07_sent-38-ministries_desktop.png`, `T23_campaign-kit_desktop.png`.
  - 24 Nov: `UIB/article-images-2026-11-23/job35/S426/SHEET_act3_kit.png`.
- **Dropped along the way:** the four-format "Ready to share" page in the visit (S403); the self-opening kit (S428); the June
  funnel's webinar, retreat and subscription.
- **The pair to compose:** Mailchimp and Really Good Emails, 2016 (links in E3-09) beside `S421-today/T07_sent-38-ministries_desktop.png`.

### Lineage · E3-10 · Kindredraft (the memory, and "Vera · 2014")

- **First seen:** the design of 1 Nov (`DESIGN_S280_GLOW_SITES_VERA_FADES_2026-11-01.md` §3: "Her own first testimony (V2,
  'really good if well done')"). Codex built it on 3 Nov (2c146e75).
- **Its reference then:** "a retained document: specific, carefully typeset, dated, versioned, and quiet"
  (`ERA3_VISUAL_REVIEW_2026-11-03.md`). The memory framing came in S421 (23 Nov). Facebook's *On This Day* was not named
  before this file.
- **How it changed:** S332 (8 Nov) Kindredraft → Nuala → the kit; S362 (11 Nov) the draft types itself as a DRAFT, "Not yet
  approved"; S425 (23 Nov) a memory ("Kindredraft has a memory for you", Look back / Not now; as published, then as she wrote
  it, then her Notes); S434 (27 Nov) the page waits for her press; job 41 Part B item 5 makes it one page (his call C15).
- **His words:** "Like Vera has no story, no emotional connecting points, it just erasure of the Lesbian — not good." (1 Nov,
  `DESIGN_S280` §3) · "It could just be one [panel]" (28 Nov, `HEADSET_RUN_2026-11-28.md` item 15).
- **Earlier pictures on disk:**
  - 3 Nov: `out/design-e3-before/06-kindredraft-published.png`, `07-kindredraft-sent.png` (and `…-after/`);
    `out/tour-e3-v2/11-kindredraft-offer.png`, `12-vera-as-published.png`, `13-vera-as-sent.png`.
  - 11 Nov: `S362-2016/kindredraft-draft-typing-before.png` and `…-after.png`.
  - 23 Nov: `S421-today/T19_kindredraft-install_desktop.png`, `T20_record-as-published_desktop.png`, `T21_record-as-sent_desktop.png`.
  - 28 Nov: `UIB/article-images-2026-11-28/job41/S439/after/s434/01_memory-one-page_desktop.png`.
- **Dropped along the way:** the Install card and the DRAFT box (retired in S425); "Story Record" as the offer that replaced the
  contributor tools (`RESEARCH_2016_VERA_APPARATUS` §5b B4).
- **The pair to compose:** Facebook *On This Day* (2015) and WordPress *Compare Revisions* (links in E3-10) beside
  `…/job41/S439/after/s434/01_memory-one-page_desktop.png`.

### Lineage · E3-11 · Post to the group ("gather" · Maiden-to-be)

- **First seen:** S198 (29 Sep): "'Post to the group' — a new board job in the social network's own frame ('gather': blue bar,
  cover, Joined/Invite, the composer drafted for her …)". The group itself dates from 24 Aug (see E3-16).
- **Its reference then:** "a 2016 private group on a social network: blue bar, cover photo, 'Closed group · 5 members', Admin
  badges" (inventory, after his 8 Nov answers).
- **How it changed:** S332 (8 Nov) Maiden-to-be as a 2016 closed group, Admin badges, Bea sitting it out; S399 (16 Nov) behind
  "The other jobs" and `?cut=full`; S405 (18 Nov): "the group job is not in the visit".
- **Answer to this file's check:** **the visit does not reach it.** It lives only in the frozen full cut.
- **His words:** not found in the logs.
- **Earlier pictures on disk:** 7 Nov `MIRROR/platform/job-group.png`; the 8 Nov e3-connections walk folders (listed, not opened).
- **Dropped along the way:** the job itself, from the visit (S399/S405). The blue bar stays only in the full cut.
- **The pair to compose:** the 2012–16 Groups cover-photo layout (TechCrunch; link in E3-11) beside `MIRROR/platform/job-group.png`,
  marked "research state, not in the visit".

### Lineage · E3-12 · Tag the video / Streamline

- **First seen:** S192 (28 Sep, 044c8dbe): "THE RECOMMENDATION, 2016 — a new job on Vera's board, 'Tag the video' (she
  produces, never moderates)", with "Preview as viewer" and an end card, "Does any of this sound familiar?". Its June
  ancestors were **True Daughters**, "the public YouTube-like channel", and Witness Studio (`ORIG/ERA3_SPEC_LOCKED` §2–3).
- **Its reference then:** "a 2010s video-sharing site: tag editor, autoplay 'Up next', '84% match — recommended for you'"
  (inventory). The recommendation funnel is a dossier practice (`data/dossier/practices.json`).
- **How it changed:** S209 (2 Oct) a look at it files nothing; S224 (9 Oct) one of three jobs to start. It is not among S332's
  four jobs (8 Nov), and it is not on the default board since S399/S403.
- **His words:** not found in the logs.
- **Earlier pictures on disk:** 7 Nov `MIRROR/platform/job-recommend.png`. S193 says it photographed "the results page, the
  receipt"; that file was not found by name.
- **Dropped along the way:** the job, from the visit; True Daughters (2 data/src files remain) and Witness Studio (gone).
- **The pair to compose:** YouTube's *End Screens* post (Oct 2016; link in E3-12) beside `MIRROR/platform/job-recommend.png`
  (research state).

### Lineage · E3-13 · The Handset Window: lock screen and banner

- **First seen:** Session 37 (16 Jul): "phone a lock/notification shell". The name "Handset Window" dates from 7 Nov
  (fcc2bf5c, Codex brief 8).
- **Its reference then:** the 24 Aug rebuild drew "only the shared furniture every phone of the period had". The lock screen
  became "a wallpaper with a big clock and a notification card on it" (BUILD_LOG l.348). On 9 Nov the T44 restyle gave it the
  iOS 7 grammar.
- **How it changed:**
  - 24 Aug: rebuilt as `phoneE3.ts`; the workstation's Windows 7 two-line clock "9:41 over 13/12, the same day the phone's
    lock screen shows" (l.349).
  - S150, 19 Sep: the Unlock pill (R3-77). S158, 20 Sep: one clock, 9:41.
  - S349, 9 Nov: iOS 7. S368, 11 Nov: the clock rolls 21:49 → 22:51; "missed you tonight x" lands as a lock-screen card.
  - S375/S376, 12 Nov: his ten weakest, #8: the lock screen "as mocked (the harbour wall at dusk, nobody in it)".
  - S428, 27 Nov: the clock is the visit's own; the day stays Tuesday 6 December 2016.
  - Job 44 Part B item 2: Android 2016 to look at.
- **His words:** "on the phone it reads very much Linux and not iOS or Android, even S30 had more style" (24 Aug, logs_A) ·
  "Visually it can be Android yes, but they borrow a lot of similarities" (28 Nov, `UIB_JOB_44`).
- **Earlier pictures on disk:** 4 Aug `out/shots-s72/e3_seat-r2-phone.png`; 2 Sep `out/shots-review/dev_phone_malta.png`;
  31 Oct (headset) `research/article-images-2026-10-31/with-ui/14_2016-vera-phone-in-hand_234004.jpg`; 11 Nov
  `S362-2016/phone-lock-before.png` and `phone-lock-after.png`.
- **Dropped along the way:** the July "lock screen, one notification, two lines and a reply field"; the monospace face
  (24 Aug); the workstation's Windows 7 clock (9 Nov).
- **The pair to compose:** Apple *iOS 10* and Android 7.0 *Nougat*, Dec 2016 (links in E3-13) beside `S362-2016/phone-lock-after.png`.

### Lineage · E3-14 · The Handset Window: home screen

- **First seen:** 24 Aug: "the home screen is an ICON GRID with an unread badge" (BUILD_LOG l.348).
- **Its reference then:** the same generic phone furniture; after 9 Nov, iOS 7.
- **How it changed:** S349 (9 Nov) restyle; S362 (11 Nov) before/after; S400 (17 Nov) FloppySheep with "a one-icon home screen"
  on the era site.
- **His words:** "I told you not to use the same style of the Grace platform" (24 Aug, BUILD_LOG l.348).
- **Earlier pictures on disk:** 22 Sep `REVIEW/e3-04-look-phone-home.png`; 9 Nov `T44 e3-close-handset-home.png` (before and
  after); 11 Nov `S362-2016/phone-home-before.png` and `phone-home-after.png`.
- **Dropped along the way:** nothing recorded.
- **The pair to compose:** Material *Metrics & keylines* and Nougat (links in E3-14) beside `S362-2016/phone-home-after.png`.

### Lineage · E3-15 · The Handset Window: Messages list

- **First seen:** 24 Aug: "the inbox is a conversation list with unread dots" (l.348). Orla first appears that day
  (de91530c). The June build had a Messenger toast "pinging bottom-right" (`ORIG/docs/screenshots/README.md`, 28 Jun batch).
- **Its reference then:** the generic list; WhatsApp only by his word on 23 Aug (E3-16).
- **How it changed:** brief 8 (7 Nov): Orla on sign-in and on the phone; exact muted and work groups. S362 (11 Nov) restyled.
  S428 (27 Nov) Nuala's message lands in the list.
- **His words:** "the phone has two different messages from Orla, which doesn't make a lot of [sense]" (8 Nov, logs_C).
- **Earlier pictures on disk:** 22 Sep `REVIEW/e3-13-look-phone-inbox.png`; 3 Nov `out/tour-e3-v2/14-phone-inbox.png`;
  7 Nov `MIRROR/04-orla-thread.png`; 11 Nov `S362-2016/phone-inbox-before.png` and `phone-inbox-after.png`.
- **Dropped along the way:** nothing recorded.
- **The pair to compose:** WhatsApp, Dec 2016 (link in E3-15) beside `S362-2016/phone-inbox-after.png`.

### Lineage · E3-16 · The group chat: Maiden-to-be

- **First seen:** 24 Aug (de91530c): Maiden-to-be, from his message of 23 Aug. Its June ancestor was a Messenger chat with
  "FB chrome + avatar + 'Today' divider" (`ORIG/docs/screenshots/README.md`, 28 Jun batch).
- **Its reference then:** "a 'whatsapp' group of Ex-Lesbians" (his words, 23 Aug), and "Really the new The Pool idea" (an
  earlier idea of his; not traced further).
- **How it changed:**
  - 24 Aug: "CAPTURE EITHER WAY": open Bea's link and Lambient tells the team; ignore it and the next job brings Lambient
    anyway. Then the cascade: "volume, not damage".
  - S332 (8 Nov): Malta in Bea's thread; Vera's one reply "finally. about time x"; the review removes the posts.
  - S368 (11 Nov): a PRIORITY ALERT after Susan speaks.
  - S426 (24 Nov): Act III. Bea's news in a group she can read; the removal seen in the chat; "Review could not keep up."
  - S426e (24 Nov): the group stays in the Handset Window's column (his "It was not that it didn't have space").
  - S428/S435c (27 Nov): a notification from Maiden-to-be; the kit waits for Bea's last message.
- **His words:** "Our contact with BEA can come from a 'whatsapp' group of Ex-Lesbians like 'Maiden-to-be'?" (23 Aug, logs_A) ·
  "The system collapses if everyone no longer performs it." (23 Aug, logs_A).
- **Earlier pictures on disk:**
  - 22 Sep: `REVIEW/e3-14-look-phone-messages.png`.
  - 3 Nov: `out/tour-e3-v2/22-malta-news.png` to `27-outnumbered.png`.
  - 9 Nov: `T44 e3-close-handset-group.png` (before and after). 11 Nov: `S362-2016/phone-group-news-before.png` and `…-after.png`.
  - 23 Nov: `S421-today/T25_malta-bea-first_desktop.png` to `T35_lambient-last-lines_desktop.png`.
  - 24 Nov: `UIB/article-images-2026-11-23/job35/S426/after-9974fe1f-maximised/16_forwards_desktop.png`,
    `17_her-forward_desktop.png`; `…/S426/SHEET_act3_outnumbered.png`.
  - 28 Nov: `RUN28/102727.jpg`.
- **Dropped along the way:** the June "Today" divider (which the mood board now asks for again as a date chip); Vera's reply
  "finally. about time x"; the PRIORITY ALERT, the takeover alert and the Review page (all retired in S426); the wide desktop
  chat (S426e, kept at 9974fe1f).
- **The pair to compose:** EFF's walkthrough of the Aug 2016 WhatsApp (link in E3-16) beside `…/S426/after-9974fe1f-maximised/16_forwards_desktop.png`.

### Lineage · E3-17 · The Malta link preview

- **First seen:** June. The original build's "news page — Malta source-locked facts + tracker + pride flag + pinned/paged
  comments", reached through Noa's "Look 👇" bubble and its link card (`ORIG/docs/screenshots/README.md`, 28 Jun batch). In the
  reinterpretation: "THE BREAK IS MALTA, historically exact (December 2016, Act LV …)" (30 Jul, BUILD_LOG l.284).
- **Its reference then:** his "Pretend newspaper, with real information" (23 Aug). *The Continental Wire* came the next day.
- **How it changed:**
  - 31 Jul: the news arrives from a colleague. 24 Aug: from Bea, in the group.
  - S142 (13 Sep): the Close's 2016 panel corrected to Malta.
  - S332 (8 Nov): Malta in Bea's thread. S362 (11 Nov): the article drawn on the glass.
  - S426 (24 Nov): the conducted article page retired; the card carries "Malta · Act LV of 2016 · passed 5 December". The room's
    light lifts (kept since 30 Jul).
  - S434 (27 Nov): two short documentary lines. Job 41 Part A: the other women's cards open the preview too.
- **His words:** "Pretend newspaper, with real information. not a finding, never claimed it as being one" (23 Aug, logs_A) ·
  "Wasn't Malta supposed to be … the point that breaks the system?" (31 Oct, logs_B).
- **Earlier pictures on disk:** 2 Sep `out/shots-review/dev_phone_malta.png`, `dev_workstation_malta.png`; 5 Sep
  `out/shots-audit/dev_laptop_malta.png`; 22 Sep `REVIEW/e3-15-look-link.png`; 3 Nov `out/tour-e3-v2/22-malta-news.png`,
  `23-malta-block.png`; 7 Nov `MIRROR/20-malta.png`, `21-article.png`; 11 Nov `S362-2016/phone-article-before.png` and
  `…-after.png`, `news-2-article-on-glass-before.png` and `…-after.png`.
- **Dropped along the way:** the June tracker, pride flag and comments under the article; Lambient blocking the link (24 Aug);
  the full article page (S426).
- **The pair to compose:** the real Dec 2016 coverage (Global News and Slate; links in E3-17) beside
  `S362-2016/phone-article-after.png`.

### Lineage · E3-18 · Photos (the camera roll)

- **First seen:** 7 Nov (f0b11827): "a read-only pre-authored camera roll". The 46A bus photo dates from the same day.
- **Its reference then:** "a procedural camera roll" (brief 8). No real app was named.
- **How it changed:** five palette sprites (7 Nov); S362 (11 Nov) Orla's photo opens Photos; job 41 (S439, 28 Nov): five photos
  before, four after; the arrows under the photos are his P11.
- **His words:** "What are these arrows under the photos? … Why are they here?" (28 Nov, `HEADSET_RUN_2026-11-28.md` item 11).
- **Earlier pictures on disk:** 7 Nov `MIRROR/12-camera-roll.png`, `13-blurred-cake.png`, `22-orla-photo.png`; 11 Nov
  `S362-2016/orla-photo-one-before.png` and `…-after.png`; 28 Nov
  `UIB/article-images-2026-11-28/job41/S439/after/s439/01_photos-four_desktop_after.png`.
- **Dropped along the way:** the fifth photo (S439).
- **The pair to compose:** Google Photos, Dec 2016 (link in E3-18) beside `…/S439/after/s439/01_photos-four_desktop_after.png`.

### Lineage · E3-19 · Notes (Mam's unfinished reply, the refusal note)

- **First seen:** brief 8 (7 Nov): "conducted Mam Notes". The refusal note came in S404 (18 Nov): "It wasn't dependency. I was
  in love with her." (no title, above Mam's).
- **Its reference then:** none named.
- **How it changed:** S425 (23 Nov) her Notes once, in Act II; S434 (27 Nov) "her Notes are her own voice"; S435c Lambient,
  asked at her Notes, answers "Nothing on the board needs you now."
- **His words:** not found in the logs (the S404 line is a ruling of his recorded as a call).
- **Earlier pictures on disk:** 7 Nov `MIRROR/09-conducted-notes.png`, `11-notes.png`; 11 Nov
  `S362-2016/mam-2-notes-typing-before.png` and `…-after.png`, `phone-notes-before.png` and `…-after.png`; 23 Nov
  `S421-today/T18_notes-type-by-themselves_desktop.png`; 27 Nov
  `UIB/article-images-2026-11-27/job40/S434/before/04_notes-banner_desktop.png`.
- **Dropped along the way:** nothing recorded.
- **The pair to compose:** Google Keep, Nov 2016 (link in E3-19) beside `S362-2016/phone-notes-after.png`.

### Lineage · E3-20 · Walk With (the shared step log)

- **First seen:** S181 (27 Sep, 727febd4): "WALK WITH, the accountability app, on Vera's phone showing her own file". S182 (same
  day): "Walk With's weekly report goes to Deirdre, the group's facilitator".
- **Its reference then:** Covenant Eyes, the documented accountability software (KB cards e3_theday 6–7). On 1 Nov the
  research says that in 2016 such reports are "present but not new", so Walk With stays "as furniture"
  (`RESEARCH_2016_VERA_APPARATUS` §3b).
- **How it changed:** S357ad (11 Nov) added Covenant Eyes to the 2016 site's interfaces, at his word.
- **His words:** GracePlatform "is also inspired on Covenant Eyes" (11 Nov, BUILD_LOG S357ad).
- **Earlier pictures on disk:** none found by name. **Needs a new still.**
- **Dropped along the way:** nothing recorded.
- **The pair to compose:** Covenant Eyes, Dec 2016, and watchOS 3 (links in E3-20) beside a new still of Walk With.

### Lineage · E3-21 · "Live now · Restoration Hour"

- **First seen:** 24 Aug (de91530c): the phone has "a livestream that has no verb and never gets one" (BUILD_LOG l.347).
- **Its reference then:** none named that day. On 3 Aug the job doc had planned Facebook Live for 2016
  (`docs/REINTERP_E3_THE_JOB_2026-08-03.md:78`, helper's reading), and the revamp brief planned "livestreams with donation
  widgets" (`docs/REINTERP_E3_REVAMP_BRIEF_2026-07-30.md:328`, helper's reading).
- **How it changed:** not found after 24 Aug.
- **His words:** not found.
- **Earlier pictures on disk:** none found by name. **Needs a new still.**
- **Dropped along the way:** donation widgets (planned, never built).
- **The pair to compose:** Facebook's live video post (Apr 2016) and Periscope (links in E3-21) beside a new still of the tile.

### Lineage · E3-22 · FloppySheep

- **First seen:** the Lamby game concept (25 Jul) planned for 2016 "a mobile endless runner + gacha / IAP … 'three easy payments
  of yourself'" (`docs/REINTERP_LAMBY_GAME_CONCEPT_2026-07-25.md:28`). FloppySheep was named on 30 Jul (cf34e199) and went on her
  phone in S70 (3 Aug, 47d737f9).
- **Its reference then:** **Flappy Bird**, "a Flappy Bird loop … Flappy Bird is 2014, close enough to read"
  (`docs/REINTERP_E3_STUDIO_SPEC_2026-07-30.md:155, 228`). The inventory of 9 Nov had not found this.
- **How it changed:** S184 (27 Sep) in colour with his song; v5 (6 Oct, his note "make more over the top"); S221 (8 Oct) v7 in
  the piece; S400 (17 Nov) on the era site.
- **His words:** "I would just change the name to FloppySheep before you delve into design the Era-3" (30 Jul, logs_A) ·
  "amazing and that's it" (on v7, as recorded in `VISUAL_CULTURE_INVENTORY_2026-11-09.md`).
- **Earlier pictures on disk:** 3 Aug `docs/reinterp/S70_comment_thread_routing_propagation_floppysheep.png`; 4 Aug
  `out/shots-s72/dev_floppy_home.png`, `dev_floppy_running.png`; 8 Oct `out/compare/floppy-port-intro.png` to
  `floppy-port-finale.png` (and `games_before_and_now.html`); 11 Nov `S362-2016/floppy-play-before.png` and `…-after.png`.
- **Dropped along the way:** gacha and in-app purchases (25 Jul concept); "Clear the comments" as the job it waited beside.
- **The pair to compose:** Flappy Bird, 2014 (needs a checked archive capture) beside `S362-2016/floppy-play-after.png`.

### Lineage · E3-23 · The update at the end of 2016

- **First seen:** June. A "SisterSignal → Flourish™ changelog + install progress bar" (`ORIG/docs/screenshots/README.md`, 28 Jun
  batch; `docs/SCRIPT_UPDATE_v0.5.md:30`: "Bans begin (the Malta-first wave, 2016 →)"). "GracePlatform — Important Changes" and
  "Continuity of Care — Terms of Service" first appear on 7 Jul (S17, 7dd5b128).
- **Its reference then:** the piece's own law (notification → EULA → install → restart; `SCRIPT_UPDATE_v0.5` §1). No real
  update screen was named before this file.
- **How it changed:**
  - 24 Aug: the u4 notice "on the workstation". "Contributor tools are being retired. GracePlatform is joining Continuity, a
    family of wellness services. Your file comes with you." "Remind me later" works exactly once. It is full-bleed.
  - 1 Nov: his ruling against "contributor tools". S332 (8 Nov): "- manual review: retired".
  - S423 (23 Nov): the changelog ("your archive: moved to Continuity", "story caretenders: no longer needed").
  - S426 (24 Nov): the update follows "Review could not keep up."
  - Job 41 Part B item 3: the update screen at 72 fps.
- **His words:** "Why is the contributor tools relevant in terms of narrative here?" (1 Nov, `DESIGN_S280` §3) · "why do I have
  to install the contribution tools after the message from Malta?" (31 Oct, logs_B).
- **Earlier pictures on disk:** 3 Nov `out/tour-e3-v2/29-update-notification.png` to `33-update-retained-record.png`; 23 Nov
  `S421-today/T36_update-notification_desktop.png`; 24 Nov
  `UIB/article-images-2026-11-23/job35/S426/after-8359591d-board-place/20_update_desktop.png`.
- **Dropped along the way:** the Flourish™ rebrand; "contributor tools" and "video tags" in the changelog.
- **The pair to compose:** the Aug 2016 WhatsApp terms screen (Fortune) and the 2016 Windows 10 upgrade prompt (Engadget) (links
  in E3-23) beside `…/after-8359591d-board-place/20_update_desktop.png`.

### Lineage · E3-24 · The 2016 era site

- **First seen:** S283 (1 Nov): "2016 flat responsive platform: one column, a tab bar under the header, white cards"
  (`ERA_SITES_2026-11-01.md`). Its skin is still named `aero`, a leftover of the Windows 7 days.
- **Its reference then:** the piece's own design. The doc says: "2016 and 2026 period references: none verified yet, so the
  Images tab says so."
- **How it changed:** S357ad (11 Nov) Covenant Eyes; S371 (12 Nov) all music and films; S400 (17 Nov) FloppySheep on the site.
- **His words:** the sites should hold "all the ideas, the texts, the information, the sources, images all of it" (1 Nov,
  `ERA_SITES_2026-11-01.md`).
- **Earlier pictures on disk:** 1 Nov `ARCH/worktrees-2026-11-20/agent-a1158173003320940/out/sites-shots/2016-d-story.png` (and
  the other 2016-d-*/2016-m-* tabs); 12 Nov `~/update-available-uib/out/s375/browser/sites/2016.png`, `2016-full.png`.
- **Dropped along the way:** nothing recorded.
- **The pair to compose:** Medium, Dec 2016 (link in E3-10) beside `…/sites-shots/2016-d-story.png`.

### Lineage · Vera's 2016 room (Room 2)

- **First seen:** June, as the same room re-dressed: "a 2014–17 lesbian moderator's room: a widescreen flatscreen replaces the
  boxy CRT; cool Aero" (`ORIG/ERA3_ROOM_AND_SCREEN_DESIGN_2026-06-20.md:197`). Pictures of 25 Jun show the room, the bed and the
  window. In the reinterpretation: R24 (6 Jul), three fixed rooms that age; Room 2 is Vera's.
- **Its reference then:** `ORIG/MOODBOARD_ERA3_ROOM.md` (20 Jun): "warm 'wellness' objects, cool Aero light", and a 16:9
  monitor as the hero object.
- **How it changed:**
  - Session 37 (16 Jul): three screens (laptop, tablet, phone). S58 (26 Jul): Room 2 built in front of you; its witness
    panel retired.
  - 30 Jul: at Malta the room's light lifts (kept; S399, 16 Nov). S65 (1 Aug): a light of its own. S66 (2 Aug): the devices
    come to the seat.
  - S74 (6 Aug): a real phone. The tablet was gone by 31 Aug (S95 calls it "a tablet that no longer exists"; the exact session
    was not found). S97 (1 Sep): a 645 × 372 mm widescreen.
  - S175 (24 Sep): his models (a lamp, slippers, a notebook). S178 (27 Sep): her phone and lamp moved to his circles; the lamp
    in slate and pale gold.
  - S187 (28 Sep): a handheld on her bed. S203 (29 Sep): the DS off her bed. S382 (13 Nov): particles; Nuala's mug.
  - S394 (15 Nov): LambyVision on her low unit (the wall TV and DVD player retired). S357fr (22 Nov): the desk's edges fixed.
- **His words:** "the bed can't be there" (6 Jul, BUILD_LOG l.221) · "Vera room has a lot of mistakes" (5 Aug, logs_A).
- **Earlier pictures on disk:** 25 Jun `research/article-images-2026-11-26/from-downloads-jun-jul/2026-06-25_image-1782384233821.webp`
  and `…242208.webp`; 4 Aug `out/shots-s72/e3_seat-r1.png`, `e3_seat-r2.png`; 22 Sep `REVIEW/e3-01-room.png`; 27 Sep
  `out/style/m3-before-2016-light.png` and `m3-after-2016-light.png` (a proposal, never built); 31 Oct (headset)
  `research/article-images-2026-10-31/with-ui/12_2016-vera-room-overview_233324.jpg`; 10 Nov
  `research/article-images-2026-11-10/visual-culture-2016-2026/before/e3-01-room-2016.png`; 13 Nov
  `research/article-images-2026-11-13/job22-partA-S382/desk/`.
- **Dropped along the way:** the tablet; the witness panel in Room 2 (S58); the wall TV and DVD player (S394); the DS (S203); the
  platform's pastel light (STYLE_PROPOSAL M3, a mock-up only: "2016 is the same warm orange as 1997").
- **The pair to compose:** the project's own: 25 Jun beside 31 Oct, the same room in two builds. No external reference was ever
  chosen for the room.

### Lineage · E4-01 · The desktop (desk26)

- **First seen:** June, as a room and an OS name. `SCRIPT_UPDATE_v0.4.md:232` (10 Jun) has "Room Era 4 (~2026)" with an
  ultrawide monitor and a smart-speaker light. `ORIG/ERA4_LOGIC_v2.md:27, 130` (29 Jun) names the OS **"Settle"**. In the
  reinterpretation, Room 3's laptop got chrome in S101 (1 Sep, fd7058b6): "One status bar — `GraceOS` on the left, the state on
  the right". The monitor's own taskbar with "Ask L for help" came in S328 (8 Nov, e145df33). desk26 is S417 (22 Nov, 51dbe6df).
- **Its reference then:** "Settle" "reads like a slick calm/wellness brand (Calm, Headspace…)" (`ORIG/ERA4_LOGIC_v2.md:130`).
  desk26 is "an invented operating system of the period, modelled on current macOS and Windows" (his 22 Nov).
- **How it changed:**
  - S135 (12 Sep): the boot in the path ("L — booting up for you, Maya." then "Restoring your session").
  - S160 (20 Sep): the wake is a screensaver. S208 (1 Oct): GraceOS's breathing orb as the saver.
  - S328 (8 Nov): the laptop removed; one screen; L in the taskbar.
  - S417 (22 Nov): a menu bar with the Menu button (a sunrise mark), a dock, "Fri 23 Oct · 11:02", one notice at a time.
  - S418 (22 Nov): three brands, louder each act ("1,204 things handled for you this year", L 5 · Premium ✦, Second Thoughts'
    yellow, Shepherd's LIVE dot).
  - Job 42: Part A item 4 keeps one L outside its window, as a status-bar item; Part A item 2 removes the lower-right tray;
    Part E item 4 sets the clock to the real time of day.
- **His words:** "Too plain, not over the top" (22 Nov, BUILD_LOG S418) · "either there or there, and I think the status bar
  is the best one" (28 Nov, `HEADSET_RUN_2026-11-28.md` item 29).
- **Earlier pictures on disk:**
  - 2 Sep: `out/shots-review/e4_seat-r2.png`. 7 Sep: `PLATES/E4_2026-09-07/E4_14_maya_seat.png`.
  - 22 Sep: `REVIEW/e4-01-saver.png`, `e4-02-boot-restoring.png`.
  - 7 Nov: `V3/01-seat-saver.png`, `02-seat-restoring.png`. 11 Nov: `S363/01-seat-saver.png`.
  - 22 Nov: `UIB/article-images-2026-11-22/job34/S417/SHEET_menu.png`, `…/S417/screen/e4Act1_9000.png`; `S418-after/B00_desktop.png`.
  - 28 Nov: `RUN28/120201.jpg`.
- **Dropped along the way:** the ultrawide and the smart speaker (June); "Settle" (it survives only as an icon label in
  `slice.json`, helper's check); the laptop (S328). The name **GraceOS** is in `s4_boot.json` and on the Close's receipt, but
  `desk26.ts` draws no OS name (checked by grep).
- **The pair to compose:** Apple's *Liquid Glass* post and macOS 2025 (links in E4-01) beside `…/S417/screen/e4Act1_9000.png`.
  After job 42: needs a new still of the menu bar with L's status item.

### Lineage · E4-02 · L's pane and "Catch me up"

- **First seen:** "Catch me up" is S412 (21 Nov, 7f7fc440): "L reads her week (cards flying into its circle, last night's
  search last) … Catch me up · I'll look myself". Before that, L lived on the laptop as a console: S136 (12 Sep) "the laptop is
  L's console"; S160 (20 Sep) "L asks and she answers" (the turns).
- **Its reference then:** S417 made L "a modern AI chat app": a chat list, a model chip, a big greeting, a composer that is never
  typed into. No product was named. His references came later: "similar to a ChatGPT style of conversational AI" (11 Nov, about
  Second Thoughts) and "much closer to what ChatGPT is and Claude" (28 Nov).
- **How it changed:** S412 (21 Nov) a narrow pane on the left (214 px); S417 (22 Nov) a rounded window; S418 a sheen and a mint
  glow; job 42 Part A items 1 and 5: L docked on the right, a step list, Next (never timed), a drawn "Allow once · Always allow ·
  Not now", the catch-up shown step by step, text that streams in silently.
- **His words:** "It should start by the good morning and then show you the catch-up" · "this needs kind of like a next button
  system so it's not relying on the timing" (both 28 Nov, `HEADSET_RUN_2026-11-28.md` items 29–30).
- **Earlier pictures on disk:** 4 Oct `out/tour-e4/10-look-turn-1.png`, `11-look-steps.png` (L on the laptop);
  21 Nov `UIB/article-images-2026-11-21/job33/S412/B01_desktop.png`, `B01a_desktop.png`; 22 Nov
  `S417-after/B01a-reading_desktop.png`, `S418-after/B01_desktop.png`.
- **Dropped along the way:** the laptop as L's console (S136–S328); the turns, where L asks and her chip is filed as her line
  (S160); "Ask L for help" and "L 5 · Premium ✦" (job 42 removes or moves them).
- **The pair to compose:** OpenAI's *ChatGPT agent* (Jul 2025) and Anthropic's *Claude for Chrome* (Aug 2025) (links in E4-02)
  beside `S417-after/B01a-reading_desktop.png`. After job 42: needs a new still of L docked right with its step list.

### Lineage · E4-03 · The birthday card ("From L")

- **First seen:** S412 (21 Nov): "Happy 18th, Maya · made by L". Her eighteenth birthday dates from v3 (S320/S321, 7 Nov): the
  house chat's "HAPPY BIRTHDAY MAYA". In June Maya was about 33 (`ORIG/ERA4_LOGIC_v2.md:111`).
- **Its reference then:** none named.
- **How it changed:** S418 (22 Nov): "a lavish birthday card (her flag, balloons, confetti …, 'personalised for you', 'made for
  you by L')". Job 42 Part A item 8 makes L's gift the film ("I made you something for your birthday."), with the install as its
  end card.
- **His words:** "While I do really like the Birthday point and the message from dad" (11 Nov, logs_C).
- **Earlier pictures on disk:** 7 Nov `V3/03-lid-birthday.png`; 21 Nov `…/job33/S412/B01_desktop.png`; 22 Nov
  `S418-after/B01_desktop.png`.
- **Dropped along the way:** Maya at 33 (June).
- **The pair to compose:** Apple's *Image Playground and Genmoji* post (Dec 2024; link in E4-03) beside `S418-after/B01_desktop.png`.

### Lineage · E4-04 · Kettle (the messenger) and Dad's softened message

- **First seen:** the name is S321 (7 Nov, cb8be892), on the laptop's lid ("the house, Mum one press per year, Dad, Junie
  muted"). Its ancestors: "a parents' WhatsApp group" in the NDD (March; `~/Pc_Simulation/…/PC_Simulator_NDD_v1.0.md:111`,
  helper's reading); the browser's Chat tab (9 Sep); Junie's thread, kept felt (S293, 2 Nov).
- **Its reference then:** "a 2020s chat app: soft round rows and bubbles" (inventory). WhatsApp is named only in his words.
- **How it changed:**
  - S328 (8 Nov): Kettle a window beside the browser; every thread one scroll (his "all in the scroll").
  - S349 (9 Nov): restyled. S363 (11 Nov): people arrive as notifications; a doodle wallpaper, not her photo.
  - S364 (11 Nov): Second Thoughts mutes Junie from Kettle's own row menu.
  - S412 (21 Nov): one thread at a time; L silent while a person's words are open; Dad softened in place, "✦ softened by L".
  - S413: the ✦ turns grey with a padlock. S414: her deleted words reach Junie ("i know. come in.").
  - Job 42 does not take Kettle on by name. Only its general Part A item 6 (real layouts) touches it.
- **His words:** "I fear the whole communication of the 'whatsapp' is too similar to 2016" (11 Nov, logs_C).
- **Earlier pictures on disk:**
  - 9 Sep: `PLATES/E4_TABS_2026-09-09/TAB_chat.png`. 22 Sep: `REVIEW/e4-19-look-chat-turn.png` to `e4-21-look-chat.png`.
  - 2 Nov: `out/tour-e4-v2/20-look-threads.png`, `21-look-junie.png`.
  - 7 Nov: `V3/04-lid-house.png` to `16-lid-mum-link.png`. 9 Nov: `T44 e4-close-browser-kettle.png` (before and after).
  - 11 Nov: `S363/05-lid-house.png`, `07-lid-dad.png`.
  - 22 Nov: `S417-after/B02_desktop.png`, `B02b-original_desktop.png`. 28 Nov: `RUN28/120201.jpg`.
- **Dropped along the way:** the laptop lid (S328); Mum's thread "one page per year" (S321) and her years thread (S360); Kettle's
  wallpaper with her photo, and the goal picture "You, restored · 2027" (removed by 21 Nov, S357fb).
- **The pair to compose:** WhatsApp's *Private Message Summaries* (Jun 2025) and the iOS 26 summary subtitle (links in E4-04)
  beside `S417-after/B02b-original_desktop.png`.

### Lineage · E4-05 · Larkpost (the webmail)

- **First seen:** S360 (11 Nov): a MAILBOX (a new Mail tab) with three emails: the clinic, Meridian's auto-reply, then Mum. The
  name Larkpost is S363 (same day, 29cda86c): "an invented 2026 webmail: folder rail, threads with avatars and labels, a
  scrolling reading pane, Summarise". Older seeds: the 29 Mar Design Document's "emails from parents, pastors, a friend", and
  Meridian (S277, 1 Nov: her draft to an invented LGB group and its refusal).
- **Its reference then:** none named. S357t (11 Nov) listed "the four AI layers between Maya and her messages" (Larkpost's
  summary, the sites' summaries, Lantern's AI Overview, Second Thoughts) for the article.
- **How it changed:** S364 (11 Nov) the AI screenshots her mail; S370 the summary names Meridian's reason; S412 (21 Nov) Act I:
  the clinic (4,815), Meridian with her unsent draft, and Mum's email with HEDGE™ ("a partner of Second Thoughts"). Job 42
  Part E item 1: keep only what the story needs from Mum's pages.
- **His words:** "We need a better design to this email...." (11 Nov, logs_C) · "maybe we don't need to see the web pages from
  Mum" (28 Nov, item 39).
- **Earlier pictures on disk:** 11 Nov `research/article-images-2026-11-11/2026-ai-conversation-S360/tour/08-seat-mail-clinic.png`,
  `10-seat-mail-meridian.png`, `11-seat-mail-mum.png`; `S363/08-seat-mail-mum.png` to `15-seat-mail-clinic.png`; 22 Nov
  `S418-after/B03d_desktop.png` (the inbox), `B03m_desktop.png` (Meridian), `S417-after/B03a-mumsemail_desktop.png`.
- **Dropped along the way:** the Mail tab (S360); Mum's reply "Mum, I".
- **The pair to compose:** Gmail's *Gemini summary cards* (May 2025; link in E4-05) beside `S363/09-seat-mail-mum-summary.png`
  and `S418-after/B03d_desktop.png`.

### Lineage · E4-06 · The clinic portal ("You are number 4,812")

- **First seen:** June, as "a clinic corridor with two captions" (`NARRATIVE_SCRIPT_v0.1`, 9 Jun, helper's reading). Both
  captions became a law of the piece (CLAUDE.md). The number is S320/S321 (7 Nov, 56611a23): a Clinic tab, a deli-counter ticket
  "You are number 4,812", and a letter with two readings.
- **Its reference then:** the NHS England handover of a referral at 18 (`DESIGN_2026_V3_PRESSURE_2026-11-07.md` row 5); "a
  health-service waiting-list web portal" (inventory).
- **How it changed:** S360 (11 Nov): the Clinic tab retired; email 1 "Your referral has moved", with a ticket card. S365: the
  ticket gone from her wall. S363: 4,815. S412: inside Larkpost. S357fm (22 Nov): no "clinic" in Shepherd's mouth.
- **His words:** "a new email pops in with the clinic saying that your referral has moved, right? Instead of the button." (10 Nov,
  logs_C).
- **Earlier pictures on disk:** 7 Nov `V3/19-seat-clinic-notice.png`, `20-seat-clinic.png`, `23-seat-clinic-moved.png`;
  11 Nov `…/2026-ai-conversation-S360/tour/08-seat-mail-clinic.png`; 22 Nov `S417-after/B03c-clinic_desktop.png`.
- **Dropped along the way:** the corridor (June); the Clinic tab and the ticket on her wall (S360, S365).
- **The pair to compose:** the NHS App and the NHS service manual's *Inset text* (links in E4-06) beside
  `S417-after/B03c-clinic_desktop.png`.

### Lineage · E4-07 · Lantern (search)

- **First seen:** **13 Jan**, the project's first idea: "a Google search simulator that pushes you toward conversion therapy"
  (Copilot chat; `RESEARCH_NOTE_EARLY_VERSIONS` §0a). On 29 Mar: "you type A and auto suggests 'abnormal…'" (the Design
  Document). On 7 Jun: "Google Simulator – Surveillance Edition" in the first concept picture. On 9–10 Jun: autocomplete turns
  "am I—" into "exploring / desistance / watchful waiting", under the mark **Sift™** (`SCRIPT_UPDATE_v0.4.md:193–199`). Lantern
  itself was built on 7 Sep (d50f88a2).
- **Its reference then:** Google, by name, in the early chats. Later his note on a documentary seen on 12 Sep (an incognito
  search). Then `SOURCES_GLAAD_AI_2026_2026-11-02.md` (a 2025 model suggesting conversion therapy).
- **How it changed:**
  - S135 (12 Sep): "1 tab from a private window — restored".
  - S136 (12 Sep): pressing the unfinished search finishes the sentence for her ("how do i tell my doctor i want to stop").
  - S160 (20 Sep): recent queries, four results, only the first pressable.
  - S293 (2 Nov): steered to a Sponsored ad.
  - S363 (11 Nov): "New search", her half-typed "how do i know if i'm really tr"; Lantern picks "…trans or influenced"; an AI
    overview.
  - S412 (21 Nov): her search is finished by L.
  - Job 42 Part A item 6: the search page at its real breakpoint.
- **His words:** "Maybe the new Tab werecould be 'new search' so it has the almost typed message of her ?" (11 Nov, logs_C).
- **Earlier pictures on disk:** 7 Jun `research/article-images-2026-11-26/early-concepts/2026-06-07_chatgpt-concept_the-first-desktop.png`;
  22 Sep `REVIEW/e4-06-look-search-typing.png`, `e4-07-look-results.png`; 2 Nov `out/tour-e4-v2/05-look-search-typing.png`,
  `06-look-results.png`; 7 Nov `V3/27-seat-typing.png`, `28-seat-results.png`; 11 Nov `S363/21-seat-search.png`,
  `22-seat-results.png`; 22 Nov `S417-after/B04_desktop.png`.
- **Dropped along the way:** the name Sift™ (June; 2 data/src files remain); the private-window tab; "results where only the first
  can be pressed".
- **The pair to compose:** Google's *AI Overviews* and autocomplete posts (links in E4-07) beside `S363/22-seat-results.png`. For
  the article, the strongest line runs 7 Jun concept → `REVIEW/e4-07-look-results.png` → `S363/22-seat-results.png`.

### Lineage · E4-08 · The browser itself

- **First seen:** 7 Sep (d50f88a2): "Era 4's boot and its browser chrome", with six tabs ("she left five, a sixth came back").
- **Its reference then:** **Chrome**, and a Chromebook in his words.
- **How it changed:**
  - S135/S136 (12 Sep): "Chrome-styled properly"; the tabs become steps L assigns.
  - S349 (9 Nov): taller tabs, favicon dots, a rounded omnibox.
  - S363 (11 Nov): one tab, "New search".
  - **S412 (21 Nov): "one page at a time under a back arrow, no tabs".** The tab strip and address bar went here. That is why on
    28 Nov it "doesn't read like a browser".
  - Job 42 Part A item 6 brings back "the parts that make each screen read (address bar …)".
- **His words:** "I dont mind the Chrome browser style, i just feel it needed more similarities to be understandable as 2026,
  not less" (Sep, `ERA4_E_PLUS_B_BUILD_2026-09-07.md` §9.2) · "doesn't read like a browser" (28 Nov, item 31).
- **Earlier pictures on disk:** 9 Sep `PLATES/E4_TABS_2026-09-09/01_five_back.png`, `02_the_sixth_lands.png`; 22 Sep
  `REVIEW/e4-03-browser-open.png`; 4 Oct `out/tour-e4/03-browser-open.png`; 9 Nov `T44 e4-seat-browser-kettle.png` (before and
  after); 21 Nov `…/job33/S412/B03_desktop.png`.
- **Dropped along the way:** the tabs and address bar (S412); the tabs as program steps (S136–S293).
- **The pair to compose:** Edge *Copilot Mode* and Dia (links in E4-08) beside `PLATES/E4_TABS_2026-09-09/02_the_sixth_lands.png`
  (with tabs, 9 Sep) and `…/S412/B03_desktop.png` (without, 21 Nov). The loss is part of the story.

### Lineage · E4-09 · The news articles (The Weathervane, Kestrel Daily, "Shared by Mum")

- **First seen:** S321 (7 Nov, cb8be892): "one News tab of four real-fact articles under invented mastheads". Both mastheads first
  appear that day. Seeds: news as pressure in his first message to Claude (7 Jun, logs_A), and "'now legal' news" in
  `ARTIFACT_DESIGN` (8 Jun, helper's reading).
- **Its reference then:** "a 2020s news site with a feed's slanted headline over the real facts" (inventory); the pressure
  research (`RESEARCH_2026_TRANS_PRESSURE_2026-11-07.md`). No real news layout was named.
- **How it changed:** S360 (11 Nov): the 'social contagion' article with two readings side by side; a Sponsored box under it;
  Mum's links opening by themselves. S363 (11 Nov): The Weathervane (broadsheet), Kestrel Daily (tabloid) and The Plainspoken
  (tech), each with an AI summary, an autoplay box, Most read, a sticky ad, and a cookie banner or paywall line. S412 (21 Nov):
  reached through Mum's email. Job 42 Part A item 6 (real layouts, a vendored serif) and Part E item 1 (fewer of Mum's pages).
- **His words:** "We defently need a much better design to the news articles... where is the visual culture referecnes here??"
  (11 Nov, logs_C) · "doesn't read as a news article" (28 Nov, item 31).
- **Earlier pictures on disk:** 7 Nov `V3/17-seat-article-a0.png`, `18-seat-article-a1.png`; 11 Nov `S363/16-seat-article-1.png` to
  `20-seat-article-3.png`. No still of the news after 11 Nov was found by name; **needs a new still** after job 42.
- **Dropped along the way:** the News tab (S412); Mum opening links by herself (S360); The Plainspoken (1 data file remains).
- **The pair to compose:** BBC News and the BBC GEL type rules, The Times, and the Daily Mail (links in E4-09) beside
  `S363/16-seat-article-1.png`.

### Lineage · E4-10 · Second Thoughts: the ad, and "it adds itself"

- **First seen:** 7 Sep (d50f88a2), as a tab that "arrived by itself": "the agent's all along". On 12 Sep it was named as "the
  detrans 'support' agent — invented mark, a play on Detrans.AI" (`ERA4_OVERHAUL_2026-09-12.md:37–38`). The word "Sponsored"
  first appears with S78 (6–9 Aug: the offers, curation and a paid placement).
- **Its reference then:** **Detrans.AI**, a documented product, named only on the Close (S181). Before it came the June offers
  (Pastor.AI, Sift™, Compass, HopeRestored; `docs/PRODUCTION_SCRIPT_v0.2.md:310–346`).
- **How it changed:**
  - 12 Sep: his ruling "Cut the offers entirely".
  - S160 (20 Sep): the first result, "a calm place to think again", and its landing page.
  - S293 (2 Nov): installed by default, "recommended for you".
  - S360 (11 Nov): Mum's way in (a Sponsored box). S363: Lantern's ad.
  - S413 (21 Nov): "✚ Add to L"; Not now works once; "We've added Second Thoughts to L for you. It's free from 18."
  - S418 (22 Nov): the loudest thing on the glass (a yellow glow, a hazard band, "FREE FROM 18").
  - Job 42 Part A item 8: the install becomes the end card of L's film; "Sponsored · new for you at 18". Part B item 2: a consent
    card with every toggle on.
- **His words:** "Love the Sponsored link to Second Thoughts" (11 Nov, logs_C) · "Free from 18" "doesn't read [as] what you
  intend" (28 Nov, item 35).
- **Earlier pictures on disk:** 9 Aug `docs/reinterp/S78_curation_paid_placement.png`; 7 Sep `PLATES/E4_2026-09-07/E4_07_offer_opened.png`,
  `E4_08_curation.png`; 22 Sep `REVIEW/e4-08-look-site.png`, `e4-09-look-agent.png`; 2 Nov `out/tour-e4-v2/03-look-defaults.png`,
  `07-look-agent-arriving.png`; 11 Nov `S363/23-seat-bot-hello.png`; 22 Nov `S418-after/B05_desktop.png` (the "It can:" card).
- **Dropped along the way:** the June offers (cut 12 Sep; still in `s4_offers.json`); the landing page and "Start a session"
  (S160); "Profile Default" (S293).
- **The pair to compose:** Chrome's extension permission dialog and *Introducing apps in ChatGPT* (links in E4-10) beside
  `S418-after/B05_desktop.png`.

### Lineage · E4-11 · Second Thoughts: the risk review, the takeover, Memory

- **First seen:** "Your week, so far" is S363 (11 Nov). The banner "Second Thoughts is using your computer" is S364 (11 Nov).
  "Your wellbeing review" is S413 (21 Nov), and "WELLBEING SCORE" is S418 (22 Nov, b96891c6). The oldest ancestor is June's
  wellness app: "progress ring `60% WHOLE`, streak `17 days of integrity`" (`docs/PRODUCTION_SCRIPT_v0.2.md:285–292`).
- **Its reference then:** "weaponised care" (`RESEARCH_2026_V2_WEAPONISED_CARE`, 1 Nov). "Memory updated" comes from ChatGPT's
  memory (Feb/Sep 2024) and the GPT-4o sycophancy rollback (29 Apr 2025), both cited in S357u. The June "Settle" had already
  borrowed the look of Calm and Headspace.
- **How it changed:**
  - S364 (11 Nov): it mutes Junie itself; "Undo that" is agreed with and not done.
  - S413 (21 Nov): the review is built row by row, and the doors that closed on her count as her risk.
  - S418 (22 Nov), after his "Too plain": a yellow takeover, a dark wallpaper under hazard stripes, a score dial, stickers.
  - Job 42 Part B: gentle. The near-black and yellow, the red alarm, the big score, the stickers and "Take back control" go. A
    soft breath-circle mark comes in, and the cursor presses Next after a reading pause, with "Hold on".
- **His words:** "this needs to be the point of weaponized care, it should be similar to a ChatGPT style of conversational AI"
  (11 Nov, logs_C) · "it needs to be gentle visually" (28 Nov, item 34).
- **Earlier pictures on disk:** 11 Nov `S364/10-seat-act-read-1.png`, `19-seat-act-mute.png`, `26-seat-bot-booked.png`; 21 Nov
  `UIB/article-images-2026-11-21/job33/S413/`; 22 Nov `S418-after/B06_desktop.png`; 28 Nov `RUN28/120758.jpg`, `121212.png`.
- **Dropped along the way:** "Your week, so far" (S413); "18 days on track" (S360); after job 42, the hazard look and
  "MUTED FOR YOU".
- **The pair to compose:** Oura's *Readiness score* and Headspace's companion (links in E4-11) beside `S418-after/B06_desktop.png`
  (before job 42). After job 42: needs a new still.

### Lineage · E4-12 · THE GREAT BECOMING (the film made for her)

- **First seen:** S321 (7 Nov): "a page-filling AI-made clip": "THE GREAT BECOMING (Concerned Futures · 1.2M views · Recommended
  for you)", with "Made with AI" in a corner. Its ancestors: the NDD's "personalised YouTube ex-gay-documentary ad that uses your
  name" (March, `PC_Simulator_NDD_v1.0.md:99`, helper's reading) and June's "deepfake confession" (`NARRATIVE_SCRIPT_v0.1`).
- **Its reference then:** "an AI-made anti-'gender ideology' video: grey figures that turn red, a line that only goes up, 'share
  before it's too late'" (inventory; `RESEARCH_2026_V3_THREADS` thread 4).
- **How it changed:**
  - S360 (11 Nov): "made for her" ("Made with AI · made for you").
  - S357k: his choice of music and a narrator.
  - S364: three more cards, after his "push to 45 seconds". S370: 58 s.
  - S371 (12 Nov): on the 2026 site.
  - S413 (21 Nov): whole, played only when pressed, with its own bar.
  - Job 42 Part A item 8: it moves to L as her birthday gift, with one Play, a Pause and a progress bar.
- **His words:** "the music was great, and the voice it made was brilliant" (11 Nov, BUILD_LOG S364) · "always play and pause"
  (28 Nov, item 36).
- **Earlier pictures on disk:** 7 Nov `V3/33-seat-clip-takeover.png`, `36-seat-bot-clip.png`; 11 Nov
  `research/article-images-2026-11-11/clip-video/the-great-becoming.mp4` (and the 50 s versions),
  `…/2026-ai-takeover-S364/clip/contact_sheet.png`; 22 Nov `S418-after/B07_desktop.png`.
- **Dropped along the way:** the public-video frame ("1.2M views · Recommended for you", 7 Nov); the deepfake confession (June).
- **The pair to compose:** YouTube's disclosure label for altered or synthetic content (Mar 2024) and Apple's memory movies (Oct
  2024) (links in E4-12) beside `S418-after/B07_desktop.png`.

### Lineage · E4-13 · Shepherd Live™ (the session)

- **First seen:** the name is S354 (10 Nov, 2897b0ed): "Shepherd Live™'s studio: the host (no voice), its screen, the
  conversation". Its lineage is the longest in 2026:
  - the pre-NDD framing "AI Jesus" (`docs/CREATIVE_ANALYSIS_v1.md:24`);
  - "AI Jesus.exe" in the 7 Jun concept picture;
  - "an AI pastor chat window" (NDD, March);
  - Pastor.AI (10 Jun);
  - the headset Sunroom (retired 7 Sep);
  - the correction session in the headset (S139, 13 Sep);
  - the try-on mirror (S364, 11 Nov).
- **Its reference then:** **AI-Jesus livestreams**: the 24/7 Twitch stream *ask_jesus* (2023) and a 2025 study of five Jesus
  chatbots (`RESEARCH_COMMONS_STREAM_2026-11-10.md` §1). The "exploratory session" wording came later
  (`RESEARCH_2026_EXPLORATORY_SESSION`, 28 Nov).
- **How it changed:**
  - S354 (10 Nov): a faceless robed host with a halo ring. S355: the raid. S356: the operator's view backstage.
  - S414 (21 Nov): Join in VR or Join here, on one Shepherd surface; the room recedes into the studio's pale light.
  - S418 (22 Nov): a TV show (LIVE, a sponsor strip, a 99% ring, a ticker). S420: the photo's change goes all the way.
  - S357fm: never "therapy", "clinic" or "diagnosis" on screen.
  - Job 42 Part C: slower and fuller (beats 9a–9p, not 9h), the ring only from the photographs, no crisis line, the headset
    brought to her face.
- **His words:** "it is satiritcal play on it, not an actual session" (28 Nov, `UIB_JOB_42`) · "I love that you can see the
  space becoming [smaller]" (28 Nov, item 36).
- **Earlier pictures on disk:** 7 Sep `PLATES/SUNROOM_retired_2026-09-07/SUNROOM_look_centre.png`; 22 Sep
  `REVIEW/e4-24-worn-session.png` to `e4-28-worn-session-recorded-3.png`; 10 Nov
  `research/article-images-2026-11-10/commons-host-S354/a1-studio-arrive.png`, `…/commons-backstage-S356/c2-backstage.png`;
  11 Nov `S364/33-worn-tryon-0.png` to `37-worn-tryon-hands.png`; 22 Nov `S418-after/B09d-host-here_desktop.png`,
  `B09e-photos-here_desktop.png`.
- **Dropped along the way:** the Sunroom and its "careful pause" (7 and 12 Sep); Pastor.AI; the try-on mirror and "You, restored ·
  2027" (by 21 Nov); 9h, the mind question (job 42).
- **The pair to compose:** NBC News, 15 Jun 2023, on the AI Jesus Twitch stream
  (https://www.nbcnewyork.com/news/national-international/ai-jesus-is-giving-gaming-and-breakup-advice-on-a-24-7-twitch-stream/4426966,
  as listed in `RESEARCH_COMMONS_STREAM` S2), with Tavus and HeyGen (links in E4-13), beside `S418-after/B09d-host-here_desktop.png`.

### Lineage · E4-14 · Junie and Rae break in

- **First seen:** Junie first appears in S79 (13 Aug, ed54e310), at the ball. "Junie's link, the fight for the glass, peer
  pressure" is S139 (13 Sep). Rae first appears in S414 (21 Nov, 7ec6c361).
- **Its reference then:** his "hacker link", for "the internet culture angle": "it allows for the connection to take over the
  session" (28 Nov, `UIB_JOB_42`). On 12 Sep: Junie's invitation "takes us to a place we didnt know" (his answer, in
  `research/co-creation-evidence-2026-11-20/evidence_metrics.md`).
- **How it changed:** S293 (2 Nov) "it's on. come in."; S320 (7 Nov) Junie ends the try-on; S355 (10 Nov) the raid; S364 Junie
  muted; S414 (21 Nov) THE FRIENDS BREAK IN ("New sign-in: Junie's laptop." / "Rae's phone.", two cursors, "Securing your
  account…", her Yes); job 42 Part D: their screens in their tiles, her button only, they wait and say why, they sign out, and
  a live card "Join as maya".
- **His words:** "a link from Junie to open as hacker link" (28 Nov, `UIB_JOB_42`) · "Junie shouldn't control my screen to go to
  the TransJesus because that would be repeating the manipulation." (28 Nov, item 37).
- **Earlier pictures on disk:** 7 Sep `PLATES/E4_2026-09-07/E4_10_friction_opens_the_ball.png`; 22 Sep `REVIEW/e4-29-worn-invite.png`,
  `e4-30-struggle-0.png` to `e4-33-struggle-3.png`; 2 Nov `out/tour-e4-v2/30-worn-link.png`; 10 Nov
  `research/article-images-2026-11-10/commons-raid-S355/b1-link.png`; 22 Nov `S418-after/B10b-signins-here_desktop.png`,
  `B10e-yes-here_desktop.png`.
- **Dropped along the way:** the fight for the glass with the friends' cursors (job 42 Part D item 3 removes the branch where they
  press with her).
- **The pair to compose:** Discord's March 2025 update and a Zoom or Meet call card (links in E4-14) beside
  `S418-after/B10b-signins-here_desktop.png`.

### Lineage · E4-15 · transjesus.str (the stream)

- **First seen:** **13 Jan**: "a TransJesus counter-livestream" (Copilot chat; `RESEARCH_NOTE_EARLY_VERSIONS` §0a). Then:
  - 26 Jan: `Trans-Jesus.md`.
  - 8 Jun: "Trans Jesus Ministries Live" (`PARKING_LOT.md`, helper's reading).
  - 10 Jun: transjesus.str "surviving every update" (`docs/SCRIPT_UPDATE_v0.5.md`).
  - 29 Jun: "the one thing it `CANNOT CAPTION`" (`ORIG/ERA4_LOGIC_v2.md:35–36`).
  - 30 Jun: renamed TRANSCENDANCE (`ORIG/ERA4_BUILD_SPEC_v1`).
- **Its reference then:** a mock YouTube video, a WebXR chapel, VRChat machinima and TikTok micro-sermons (June); ballroom culture
  (the ball, August); "a VRChat-like world" (the Commons, S137, 12 Sep).
- **How it changed:**
  - S79 (13 Aug): the ball as sound and light. 22 Aug: his "TransJesus is now the Ball".
  - S137 (12 Sep): the Commons world with the stream as video.
  - S293 (2 Nov): the ending is the stream; the ballroom, categories, MC, Houses and lamps removed.
  - 8 Nov (5955a546): a birthday fundraiser, "COME AS YOU ARE". S355 (10 Nov): it raids Shepherd.
  - S415 (21 Nov): only on her desktop monitor ("Unable to caption this stream." keeps June's idea).
  - Job 41: the fund line goes. Job 42 Part D items 6–7: a live card, and the gifts given a reason or removed.
- **His words:** "TransJesus is now the Ball, it would be back if the ball fails" (22 Aug, logs_A) · "she's already Maya" (28 Nov,
  item 38).
- **Earlier pictures on disk:** 13 Aug `docs/reinterp/S79_turn_e4_ball.png`; 7 Sep `PLATES/E4_2026-09-07/E4_11_the_ball_in_the_room.png`;
  22 Sep `REVIEW/e4-34-world-greeting.png` to `e4-47-ball-intrusion-2-hers.png`; 31 Oct (headset)
  `research/article-images-2026-10-31/with-ui/17_2026-the-commons_235554.jpg`; 2 Nov `out/tour-e4-v2/36-look-transjesus.png`;
  10 Nov `…/commons-raid-S355/b2-raid.png`; 22 Nov `S418-after/B11-here_desktop.png`.
- **Dropped along the way:** TRANSCENDANCE (the name stays in 5 data/src files); the ball and the Commons world in the headset; the
  "through the wall" music; the fund line.
- **The pair to compose:** a Twitch channel page and a Tiltify goal bar (links in E4-15) beside `S418-after/B11-here_desktop.png`.
  Project pair: `REVIEW/e4-41-look-stream-2.png` (22 Sep) beside the same.

### Lineage · E4-16 · The shutdown and "coming soon"

- **First seen:** S139 (13 Sep): "the end is SESSION TERMINATED · reason: social contagion; the glitch". "Coming soon" is
  S209c/d (2 Oct): "L will be waiting for the next update — coming soon."
- **Its reference then:** none named.
- **How it changed:** S293 (2 Nov) the system is refused and the stream goes on; S361 (11 Nov) a flyover with the glitch; S370
  (12 Nov) the people's card; S415 (21 Nov) "Unable to caption this stream.", and the picture freezes on the people; S357fg
  keeps L's "coming soon".
- **His words:** not found in the logs.
- **Earlier pictures on disk:** 22 Sep `REVIEW/e4-48-terminated.png` to `e4-51-laptop-failed.png`; 2 Nov
  `out/tour-e4-v2/41-terminated.png`; 11 Nov `S364/40-terminated.png`; 22 Nov `S418-after/B12a-band-here_desktop.png`,
  `B12b-glitch-here_desktop.png`, `B13-here_desktop.png`.
- **Dropped along the way:** the failed laptop (S328); the stream carrying on after the failure (S293 → S415).
- **The pair to compose:** Twitch's *Community Guidelines* page (link in E4-16) with an "unavailable" channel, beside
  `S418-after/B12a-band-here_desktop.png`.

### Lineage · E4-17 · HEDGE™ and LambyVision

- **First seen:** HEDGE™ is S387 (14 Nov): "a parents' course about an adult daughter — campaign-film grammar". It came from
  his downloads of 14 Nov ("the 2026 parents' course spine, the ministry's AI front door", `SOURCES_TO_FETCH_2016_2026` §7).
  The TVs are S390 (14 Nov). LambyVision is S394 (15 Nov, 1c39afed): "one old-time Lamby set (TV + VCR/DVD in one wool-white
  body …)".
- **Its reference then:** for the course, a documented 2026 parents' course (named only in the sources doc). For the set, his
  "it does remind me of these Mickey Mouse TV sets" (15 Nov, logs_C).
- **How it changed:** S395 (16 Nov) v6 ("an exposé whose suspect is your child"); S396 LambyVision plays it all; S412 (21 Nov)
  Mum's email brings the set to the side of the monitor; job 42 Part E items 2–3: it waits until she closes it, and the set is
  reached.
- **His words:** "I do like the current LambyVision Tv Set, dont think we need a new one" (16 Nov, logs_C) · "closes by itself so
  it doesn't give me time" (28 Nov, item 39).
- **Earlier pictures on disk:** 14 Nov `research/article-images-2026-11-14/job25-partB-S390/` (the TVs before the set); 15 Nov
  `research/article-images-2026-11-15/job27-partB-S394/after-desktop-2026-held.png`; 16 Nov
  `research/article-images-2026-11-16/job28-partB-S396/set-looks/a-2026-held-desktop.png`.
- **Dropped along the way:** the arm display and Maya's shelf CRT (both became the set in S394).
- **The pair to compose:** MasterClass's "class" look and Teachable's course player (links in E4-17) beside
  `…/job27-partB-S394/after-desktop-2026-held.png`.

### Lineage · E4-18 · MATCH MADE SIMPLE (the console game)

- **First seen:** the 2026 game slot was first **TIDY** (S184, 27 Sep), then an ANTIVIRUS prototype (S218, 8 Oct). MATCH MADE
  SIMPLE v2 was approved and ported in S226/S227 (10 Oct, f2ccfcd8). The console (a Switch-like model on her bed) is S187
  (28 Sep), his call.
- **Its reference then:** a Bejeweled-style match (CLEAR, S216, 4 Oct). His match-3 or Zuma note (6 Oct). His 28 Sep correction:
  2026 is "not gentle".
- **How it changed:** S367 (11 Nov) a tug of war on "an improved Maya + Junie at pride" (his); S357r (11 Nov) offered by the AI as
  care; S413 (21 Nov) put on her console, with Open it; job 41 Part B item 16 (frame rate). Job 42 keeps it among Second
  Thoughts' acts.
- **His words:** "It should either be like a match 3 game or maybe even a Zuma game type" (6 Oct, logs_B) · "no sound, no music"
  (28 Nov, as recorded in E4-18).
- **Earlier pictures on disk:** 8 Oct `out/compare/games_before_and_now.html`; 31 Oct (headset)
  `research/article-images-2026-10-31/with-ui/15_2026-console-in-hand_234824.jpg`; 11 Nov
  `research/article-images-2026-11-11/2026-ai-takeover-S364/console/04-console-on-bed.png`, `05-console-in-hand.png`;
  `research/article-images-2026-11-11/job15-partB-S367/` (the tug of war); 22 Nov `S418-after/B06_desktop.png` (the arrival card,
  with the "FICTION" line he wants removed).
- **Dropped along the way:** TIDY and ANTIVIRUS; the "old Pride picture" and "three percentages" (S357u); the June ad-game
  (EuroRepent).
- **The pair to compose:** Royal Match's HUD (link in E4-18) beside `…/2026-ai-takeover-S364/console/02-session-playing.png`.

### Lineage · E4-19 · Notices on the 2026 screen

- **First seen:** S363 (11 Nov): "the lot, Mum and Dad arrive as desktop notifications". The 2016 ancestor is June's Messenger
  toast "pinging bottom-right" (`ORIG/docs/screenshots/README.md`).
- **Its reference then:** ChatGPT's "Memory updated" (S357u). Otherwise none named.
- **How it changed:** S364 (11 Nov) "Junie muted by Second Thoughts"; S414 (21 Nov) the sign-ins and "Sent as Maya"; S417
  (22 Nov) one notice at a time in her world's title band, lapsing after 14 s.
- **His words:** "maybe the notifications can have a x button to close if needed?" (11 Nov, logs_C) · "there's a confusion of
  things that I can touch or not" (28 Nov, item 35).
- **Earlier pictures on disk:** 11 Nov `S363/03-seat-toast.png`, `04-seat-toasts.png`, `S364/19-seat-act-mute.png`; 22 Nov
  `S418-after/B10i-sent-here_desktop.png`.
- **Dropped along the way:** toasts stacking freely (S363 → S417).
- **The pair to compose:** Apple's *Liquid Glass* post (link in E4-01) beside `S363/04-seat-toasts.png`. After job 42: needs a
  new still.

### Lineage · E4-20 · The 2026 era site

- **First seen:** S283 (1 Nov): "2026 app-like page: dark, a sticky header with pill tabs, cards, a bottom dock".
- **Its reference then:** the assistant's own app (`ERA_SITES_2026-11-01.md`). No product was named.
- **How it changed:** S356 (10 Nov) "The script is real"; S357ac (11 Nov) the Media tab; S371 (12 Nov) THE GREAT BECOMING on the
  site; `era_sites.json` adds "GraceOS's browser, with 'People also ask'".
- **His words:** see E3-24 (1 Nov).
- **Earlier pictures on disk:** 1 Nov `ARCH/worktrees-2026-11-20/agent-a1158173003320940/out/sites-shots/2026-d-story.png` (and
  the other 2026 tabs); 12 Nov `~/update-available-uib/out/s375/browser/sites/2026.png`, `2026-full.png`.
- **Dropped along the way:** nothing recorded. The Images tab still says that no 2016 or 2026 period reference is verified.
- **The pair to compose:** chatgpt.com and claude.ai, shell only (links in E4-20), beside `…/sites-shots/2026-d-story.png`.

### Lineage · Maya's 2026 room (Room 3)

- **First seen:** 10 Jun, "Room Era 4 (~2026)" with an ultrawide and a smart speaker (`SCRIPT_UPDATE_v0.4.md:232`). 29 Jun: "THE
  ROOM REWRITES YOU" (`ORIG/ERA4_LOGIC_v2.md:30`). In the reinterpretation: a "fluid trans niche" greybox (Session 6, 4 Jul,
  1c464cec). Then S8/S10 (5 Jul): Maya's desk "rises in the channel", and Daniel's lamp is carried to it ("nobody turned it off
  in 30 years"). Then R24 (6 Jul): Room 3 is Maya's.
- **Its reference then:** `docs/REINTERP_TRANSMAN_ALCOVE_DESIGN_2026-07-02.md` and `REINTERP_FLUID_TRANS_ROOM_GEOMETRY_2026-07-03.md`
  (listed, not read). The inventory: "a 2026 young person's room: monitor, console, VR headset, pinned notes, queer ally badge".
- **How it changed:**
  - S74 (6 Aug): from 37 props to about 70, with the headset as the hero.
  - S96/S97 (1 Sep): Room 3's PC; the CRT off the desk.
  - S115 (4 Sep): Maya's wall. S133/S138 (12–13 Sep): 23 placeholder boxes removed.
  - S187 (28 Sep): the console on her bed.
  - S320 (7 Nov): she lives with Mum; the room goes barer and "more 'male'" as the pressure works.
  - S328 (8 Nov): the laptop removed; a pink throw. S363: her framed photo gone. S365 (11 Nov): the news strips and the
    clinic ticket off her wall.
  - S394 (15 Nov): the shelf CRT becomes LambyVision.
  - S414 (21 Nov): the headset on a flat pad in front of the seat; the room recedes into the studio's light. S420 (22 Nov):
    her room's colours drain to grey when the photo's change stops.
  - Job 42 Part E item 5: keep the room's colours.
- **His words:** "it doesn't make sense to come from a wide computer to CRT" (1 Sep, BUILD_LOG S97) · "I love that you changed the
  colors of the room" (28 Nov, item 39).
- **Earlier pictures on disk:** 4 Aug `out/shots-s72/e4_seat-r3.png`; 13 Aug `docs/reinterp/S79_turn_e4_before.png`; 7 Sep
  `PLATES/E4_2026-09-07/E4_06_the_wall.png`, `E4_14_maya_seat.png`; 31 Oct (headset)
  `research/article-images-2026-10-31/with-ui/16_2026-visor-mint-hands-junie_235504.jpg`; 8 Nov
  `ARCH/worktrees-2026-11-15/codex-e4-room/out/tour-e4-room-final/`; 10 Nov
  `research/article-images-2026-11-10/visual-culture-2016-2026/before/e4-01-room-2026.png`; 11 Nov
  `research/article-images-2026-11-11/room-and-close-S365/`.
- **Dropped along the way:** the ultrawide and the smart speaker (June); the niche (July); the CRT on her desk (S97); the laptop
  (S328); the wall's news strips and ticket (S365); "The Place", a headset home room (Aug; the inventory could not confirm it
  still shows); the Sunroom (7 Sep).
- **The pair to compose:** the project's own: `PLATES/E4_2026-09-07/E4_14_maya_seat.png` (7 Sep) beside `RUN28/120201.jpg`
  (28 Nov). No external reference was ever chosen for the room.

### Lineage · L (Lamby's 2026 skin)

- **First seen:** the 2026 helper slot starts as **Ami™** (10 Jun): "no body; a presence line at the screen edge", "I went ahead
  and organized your photos. I found some from before." (`docs/PRODUCTION_SCRIPT_v0.3.md:81–84`). It became **Echo**, "an echo
  chamber; it only asks back" (`ORIG/ERA4_LOGIC_v2.md:29`, 29 Jun). Then **"L"** (Round 20, 4–5 Jul): "no body — a single
  letterform glint inside every interface … the apparatus ends the piece too minimal to accuse"
  (`docs/REINTERP_NARRATIVE_MASTER_SCRIPT_2026-07-04.md:58–63`).
- **Its reference then:** "the AI-agent era" (`docs/CREATIVE_ANALYSIS_v1.md:111–112`, helper's reading). The ancestor of the
  name game is Lambert → Lamby → Lambient → L ("the thesis performed by diminutive").
- **How it changed:**
  - 30 Jul: "the name erodes (Lambient → Echo → 'L')" (BUILD_LOG l.282).
  - S77 (9 Aug): L speaks 32 lines and captions her things until it runs out of categories.
  - S101 (1 Sep): the laptop's GraceOS bar. S160 (20 Sep): L asks and she answers.
  - S328 (8 Nov): "Ask L for help". S349 (9 Nov): the assistant idiom (plain text beside a sparkle mark), first on the bot.
  - S412 (21 Nov): the pane, L's mint cursor and its ✦. S417: "L 5 · Premium ✦". S418: the boast.
  - **Job 42 Part A item 3: Lamby comes back as L's avatar**, after Meta's Muse and OpenAI's dots (both launched Sep 2026). The
    body the July design took away returns, with Lamblippy's, Lamby's and Lambient's ears and tuft.
- **His words:** "I dont really like that lower right 'ask L for help' it is always been quite blerg" · "bring back Lamby to the
  conversation with newer system like Meta Muse; OpenAI Dots" (both 28 Nov, `UIB_JOB_42`).
- **Earlier pictures on disk:** 9 Aug `docs/reinterp/S77_L_captions_deadname.png`; 7 Sep `PLATES/E4_2026-09-07/E4_01_captions.png`,
  `E4_02_hoodie_no_category.png`; 4 Oct `out/tour-e4/11-look-steps.png`; 21–22 Nov `…/job33/S412/B01_desktop.png`,
  `S417-after/B01_desktop.png`, `S418-after/B01_desktop.png`.
- **Dropped along the way:** Ami™ and Echo; "no body" (reversed by job 42); the captions in the headset.
- **The pair to compose:** Meta's Muse and OpenAI's dots (the links in `UIB_JOB_42` Part A item 3), and Clippy for the arc, beside
  `S418-after/B01_desktop.png` now. After job 42: needs a new still of the avatar in its four states beside the three earlier
  skins.

---

## Found while tracing: things the piece could build

*Proposals only. Nothing here is decided. "Covered" means a written job already does it. Each needs his yes, and the usual laws
(invented marks only; colours from the era's theme; the frame never plays).*

1. **E3-16, E3-17: bring back the June chat furniture.** The original build's 2016 chat had a "Today" divider and the link card
   inside the bubble ("Noa's 'Look 👇' bubble + the link card"; `ORIG/docs/screenshots/README.md`, 28 Jun batch). That is
   exactly what the mood board now asks for. *Partly covered:* job 44 Part B item 1 (the date chip, sender names and times).
2. **E3-21: make "Live now · Restoration Hour" read as a 2016 live tile, and keep it verb-less.** A red LIVE badge, a viewer
   count and rising hearts, never pressable. This keeps the 24 Aug idea of "a livestream that has no verb and never gets one".
   Facebook Live was planned for 2016 on 3 Aug and never built (`REINTERP_E3_THE_JOB:78`). *Covered* by job 44 Part B item 3,
   if it builds E3-21.
3. **E3-12: rescue the 2016 end screen.** YouTube's end screens (Oct 2016) are the best-dated period form in all the 2016
   material. They left the visit with Tag the video. Lesson 1's campaign cut could end on the platform's end card, "Does any of
   this sound familiar?", with up to four tiles. Source: S192; E3-12. *Not covered* (E3-12 is marked low priority). **7 Dec: built, job 44 Part F (S485): the published version's last five seconds.**
4. **E3-11: one glimpse of the "gather" group page.** The 2016 closed-group page (cover photo, "Closed group · 5 members", "Seen
   by 4") is now only in the frozen full cut (S399/S405). Show its cover header for a moment when the review reaches Maiden-to-be,
   so the period's social-network page is seen once. *Not covered.* **7 Dec: built (S485): under the review's bar, folding as it begins.**
5. **E3-08: the "trans as trigger" Trending row was never built.** "Trending in your group: the bathroom petition · 4x average
   engagement. Pair with this week's story?" (his ask 5, `RESEARCH_2016_VERA_APPARATUS` §5b). It shows the 2016 platform feeding
   on anti-trans politics inside a lesbian story. It needs a source check (the 2016 bathroom-bill wave) before any line goes on
   screen. *Not covered.* **7 Dec: sourced and built (S485) in the report, "in your network", no chips; sources in BUILD_LOG S485.**
6. **E3-10: Instagram Stories against the record.** Planned on 3 Aug ("nothing you post there is on the record";
   `REINTERP_E3_THE_JOB:77, 88–91`) and dropped on 1 Nov as a new surface. One small use: Bea's story ring on the Handset Window's
   home, gone after a day, beside Kindredraft's 2014 record, which never goes. The launch date (2 Aug 2016) is still marked [VERIFY
   SOURCE] (`RESEARCH_2016_VERA_APPARATUS` row 17). *Not covered.* **7 Dec: the date checked (Instagram's own post, 2 Aug 2016) and the ring built on the home (S485).**
7. **E3-06: give Lambient its real pair, Cortana.** His own reference (24 Aug, with a Wikipedia link) is missing from this file's
   E3-06. Add the Windows 10 Cortana panel of 2015–16 to the mood board as Lambient's period pair (a checked capture is needed),
   and keep the wake word out (S429). *Not covered* (research only). **7 Dec: on the mood board (E3-06 above), nothing on screen.**
8. **E3-02: the June "cross-platform queue".** In June, 2016's moderation inbox showed posts from a Facebook-like group, a forum
   and a microblog (`ORIG/ERA3_SPEC_LOCKED` §3). It is the most period-true picture of 2016 moderation, and it was lost when the
   board became lessons. One source chip per post in Lesson 2 ("from: the group", "from: a public post") would bring it back.
   *Not covered.* **7 Dec: one chip on Lesson 2's one post (S485).**
9. **E3-09: reach as a picture.** June's "souls reached" analytics became the line "Shared with 38 ministries in 9 countries". A
   "View report" on the receipt could open a 2016 analytics card (a reach line, the countries). *Partly covered* by job 44 (E3-09
   change 2 asks for the link). **7 Dec: built (S485): View report → the report.**
10. **E4-01: put the OS's name on the 2026 screen.** GracePlatform (2016) → GraceOS (2026) is "by design" (his 11 Nov question
    "Is it called GraceOS as well?"). But `desk26.ts` draws no OS name; GraceOS is only at the boot and on the Close's receipt.
    One "GraceOS" in the menu or an About line would let the visitor read the lineage. *Not covered* by job 42.
11. **E4-04: one thing Kettle has that 2016 never had.** His 11 Nov worry that 2026's chat is "too similar to 2016" has no job.
    Give Kettle one 2025-only feature: reactions on a message, a voice note's waveform, or the AI summary subtitle (E4-04 change
    2). *Not covered* (job 42 Part A item 6 is about the article and the search page).
12. **E4-08: the tabs and the address bar.** They were removed on 21 Nov (S412), which is why it "doesn't read like a browser". The
    9 Sep plates show the tab strip he liked ("I like the already open tabs"). *Covered* by job 42 Part A item 6.
13. **E4-13, E4-15: the period pages that are researched but unused.** The 2023 AI Jesus Twitch stream and the 2025 study of five
    Jesus chatbots (`RESEARCH_COMMONS_STREAM` §1), and the VRChat-like Commons of September, could be "pages of the time" on the
    2026 era site, which still says no period reference is verified. Citation only. *Not covered* (job 43 does not name the era
    sites' Images tabs).
14. **E3-24, E4-20: fill the era sites' Images tabs from this file.** Every link here was checked on 28 Nov. The 2016 site's skin
    is still named `aero`, after a look the screens left on 9 Nov. *Not covered.*
15. **E4-11: the June ring is the honest ancestor.** The June wellness app's "60% WHOLE" ring and "17 days of integrity" streak are
    the first form of today's wellbeing score. Job 42 Part B's gentle card could keep a calm ring as that thread's end point.
    *Covered* in spirit by job 42 Part B item 1.
16. **Vera's room: the 2016 light was designed and never built.** STYLE_PROPOSAL M3 (27 Sep, `out/style/m3-after-2016-light.png`)
    gives the room the platform's pastel light. Today "2016 is the same warm orange as 1997". *Not covered.* **7 Dec: M3 sketched again and NOT built (it breaks his S179 ruling: the lamp the warm source, the interface never the light); S179's golden-pink built (S485).**
17. **E3-20, E3-21, E3-08: three screens with no picture.** Walk With, the Live tile and the Trending panel have no still on disk
    by name. Take them in the next photo run, so the before/after grid has a cell for each. *Not covered.* **7 Dec: photographed (job44/F, f04, f05, f08).**
18. **For the article (the strongest lines found):**
    - the 13 Jan search simulator → Sift™ (Jun) → Lantern (Sep) → "…trans or influenced" (Nov);
    - the 13 Jan counter-livestream → TRANSCENDANCE (Jun) → the ball (Aug) → the Commons (Sep) → transjesus.str (Nov), with
      June's "the one thing it CANNOT CAPTION" surviving as "Unable to caption this stream." (S415);
    - "AI Jesus" (pre-NDD) → Pastor.AI (Jun) → the Sunroom (Aug) → Shepherd Live™ (Nov);
    - June's "families prefer gay to trans" and "really just a gay man" (`ORIG/ERA4_LOGIC_v2.md:39, 114`) → job 42's kept
      question "just gay?" (9i);
    - "Settle", "a slick calm/wellness brand (Calm, Headspace…)" (29 Jun) → Second Thoughts made gentle (job 42 Part B).

    Each is a ready strip of pictures and quotes. *Not a build.*
