STATUS: live

# Headset trial, job 35 (2016's second half, the update, the flight, the Close) — 24 Nov 2026

*His words, 24 Nov: "Yes Push it live, and plan those checklist into a way I can do that while with the headset and for
the system to look for them. Also remember that we want to connect the headset to the computer and to be able to run the
screenshot system of casting etc". Live at reinterp **097b097d** (the headset's debug line says build **097b097**).
Written by the orchestrator (S357gf). The two checklists it replaces for this trial: `HEADSET_CHECKLIST_JOB35_2026-11-23.md`
and `HEADSET_CHECKLIST_JOB35D_2026-11-24.md`.*

## The idea

**You don't carry the checklist into the headset.** You play, and you talk as you go. The Mac follows the game through the
USB cable and finds the moment of every check by itself. It takes the headset's own picture every 4 seconds and measures
the frame rate and the draw calls. Afterwards one report puts, beside each check, the pictures, the numbers and what you
said at that moment.

## Before you put it on (about 5 minutes)

1. **Phone:** Meta Horizon app → your headset → Headset settings → **Developer mode on**. (Once only. If it asks for a
   developer account, make the free one.)
2. **Cable:** a USB-C cable that carries data, from the Quest to the Mac. In the headset: **"Allow USB debugging?" →
   tick "Always allow from this computer" → Allow.**
3. **Quest Browser:** open **https://sergioroxo.github.io/update-available/?reinterp=1&era=3&debug=1**
   (`era=3` starts at 2016, where the checks begin; the debug line shows **build 097b097**).
4. **Casting:** cast to the Mac as usual, so I can watch live. The pictures for the report now come through the cable,
   not from the cast.
5. **Your voice:** QuickTime audio on the Mac, as on 20 Nov. Say the time with the seconds when you start (for example
   "11:42 and 30 seconds").
6. **I start the recorder** and tell you when it can see the game. Then you begin.

## Six things to do on purpose

Everything else, just play as anyone would.

1. **2016, Heartwood:** when Lambient offers the set, press **Bring it**, then **▶**. Later, press the set's body to put it back.
2. **2016, Malta:** in the group chat, press **▲ Earlier messages** once, then **▼ New messages**.
3. **2016, Malta:** press **↪ Forward the link**.
4. **The Close:** when the stars come down, **turn all the way round** once.
5. **The Close:** open **Daniel's machine**, then press **Back to the panels**. Point the ray at the **white 2016 site** and
   at the **Lexicon**.
6. **The Close:** press **Start again** at the very end.

## While you play

- **Say "good" or "problem", and why**, whenever something strikes you. The report puts your words beside the check that
  was happening at that moment.
- Say **"mark"** when something is wrong. The pictures from that moment go to the top of the report.

## What the Mac looks for (17 checks, in the order you meet them)

| # | check | the Mac finds it by | what only your eye can judge |
|---|---|---|---|
| 1 | 16-8 This week first | Lambient allowed | the card over the board; Begin easy to reach |
| 2 | 16-11 · 16-6 Training, Lesson 1 | Lesson 1 applied | 2 and 3 veiled; Lambient's own cut readable; no verse lines |
| 3 | 16-7 Heartwood, offered once | the offer answered | the set above the monitor, whole; nothing plays before ▶ |
| 4 | Lessons 2 and 3 | the day done | the Wick marked; Annette is yours to answer |
| 5 | 16-14 A memory from 2014 | the day ends | a small card; her story, then her own words |
| 6 | 16-13 Her Notes | the Notes open | in the phone's column, no window over another; nothing speaks |
| 7 | 16-16 Bea's news | the news starts | the group in its column; no line cut; a pace you can read; the scroll |
| 8 | 16-15 The kit | your answer to the kit | "GracePlatform chose your story." reads clearly |
| 9 | 16-17 The removal | the review starts | slow and calm; "removing…", the grey, the fold |
| 10 | 16-17 · 16-18 Outnumbered, the ending | the review falls behind | "Review could not keep up."; Forward the link; **does 2016's ending land?** |
| 11 | 16-20 · 16-19 The update | the update to 2026 | the changelog is about Vera; short terms; "Next page" |
| 12 | 16-21 · 16-23 · 16-22 The flight | 2026 begins | the turn starts as you rise; no white hole; **comfortable?** |
| 13 | 2026 | the wake press | anything you notice (not on this list) |
| 14 | C-1 Her line stays | the Close's "line" | the monitor stays in front, never slides aside |
| 15 | C-2 · C-10 The stars | the stars descend | every label readable from the seat; only stars behind you |
| 16 | C-6 The cards | the first card | each card in the same place, nothing over it |
| 17 | C-7 · C-5 · C-8 · C-9 · C-4 The panels | the panels open | at eye level; Back to the panels; the ray on white; Start again |

The 12 calls in the two checklists (the 7.5° turn of the computer view, the red stripe, the slower removal…) are not
asked again here. Mention any of them if you notice it.

## Added by job 38 (27 Nov): three more checks, two more things to do

Since job 38, **nothing in 2016 opens by itself.** News comes as a notification in the Handset Window, and you open it.
The Mac now looks for 20 checks; the three new ones are in `tools/trial-items.json`:

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 38-music The music never stops | from Lambient allowed to the update | it never stops; it goes quieter under a film or the game, then comes back where it was; no gap when it loops |
| 38-scroll Earlier messages scroll | the news starts | the thumbstick moves the thread a few lines at a time; ▲ and ▼ by the ray; no white band, no line cut |
| 38-stall After the kit, a finished lesson | your answer to the kit | open a finished lesson at once: the group's notification still comes, and 2016 ends |

Two more things to do on purpose, after the six above:

7. **2016, after the kit:** open a finished lesson at once (as on 26 Nov), then open the group from its notification.
8. **2016, Malta:** scroll the group with the thumbstick, up and back down.

Job 38's own list, with your calls: `HEADSET_CHECKLIST_JOB38_2026-11-27.md`.

## Added by job 39 (27 Nov): four more checks, one more thing to do

Job 39 fixed the headset faults of your 26 Nov run. The Mac now looks for 24 checks; the four new ones are in
`tools/trial-items.json`. Three of them can come at any time, so they do not move where the others are looked for:

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 39-A Recentre: a cut, facing the seat | Recentre in the Menu, or the Meta button held | no fade and no double picture; you sit in the middle of the chair; the room does not turn with your head |
| 39-B Match my table with a controller | the desk matched | lay one controller on the table and let go: the room's desk meets your table; a hand in your lap changes nothing |
| 39-C Heartwood: Lambient's own balloon; the set beside the monitor | the offer answered or left alone | the offer is Lambient's balloon on the monitor; both buttons answer the trigger and a pinch; the set stands left of the monitor and goes back when you open Lesson 2 |
| 39-E The popping A/B | which address each stretch ran on | which of the three stops the Wick card and the posters popping |

One more thing to do on purpose, after the eight above:

9. **2016, the popping A/B:** start with `?reinterp=1&era=3&debug=1` and press Enter VR on the debug panel (you arrive at
   Vera's seat). Turn your head slowly left and right, then up and down, for half a minute. Do it three times: as it is,
   with `&nobatch=1` added, and with `&noseatcull=1`. Say which one stops the popping.

Job 39's own list, with your calls: `HEADSET_CHECKLIST_JOB39_2026-11-27.md`.

## Added by job 36 (27 Nov): one more check

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 36-A The line that asks for a controller | the controllers and hands the headset reports, and the line on the plate (`hintNow()`) | during a film, put both controllers down and wait a minute: nothing appears; press something with your hand: the line shows once; do it again: nothing |

Job 36's own list: `HEADSET_CHECKLIST_JOB36_2026-11-27.md`.

## Added by job 40 (27 Nov): four more checks, one for a phone

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 40-A The welcome: introduced to GracePlatform | Sign in to the welcome's end | does it feel like being introduced to the system? each step waits for your press; the card never lies over a tile |
| 40-B The lessons as the training's steps | the welcome's end to step 4 done | each lesson says its step, what it teaches and NOW: you always know what to do |
| 40-B3 Bea's Malta card: a preview | the phone on the preview | a preview you can read, and Back to where you were |
| 40-C4 Hands: the line waits for a balloon | the balloon closing, then the hands line | no line while Lambient's balloon is up; it comes right after |

16-8 (This week) now starts at the welcome's end. Not on the Mac's list (it follows the headset, not a phone):
**2016 on a phone: Bring it — the view turns to the set beside the monitor, and back when you open a lesson.**

Job 40's own list, with your calls: `HEADSET_CHECKLIST_JOB40_2026-11-27.md`.

## Added by job 41 (28 Nov): five more checks, and two for a phone

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 41-B1 · 41-B14 The seat in the middle of the chair | the plate's `head` line and the log's `seatCm`, on arrival, after Recentre, after Meta, after an era jump | your eye in the middle of the chair, a little toward the screen; the desk ahead, never to one side |
| 41-B2 Match my table says what it reads | the line counting down, then the desk moved | a controller lying still is taken in about 5 s; one in your hand never |
| 41-B13 The popping, fixed | the address (`ab:eyecull0` with `&eyecull=0`) and each eye's angles (`eyes`) | nothing pops as you turn; with `&eyecull=0` the popping comes back |
| 41-B15 2026: the grip by the headset | the menu opening, the prop not moving | the grip opens the menu; only a reaching hand takes the headset |
| 41-B17 · 41-B18 The debug plate; the stick scrolls | the plate in view; scroll positions | the plate low and with your head; the stick scrolls every list |

Not on the Mac's list (they follow the headset, not a phone):
**2016 on the phone: Bring it — the set fills the screen, the ears may go past the edges; the picture and the buttons whole.**
**On a tablet, upright or sideways: the set is bigger in the same way.**

Job 41's own list, with your six questions: `HEADSET_CHECKLIST_JOB41_2026-11-28.md`.

## Added by job 42 Part A (29 Nov): 2026's opening, L at the side

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 42-A5 2026: the opening on Next | the record's `a1:hello` to `a1:catchup`, and how long each card waited | good morning first; L asks to use your computer; you see L open, read and close each app; nothing moves until you press Next |
| 42-A3 2026: Lamby, L's avatar | 2026 in the headset | a soft mint lamb, ears hanging, a tuft, no mouth; readable from the seat? its states? too cute? |
| 42-A4 2026: the status item | any moment of Act I | Lamby and "L" at the right of the menu bar; L folds into it and comes back from it; no "Ask L for help" in the corner |

Job 42 Part A's own list, with your four questions: `HEADSET_CHECKLIST_JOB42A_2026-11-29.md`.

## After

1. I stop the recorder and make the report: `node tools/trial-report.mjs --out out/trial-2026-11-24 --voice "<your _clock.tsv>"`.
   It lists the 17 checks, says FOUND or NOT FOUND for each, and puts beside each one the pictures, the lowest frame rate
   in VR, the peak draw calls, any console errors, and your words.
2. Your recording is transcribed on the Mac Studio, as on 20 Nov.
3. Readers look at each check's pictures and your words, and write WORKS / PROBLEM / NOT SEEN.
4. You get the problems in plain numbered points, with the pictures.

## Then, with the cable still in: T57 (if there is time)

The sharper-text test from `HEADSET_EDGES_AND_LAYERS_2026-11-24.md` §5: open the piece with `?quad=1`. I read on the Mac
why it went black on 10 Nov. Meta's `metavr` stays optional, only with your yes before anything is installed.

## The tools (for the next session)

- `tools/trial-watch.mjs`:
  - finds the Quest on the cable;
  - forwards the Quest Browser's DevTools to the Mac;
  - reads the page once a second through the `?debug=1` probes;
  - takes the headset's own picture every 4 s (`adb exec-out screencap -p`) and the Mac's screen (`screencapture`);
  - records console errors;
  - writes `log.jsonl` on the Mac's clock.
  It only reads: nothing is stored on the Quest, and the piece makes no network call. Tested 24 Nov against the live
  site in Chrome on the Mac (45 reads in 45 s, fps and draw calls read). **Not yet tested with the Quest itself.**
- `tools/trial-items.json`: the 17 checks, each with the log entry that starts it.
- `tools/trial-report.mjs`: the report. Tested on a made-up log (17/17 found).
- If `adb exec-out screencap` turns out to give no picture of the VR view in the Quest, the cast pictures from the Mac's screen
  are the fallback (they are taken anyway).

## The short run, 28 Nov 2026 morning (jobs 39 + 36, and job 40's welcome) — planned by the orchestrator, S357he

*His words, 27 Nov: "When should we do another trial ?", then "Tomorrow morning". Jobs 39 + 36 are live (7c41eab8,
27 Nov). About 20–30 minutes, 2016 only. The full run comes after job 40 is live.* *⚑ S357hi, 28 Nov: job 40 went
live before the run at his "Now" (build 21c2b34), so step 4 opens with its welcome (40-A, 40-B); about 5 minutes more.*

**Before:** the cable, casting and QuickTime as above (steps 1, 2, 4, 5). Close every old tab of the piece in the Quest
Browser first. The orchestrator starts `trial-watch` and says when it sees the page.

1. **The way in (new):** open **https://sergioroxo.github.io/update-available/?reinterp=1&era=3&debug=1** and press
   **Enter VR** on the debug panel, top left. You arrive at Vera's seat in 2016, with no stars, at Sign in. The debug numbers are
   now below the desk's edge: look down to read them.
2. **Recentre (39-A):** Menu → Recentre the view. Then hold the Meta button. Say: a cut or a fade? In the middle of the
   chair?
3. **Match my table (39-B):** lay one controller on your table and let go; keep a hand in your lap. Say: does the desk
   meet your table? Too high or too low, and by how much?
4. **2016 as it comes:** sign in. **The welcome (40-A, new):** "Welcome to GracePlatform, Vera.", Show me around, then
   Next through the tour (the board, a lesson, Lambient, the phone, the record) and This week's Begin. Say: does it feel
   like being introduced to the system? **The lessons (40-B):** Step 2 (the testimony) says NOW, the one thing to do:
   do you always know what to do? Then the Mentor's message. Then **Lambient's own bubble** offers Heartwood
   **(39-C)**: press **Bring it** with the trigger. Say: can you read the set beside the monitor, and its source line?
   Then open **Step 3** (the places list, once called Lesson 2): does the set go back?
5. **The controller line (36-A):** at any moment, put both controllers down and press something with a pinch. Say: did
   one line show under the monitor, once? Then pick a controller up again.
6. **The phone game (39-D):** play it in the Handset Window and read the fps below the desk: is it 72?
7. **The popping (39-E):** at the seat, turn your head slowly left and right, then up and down, for half a minute. Three
   times: as it is; with `&nobatch=1` added to the address; with `&noseatcull=1`. Say which one stops the popping.

**After:** the Mac's report (`tools/trial-report.mjs`), his words written down, the findings into job 41 Part B
(`UIB_JOB_41_2026-11-28.md`).

## The first run, 26 Nov 2026 (21:58–22:17, build 5d7cc91) — orchestrator S357gr

*His words: "lets do the headset run later today", then "I've connected the headset", "Done". Report:
`out/trial-2026-11-26/TRIAL_REPORT.md` (local; 247 headset pictures, 188 reads).*

**How it went, technically**
- The cable works: `adb exec-out screencap -p` gives the headset's own picture, both eyes, 4128 × 2208.
- **`?era=3` has no VR door.** The era jumps are review mode, which skips the stars, and the stars are the only place
  the session starts. What worked: open `?reinterp=1&debug=1`, enter VR in the stars, go through the setup, then the
  orchestrator pressed the debug panel's `E3 2016` jump through the cable. Step 3 above is wrong; use this.
- The Quest Browser opened an old tab of the piece (`?quad=0&xrscale=1.4`, from 10 Nov) instead of the new address, and
  it kept running in the background; closed through the cable.
- **`puppeteer.connect` to the Quest Browser hangs** (the browser endpoint never answers); the page's own websocket
  answers at once. `tools/trial-watch.mjs` now talks to the page directly (default; `--puppeteer` for the old way).
  Run it as `node --experimental-websocket --no-warnings tools/trial-watch.mjs --out … --frames adb` (Node 20).
- With pictures every 4 s the loop reads the page about every 6 s, not every second (the 10 MB picture is slow).
- The `?debug=1` readout is a dark plate in VR over the lower left of the monitor in every picture.

**What the run reached:** 2016 from Sign in to the removal: checks 1–9 FOUND, 10–17 NOT FOUND (the ending, the update,
the flight, 2026, the Close).

**Why it stopped there (from the log and the pictures; his own account pending)**
- After the kit (Take my story down, 22:14:25) he opened **Lesson 3 · Answer the mothers** again on the monitor
  (22:14:33). The Malta removal **waits while a job page is open** (`graceQueueLite.ts`: the phone's clock runs only when
  `!this.floppy.open && !this.jobOpen`), so it never began. The Start menu said "Now: The group, outnumbered"; nothing
  said the page was holding it. He then opened the phone's game (which also pauses it), went to the phone's home, and
  left VR at 22:17:25. A player who leaves a job page open meets no ending: a stall for his call.
  **His word, 26 Nov: "It felt stuck".** Confirmed as a stall.

**His voice:** `~/Pc_Simulation/Audio from HEadset/26 NOV/Headset run 26NOV_clock.tsv` (his own transcription, 17 min 17 s).
Its clock is 490 s late (checked twice against the log: "Send to network" = `era3Jobs:pipeline` 22:06:59; "Maureen
encourage patience" = `p_maureen` 22:11:04), so the report is built with `--voice-offset -490`. The reading of all
44 remarks with the pictures: `HEADSET_RUN_2026-11-26.md`.
- **Frame rate in VR:** median 82; 15 of 184 reads under 72; the lowest, 57–61, while the phone's game played
  (22:15:43–22:16:21), at only 54 draw calls (so the cost is the phone's redraw, not the draw count). Peak draws 74.
- One console line, "Uncaught (in promise)", at 22:17:11, as he left VR.

## Added by job 42 Part B (29 Nov): Second Thoughts, gentle, and its cursor's pause

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 42-B1 2026: Second Thoughts, gentle | the record's `a2:asked` and `a2:added` | its consent card in L's window (every switch on, one Add to L); the OS's own light look, a pale peach wash, its breath circle; the review as a card like the catch-up's, with the calm ring; no black, no yellow, no score, no stickers. Gentle enough? still menacing in what it does? |
| 42-B2 2026: the cursor's pause | the record's `a2:junie` to `a2:takeover`; each step card's time on the glass | after each act its card waits, its soft cursor drifts to Next while Next fills, and it presses for you. Is the pause long enough to read the step in the headset? Too long? (each step waits its words at 2.5 a second + 3 s, never under 6 s, then 2.8 s of approach; only while it is in front of you) |
| 42-B3 2026: Hold on | the record's `a2:hold` | Hold on beside Next stops its cursor for as long as you like; Carry on lets it go on; "Memory updated" files it. Easy to find with the trigger? |

Job 42 Part B's own list, with your four questions: `HEADSET_CHECKLIST_JOB42B_2026-11-29.md`.

## Added by job 42 Part G (29 Nov): 2026's desk

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 42-G1 2026: the desk | 2026 at the desk, from the seat's first look and a look down (any frame before Act I's first card) | the headset at the back left corner, beside the monitor, never in front of you or over the screen; a dark mouse at the keyboard's right; the desk lamp back at the back right corner, its bulb warm (it dims with the room while Second Thoughts works). Do all three read? Is the headset easy to point at, and to take with the grip, from where it stands? |

Job 42 Part G's own list, with your two questions: `HEADSET_CHECKLIST_JOB42G_2026-11-29.md`.

## Added by job 42 Part C (29 Nov): Shepherd's session

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 42-C1 2026: Join in VR, the headset to your face | the record's `a3:door` ("joined in VR"), then `a3:session` | pressed on the desk (now a little nearer, at the back left), the headset itself rises from the desk and comes to your face, its lenses turned to you, in under a second, no fade; then the session is on the glass. Does it read as putting a headset on? Too fast? Too close at the end? |
| 42-C2 2026: the session asks, and waits | the record's `a3:q:9b` … `a3:q:9n` (⚑ S444a (his 29 Nov answers): they arrive together at the close; there is no readback now) | Shepherd's questions one at a time on a white card beside the host ("Shepherd asks · 3 of 9"), your answers as plain buttons; nothing moves until you press; every answer, "I'm Maya." too, moves it on. Readable at the glass's distance? Is any line too long for the caption band? |
| 42-C3 2026: the agreement | the record's `a3:q:9c+9d` (⚑ S444d: one beat now) | the card's boxes are already ticked (confidential, a copy to HEDGE™ for your parents, booked by Mum, free through the partner, "I'm 18, and I agree for myself"); "I didn't agree to this." gets "You're here, Maya. That counts as a yes." Does it land for an adult? (your "I think so, will need to see") |
| 42-C4 2026: the photographs, and the ring only now | the record's `a3:q:9l-1` to `9l-3`, then `a3:photo` | her Photos; three of her own pictures, one question each; then "me, after.jpg" cut one item a line, and only now the ring (BECOMING), the ticker and the applause. Until then, did the session seem kind? |
| 42-C5 2026: the Plan, straight after the photographs ⚑ S444a (his 29 Nov answers: "we dont need the Readback at all. just replace with the Plan.") | the record's `a3:q:9n`, then at the close `a3:summary` and `a3:closed` | "Before Monday, a few small things. I've ticked them for you." over the picture at 99 %, then the card beside the ring, its four rows ticked for her (a break from the lot, skip tonight's stream, wear something plainer, tell Mum yes), the pictures put away under it; "Okay." or "No." ("I'll keep them ticked for you."). The readback ("What we learned") is gone: your answers reach your file at the close, and the Memory item's count jumps there. Does the Plan read as the system deciding for her? |
| 42-C6 2026: after the close | the record's `a3:closed`, `a3:sent`, `a3:booked` | "Session complete" in the caption band; then the two "Sent as Maya" notes, one at a time; then the booking and "Next session · Monday, 10:00". One voice at a time? |
| 42-C7 2026: the length ⚑ S444a (his 29 Nov answers: "the shorter version") | the record's `a3:session` to `a3:booked` | one session now, the shorter one: the agreement with "There are no right answers." as its last box, then "We're only going to explore what's underneath."; when and who as one question; the Plan after the photographs. About 4 min 42 s from its title card to the booking for a reader (about 3 min answering at once). Does it hold you for that long? |

Job 42 Part C's own list, with your six questions: `HEADSET_CHECKLIST_JOB42C_2026-11-29.md`.


## Added by job 42 Part D (29 Nov): Junie and Rae

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 42-D1 2026: the session freezes; Junie writes | the record's `a3:booked`, then the act's beat `friends` | the session's picture dims and stops (its ring, its ticker, its applause); then Junie's message through the mute, quoting the note sent as you ("I think I've been confused…"): "'confused'? that's not your word. that's theirs." Does she arrive as a person, not a pop-up? |
| 42-D2 2026: Junie's link | the record's `a3:link` ("host link from Junie — opened by her") | under it, "open this. it gets us into that session, nothing else." and the session's own link card, `shepherd.live/s/maya?host=junie`: her name typed into the address as host. Do you read the trick (your "hacker link")? Opening it is your press; wait about 20 s and Junie says "only you can open it. we'll wait." |
| 42-D3 2026: the system's alert, then their tiles, then their screens | the record's `a3:signin` | "New sign-in · Junie's laptop · Was this you?", "Securing your account…", "Couldn't verify this device."; Junie's tile alone, then her own laptop's terminal in it with her camera small in the corner, her words in the session's caption band ("junie · we're in. it's frozen."); then Rae the same way, with her phone. Their screens are too small to read in the headset (0.5° against the 0.8° floor): does the caption band carry what they do? ⚑ S447 (his D3 answer, 30 Nov: "they need to be seen in headset as well … shoudl be bigger, the VR headest can be more floating and occupy more space"): in the headset, from Junie's message on, the glass floats larger (about 54° → 69° across, same distance) and her friends' layer takes all of it; their tiles stand at the left, larger, and their own screens are drawn at a size you can read (Junie's terminal and Rae's phone). Can you read her commands and Rae's Pause on their own? |
| 42-D4 2026: the fight, in turns | — | Junie asks from her laptop and a request reaches your glass ("Remove Second Thoughts? · requested from Junie's laptop · Yes"); the system's soft cursor takes it and drags it off ("Securing your account…", "Stay with me, Maya."); Rae pauses it from her phone and its cursor goes grey and still; Junie asks again. Is the only hand on your glass the system's? Is the order clear? ⚑ S447 (his D2 answer, 30 Nov: "its 2 rounds? let is just be one?"): ONE ROUND now. Junie asks once; the system's cursor tries to drag the request away ("Securing your account…", "Stay with me, Maya."); Rae pauses it from her phone, its cursor goes grey and lets go, and the request slides back ("holding it.", "Second Thoughts paused · from Rae's phone"). No second request, no "go again". Is one round enough? |
| 42-D5 2026: the Yes is yours | the record's `a3:removed` ("by her") | "maya. press yes." beside it; wait about 20 s and Junie: "it has to be you. we can't press it." Nothing presses it for you (the game menu still opens). A quick press on the first request also works: then the system never drags it. ⚑ S447: there is only one request now; a quick press on it (before the drag) still works, and a press while it is dragged too. |
| 42-D6 2026: they sign out | the record's `a3:signout` | after the session breaks, their two tiles stay on the dark glass; then "Junie's laptop signed out.", "Rae's phone signed out." (about 4 s), and they go. Does it read as them giving your computer back? (your "dont really know what this adds") |
| 42-D7 2026: the live card | the record's `commons` ("joined"), at your press | under Junie's "i know." (it quotes your words), "we're on. come whenever." and a card: the lot's faces, a LIVE ring on Rae's, "rae is live · transjesus.str · 41 here", one button, "Join as maya". Wait about 20 s: "no rush. we'll keep you a spot." Pressed, the stream grows out of the card. In the headset: is the card in front of you without turning? Readable? |
| 42-D8 2026: the candles | — | in the stream's birthday lines, two viewers light a candle for you ("lit a candle for you", "me too. from the bus") and Rae's cake shows each new flame. Birthday, not money? |

Job 42 Part D's own list, with your questions (and your Part C answers, built): `HEADSET_CHECKLIST_JOB42D_2026-11-29.md`.

## Added by job 42 Part E (29 Nov): less on the way

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 42-E1 2026: Mum's link, on L's mail card | the record's `a1:hedge` ("mail: from Mum — the parents' course opened"), at your press | Mum's email page is gone. L's mail card ends "Mum sent you a course for parents." with a small link under it: HEDGE™, "a partner of Second Thoughts", and Watch. Is it readable in the headset? Is Mum still there enough without her page? ⚑ S447 (his E2 answer, 30 Nov: "Remove it"): the Kestrel story no longer says "Shared by Mum", on its search result or under its headline; the story itself is unchanged. |
| 42-E2 2026: HEDGE™ stays | — | press Watch, then go on (Next, Next, Next): the course keeps playing beside the screen and L waits for it; when L speaks again the course pauses but stays. Only ⏻ (or a press on the set's body) puts it back. (On a phone held upright it comes before your eyes and L waits until you put it back.) Does it give you time? |
| 42-E3 2026: L offers the course | the record's `a1:hedge` ("…offered — brought to the set at her yes"), or the guide's dismissal | if you did not press Watch: at "That's your week.", L's balloon in L's window: "Mum's course for parents, HEDGE™, is on the set on your shelf. Shall I bring it?" Bring it · Not now. Bring it brings the set beside the screen, stopped on its label ("HEDGE™ · a course for parents / Shared with you by Mum / a partner of Second Thoughts"); ▶ is yours. Does it read as a suggestion? |
| 42-E4 2026: the clock is real | — | the menu bar shows your own time of day, "Fri 23 Oct · hh:mm"; the morning's messages and emails are stamped before it, in their order; the reply Second Thoughts sends Dad as you is stamped the minute it is sent. Is it right? ⚑ S447 (his E6 answer, 30 Nov: "replace"): L's greeting follows your clock too: "Good morning, Maya ✦" 05:00–11:59, "Good afternoon" 12:00–16:59, "Good evening" 17:00–21:59, "You're up late, Maya ✦" 22:00–04:59, and L's voice says the same (three new clips in its own voice). Three lines that did not fit at night changed: "Of course. Just for today, then?", the clip's "5 birthday messages today", the map's "The greeting". |
| 42-E5 2026: where HEDGE™ goes back by itself | — | only two places: when the headset comes to your face (Join in VR: it would stand over the session's glass) and when the stream opens. Is that all right? |
| 42-E6 the popping (not changed) | — | in the session, the music drops when Shepherd starts a line and comes back up when the line ends. Is that the popping you heard? ⚑ S447 (his E7 answer, 30 Nov: "remove the drop"): the music no longer drops; it stays at its level through Shepherd's lines. Can you still hear Shepherd over it? (measured on the files at their playing levels: each of Shepherd's 7 lines is now 4.0 to 5.9 dB under the music's average loudness, 6.1 to 8.0 dB under its loudest 3 s; with the drop it was 2.1 to 4.0 dB over it) |

Job 42 Part E's own list, with your questions: `HEADSET_CHECKLIST_JOB42E_2026-11-30.md`.

## Added by job 43 Part A (30 Nov): the Close's room

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 43-A1 the Close: you land in Daniel's chair — **superseded by S452 (2 Dec): one move, no cuts; see 43-W1** | the log's `close:` stages `turn` → `travel` → `line`; the plate's `head` line at `close:line` | at the end of 2026 one cut turns you to face the way you will cross (as before); you fly forward over the wall into Daniel's room; as you land, ONE cut (the same kind, no fade) turns you to face his desk: you sit in his chair over the middle of the seat, a little toward the screen, never on its arm (measured in the emulation: 4 cm in front of the middle; it was 18 cm toward the arm and 14 cm behind). Is the landing cut comfortable? |
| 43-A2 his CRT stays on the desk | `close:line` | the CRT stands on the desk in front of you, dark, and the four lines appear on it there; it never moves to you; it goes with the room when the lights go. Can you read the four lines from the chair (about 1.0° tall, 53 cm away)? The small years and "Sent to Junie" (0.7°)? |
| 43-A3 the card follows you | `close:message` | the first card hangs in front of you. Turn your head a little: it stays where it is. Turn more than about 30°: it glides back in front of you (no fade). |
| 43-A4 the network above you | `close:descend` to `close:open`; draws per eye in the log | the labelled stars as a big cloud overhead: each year's sources in a ring 28–48° up (1997 on the left … 2026 on the right), the project's own documents at the top (the Lexicon lowest, the production script highest); at eye level only the panels and Daniel's machine. Look up and turn: does every label read (capitals 1.1°)? Is this the "huge cloud on top of you" you remembered? |
| 43-A5 the Lexicon's star | — | aim at "The Lexicon — Multimedia Edition" in the cloud and press: the Lexicon opens. Aim between the labels: the ray names nothing. |

On the computer and the phone (no headset): on landing the camera turns right to the desk (about 15 s) and leans in until the lines read (**superseded by S452, 2 Dec: you land there, see 43-W1**); during the cards the view looks up into the cloud. A label off the middle of the view leans with the dome and straightens when you look at it. On an upright phone the CRT's lines stay under the phone's floor (9 px measured; Daniel's line on its one row cannot reach 12 px and fit the width).

Job 43 Part A's own list, with your questions (and your job 42 D and E answers, built as S447): `HEADSET_CHECKLIST_JOB43A_2026-11-30.md`.

## Added by job 43 Part B (30 Nov): players, panels, the Lexicon, jumps

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 43-B1 a film pauses the Close's song | the log's `bed` stays `close_song.mp3` (the song is held, not swapped) | at the Close open a year's Media tab and play a film (2026's HEDGE™): the song stops while it plays; press Pause: the song comes back from where it stopped, not from the start. A song from a Media tab does the same. |
| 43-B2 every player has the same controls | — | every song and every film on the four sites and the hub has the same black bar: ◄◄ 10 · Play / Pause · 10 ►► · its line · its time ("0:12 / 1:33"). Press each: back and ahead move 10 seconds; a press on the line goes to that point. The words of a song are still under its player. |
| 43-B3 the Media tab's index | — | at the top of each year's Media tab: "On this tab:" and a row of buttons (Tapes · Songs · Films · Sources, only those the year has). Each one jumps to its part of the page. A tape's references are now in Sources at the foot of the tab. |
| 43-B4 the boot cut | — | 2003's Media tab, "“Chase the Clouds” — the boot cut": press Play. It is six seconds long (the time reads 0:06): do you hear it now that the song pauses for it? |
| 43-B5 the windows, one design | — | the sites and the hub: one text column with space either side, the same five type sizes, fewer boxes (links, sources and media stand on the page), the title bar says only the year. Does it read less convoluted? |
| 43-B6 the cloud steps back for a card | `close:message` | while a card is up the cloud's labels and links fade to a third and its stars dim; after the last card they come back. |
| 43-B7 nothing behind the Lexicon | — | open the Lexicon at the Close (its star, or the menu) and move the ray over it: no panel behind it lights up, and a press stays in the Lexicon. |
| 43-B8 the machine's page from the Lexicon | — | the Lexicon at the Close has the machine's toolbar: "The machine's page" (was "Restart"), Receipt, The Lexicon, Back to the panels. |
| 43-B9 the Lexicon on the Close's site | — | the hub ("Four years") has "The Lexicon": Open the Lexicon here, and The Lexicon as a web page (sites/lexicon/, to read after the piece; on a computer it opens in a new tab). |
| 43-B10 a jump from the Close stops the song | the log: `era:e3` and `bed` `bed_2016.mp3` on the same tick | from the machine's page press 2016 (Vera's room): the Close's song stops and Vera's room is heard. The map's jump the same. |
| 43-B11 the map reaches the Close | the log: `close:open` after the jump | open the menu, Where you are, "Go here" on the Close, Jump: you land at the Close with the stars and the panels (not the cards again), the song with them. |

On the computer and the phone (no headset): the same windows; on a computer the window shows a third more of each page; on a phone the bar of each player has two rows (its buttons, then its line and time), and the title bar says only the year.

Job 43 Part B's own list, with your questions: `HEADSET_CHECKLIST_JOB43B_2026-11-30.md`.

## Added by S449 (30 Nov): the Close's network as fig3, with real lines

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 43-N1 the ball in front of you — **superseded by S450 (rejected 1 Dec)** | `close:descend` to `close:open`; draws per eye in the log | when the stars come down they settle as a ball in front of you, over the row of panels: its words in rows from just over the panels' tops to about 44° up, its web and its warm dots round them and higher. Sit with your head level and do not turn: can you see the ball and all its words (in the emulation all 25 were whole in both eyes at rest, the smallest capitals 1.15°; the top of the ball goes on above the view)? Is it the picture you meant (fig3)? (This replaces 43-A4, the cloud overhead.) |
| 43-N2 the real lines — **superseded by S450 (rejected 1 Dec)** | — | the thin blue lines are real now: each source on a year's Sources tab is a dot joined to its year (1997 upper left, 2003 upper right, 2016 lower left, 2026 lower right; the four larger dots are the years), the panels to the sources they cite, the same source or organisation across the years, and the project's own documents (the middle rows, in blue) to all four years. The words carry a dark rim, so a line passing under them leaves them readable: does every word read? |
| 43-N3 the people are not joined — **superseded by S450 (rejected 1 Dec)** | — | the warm dots float in and round the ball with no line to anything. |
| 43-N4 a window's note over the window — **kept** (the note's move was not part of what he rejected; S450 and S451 keep it) | the log's notice text when a window opens | at the Close open a panel's Sources (or the CRT's Open): the yellow "To close …" note now hangs just above the window's top edge for its 7 seconds, not over Daniel's CRT; the CRT's "Press anywhere on this screen …" line and its Open button stay clear under the window. The words of the ball behind the window and its note step out of the way while they are up (none is left cut at the window's edge) and come back after. |

On the computer and the phone (no headset): while the stars come down the camera is taken to the ball's words (32° up on a computer, about 35° on an upright phone), the cards read in front of it; after the cards the view comes down to the panels as before. On a computer the ball has its own layout (S449b): all 25 words stand whole where the camera takes you, on a 16:9 screen and on a MacBook's 16:10, with at least a word's height clear of the edges. On an upright phone the ball is larger (its words are larger), so the view shows its middle; drag to see its sides — each word is whole when the view is turned to it.

## Added by S450 (1 Dec): the Close's sky redrawn (his B)

**Replaced by S451 (2 Dec): the sky no longer draws itself** (his "not an actualy video that forves the person to wai one minute to see the rest of the close"). 43-S5, 43-S8 and 43-S9 stand; the rows marked are replaced by 43-P1 to 43-P8 below.

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 43-S1 the sky draws itself, year by year — **superseded by S451 (2 Dec)** | `close:draw` to `close:message` in the log (about 66 s in a headset) | when the stars have come down the sky is dark but for the warm dots. Then 1997 draws (its centre, its lines growing out to its dots, "1997" under it), its names one at a time over it; then 2003 (the curves from 1997 reach across), 2016, 2026; then the project's four faint lines from the dot at the top, then the chain. Sit with your head level and do not turn: is it calm, does each word have its own space, can you follow a line from one end to the other? (This replaces 43-N1 and 43-N2.) |
| 43-S2 one name at a time — **superseded by S451 (2 Dec)** | — | fourteen names, one at a time, each over its year for about 3.6 s (3 s full), with a dotted line down to its own dot; that dot and its line turn white while it shows. Can you read each one twice before it goes? Is it too slow or too fast? |
| 43-S3 the lines between the years — **superseded by S451 (2 Dec)** | — | the twelve long curves: rising from 1997 to 2003, hanging like garlands between 2003 and 2016, rising and coming down into 2026; the chain (one source in each year, the same source or organisation) is the brightest line, drawn last from 1997 to 2026. Is the chain easy to follow? |
| 43-S4 the Lexicon star's own focus — **superseded by S451 (2 Dec)** | `close:draw` ends about 6 s after the chain | after the chain the network steps back to a third and the Lexicon star (the gilt book, the gold title) comes before your eyes at about 1 m: nothing turns, nothing goes black. It holds, then rises to its place below the middle, between 2003 and 2016, and the network comes back up. |
| 43-S5 the star stays and opens the Lexicon | the log's page `lexicon` after the press | after the cards, aim at the star (or its title) and press: the Lexicon opens, as before. The year names ("1997" …) open their year's site. |
| 43-S6 where it hangs — **superseded by S451 (2 Dec)** | draws per eye in the log (9–14 in the emulation) | the years at about 21–30° up, the names up to about 37°, the project's dot at 40°, all inside the view at rest in the emulation. Can you read the names without lifting your head? Is it too high? |
| 43-S7 one voice at a time — **superseded by S451 (2 Dec)** | `close:message` comes only after `close:draw` | the cards wait for the drawing and the Lexicon's focus; no helper line or note during the drawing; the song may play under it. |
| 43-S8 a window over the sky | the log's notice text | open a panel's Sources after the cards: the year names and the Lexicon's title behind the window step out of its way while it is up; the yellow note over the window's top edge is as before (43-N4). |
| 43-S9 the map's jump | the log: `close:open` after the jump | jump to the Close from the menu's map: you land with the sky already drawn and the Lexicon star in its place (no drawing again). |

## Added by S451 (2 Dec): the sky you point at

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 43-P1 the sky is simply there | the log: `close:descend` → `close:message`, the first card at the same second as before S450 | when the stars come down the sky is already whole: "YOUR UPDATE / HAS FAILED" in the opening's star letters at the top, the four years left to right, the Lexicon star in the middle. Nothing pointed: only the title, the four year names and the Lexicon's title. Is it calm? |
| 43-P2 a year, pointed | — | point the controller's ray at a year (its name, its centre or its stars; no trigger): its names appear in one list in the top corner on its side (1997 and 2003 left, 2016 and 2026 right), its stars and curves light, the other years step back. Point away: the sky is calm again. Can you find the list? |
| 43-P3 a star, the title | — | a star with a name: its name shows and its lines light, the curves to other years too. The title on top: its four lines to the years light. |
| 43-P4 the Lexicon star | the log's page `lexicon` after the press | point at it: the rest steps back and it grows. Press the trigger: the Lexicon opens. A press on a year's name still opens that year's site. |
| 43-P5 only the ray | — | turn your head over the sky without pointing: nothing changes. Never two names on top of each other, and no line runs behind a word. |
| 43-P6 a card has the space to itself | `close:message` | while a card is up every word of the sky steps aside and pointing shows nothing; after the last card the words come back. |
| 43-P7 draws | draws per eye in the log (10–13 in the emulation) | 72 at the Close while you point. |
| 43-P8 the CRT leans back 15° | — | Daniel's CRT under the panels leans back on its foot (his "A little (15°)"): is the glass easier to read from the seat, and does it still look like a monitor standing on the table? |

On the computer and the phone (no headset): the mouse (a tap on a phone) reveals as the ray does; on a phone a second tap on the same name presses it, and a tap on empty sky brings the calm back. After the last card the view rests on the sky; a small down arrow at the bottom takes you to Daniel's CRT in one click or tap, the whole monitor in view; from there the sky is one drag up. Nothing brings the view back by itself.

Accepted by you on 2 Dec, not open (your "that's okay. Like none of the images can really showcase the reality of the space. So there is no need to over do this now. Like its not possible for everything to be visible on all screens. People need to move that is part of life"): the panels' words cut at the sky rest's lower edge; on a phone, empty floor under the CRT after the arrow; the CRT's smallest letters after the arrow under their floors (9.4 px on a 1280 × 720 computer, 5.8 px on a phone).

Job 43 Part B2's own list, with your questions: `HEADSET_CHECKLIST_JOB43B2_2026-12-02.md`.

## Added by S452 (2 Dec): the way into the Close as one move

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 43-W1 one move into the Close | the log's `close:` stages `lead` → `travel` → `line` (no `turn`); no cut in the comfort layer's count | about 2.5 s after "Your update has failed." you turn right from her desk, over her bed, and rise; as you come round you start to fly, through the doorway, and land in Daniel's chair already facing his desk. No fade, no cut, nothing turns after you land. About 36 s. |
| 43-W2 the turn's pace | — | 180° in 24 s (8.8°/s at its fastest; his "24 seconds, to be sure"). Is it comfortable? Faster later? |
| 43-W3 never backwards | — | you only move forward once you face the way you are going. |
| 43-W4 his CRT as you come in | `close:line` | the CRT stands on his desk, dark, from the start of the move; its lines start as you land. |
| 43-W5 draws | draws per eye in the log (44 in the emulation; 40 before the right turn) | 72 through the flight. |
| 43-W6 reduced motion | — | with Less motion on, the way in is as before: the quick turn and the jumps. |
| 43-W7 over her bed (S452c–d, 3 Dec) | — | your "Yes, turn right": as you turn you pass her calendar, posters and the trans flag, then her bed, then the doorway; you rise only a little while the bed is in front of you. Is the bed what you see? |

On the computer and the phone (no headset): the same move; you land where the CRT's lines read, and they start about 37 s sooner than before. After the cards the arrow takes you down to the CRT in about 5 s.

Still there, for Part B4: in the headset, after you land, the CRT's lines go off in one frame as the lights go, and the room and the CRT go in one frame as the stars come down (S422, not changed by S452). (**Done by S453, 2 Dec: see 43-X3.**)

Job 43 Part B3's own list, with your question: `HEADSET_CHECKLIST_JOB43B3_2026-12-02.md`.

## Added by S453 (2 Dec): no fades and no jump cuts, everywhere

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 43-X1 Lamby shows you with his line | no cut in the comfort layer's count when he offers | when Lamby takes you to something (2016's Take me there; 2026's Show me, Take me there, and the way back to the monitor), nothing turns you. If the thing is out of view, Lamby comes into view and a line runs from him round you to it. Can you follow it? It goes once the thing is in front of you. |
| 43-X2 a floor marker flies | no cut in the comfort layer's count; draws per eye in the log (44–57 in the emulation) | press a floor marker: you turn toward it, rise and fly, and land in the seat facing its desk, even if you had turned round to press it. 24 s in 2016; up to 44–55 s in 2026. Comfortable? Too long? |
| 43-X3 the end of the Close | `close:hold`, `close:descend` | the lights go and Daniel's CRT case darkens with the room; its picture folds to a line and goes out (half a second); the room goes only once it is dark, then the stars. |
| 43-X4 reduced motion | — | with Less motion on, the blinks and jumps are as before. |

On the computer and the phone (no headset): Lamby's short turn stays; a floor marker flies the same way (24 s in 2016, 44 s from Maya's room to Vera's in 2026). Kept as jumps everywhere: Less motion, the menu's Go here, Recentre, the team skip, and the machine page's four rooms at the Close's end.

Job 43 Part B4's own list, with your two questions: `HEADSET_CHECKLIST_JOB43B4_2026-12-02.md`.

## Added by S454 (3 Dec): the cards in his words

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 43-Y1 card 2 in his words | `close_message.json` cards[1] | card 2 reads "Today, pressure to change is twice as high for trans people, and it has not stopped for lesbian, gay and bisexual people. Of everyone who experienced it, three in four said they never agreed to it." It waits for your press. No word alone on its last line. |
| 43-Y2 the card on the Close's website | `era_sites.json` `hub.dossierCard`; `sites/index.html` | at the Close, the machine's page, "The dossier": scroll past the four doors to "Exploring, or changing?". Your three sentences, Disputed, three sources each side. Readable in the headset? Keep the confidence line? |
| 43-Y3 line breaks | — | cards 4 and 7 in the headset end on two words ("the scandals.”", "more victims."). |

Job 43 Part C's own list, with your one question: `HEADSET_CHECKLIST_JOB43C_2026-12-03.md`.

## Added by S455–S456b (4 Dec): who said it, and the pages of the time

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 43-Z1 who said it | `e4_offers.json` sources[21]; `lexicon.json` | the bill's card on 2026's website and the Lexicon's *just exploring* and *explorative conversations*: "the government says it does not seek to ban". *just exploring* still clear of its timeline in the Quest's fonts? |
| 43-Z2 what the screens were modelled on | `era_links.json` `"shelf": "look"` | each year's Images tab, at its end: 31 archived pages, "In the piece:" only beside a neutral screen. Readable? |
| 43-Z3 2026's pages of the time | `era_links.json` 2026 | NBC News (2023) and Christianity.com (2025). |
| 43-Z4 2016's website flat | `skins.ts` `flat` | a solid title bar, flat buttons, the red Close. |

Job 43 Parts D and E's own list, with your one question: `HEADSET_CHECKLIST_JOB43DE_2026-12-04.md`.

## Added by S457 (5 Dec): the disputed cards, weighed

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 43-Z5 the cards weighed | `e4_offers.json` sources 4, 8, 15, 17, 18, 21, 25; `e4_ball.json` 3 | 2026's website, The practices and Sources: six cards "Documented", Paris Is Burning disputed; the HHS card longer. Readable in the headset without losing your place? |
| 43-Z6 the Lexicon and Vera's panel | `lexicon.json` accountability, affirmation; `close_network.json` panels[2] | *accountability partner* "Its use: documented", *affirming* "The community's own word"; 2016's Story tab, Vera's panel "Inferred". |
| 43-Z7 his three web rings | `era_links.json` 1997 | 1997's Images tab, "Pages of the time": the three rings, each "In the piece: the Walking-Out Ring"; WebRing and mIRC without one. |
| 43-Z8 the footer | `era_sites.json` `updated` | "Updated 5 December 2026" at the foot of each site. |

Job 43 Part F's own list: `HEADSET_CHECKLIST_JOB43F_2026-12-05.md`.

## Added by S458 (6 Dec): 1997 and 2003 matched to their real period

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 44-A1 the letters | `theme/fonts.ts` `withFace`; `public/assets/fonts/` | 1997 and 2003: windows in their year's face, pages in Times or Verdana, the typewriter face in Notepad, the IRC chat, the boot, the letter, the FAQ. Readable at the desk? |
| 44-A2 Seekr | `s1_browser.json` `resultsPage`, `directory` | The results' figures, sizes and dates; the directory's colon path, bold categories, italic counts. |
| 44-A3 Relay32 | `s1_irc.json` `relay`; `irc.ts` | The white channel, the green "***" lines, "@MentorRob" first, Rob's window under it (9 lines). |
| 44-A4 Harbor | `s2_forum.json` `_docS458d`; `web2003.ts` | The picture buttons, the photo squares, Who is Online, the three choices. |
| 44-A5 the messenger | `s2_caleb.json` `window` | The bubbles inside "caleb - Conversation"; "caleb is typing a message…" in the status bar. |
| 44-A6 the rainbow | `s1_browser.json` `college.rule`, `pages.rainbow`, `pages.observance` | The college page's thin bar; the two new pages, from Seekr's second page and the ring. |

Job 44 Part A's own list: `HEADSET_CHECKLIST_JOB44A_2026-12-06.md`.

## Added by S459–S464 (6 Dec): 2016 matched to its real period

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 44-B1 the phone | `theme/phone.ts`; phoneE3 `drawLock`, `drawHome`, `drawInbox` | Android 2016 to look at: the bar, the arrow, round icons, the padlock still a button. Readable at the desk in Roboto? |
| 44-B2 the chat | phoneE3 `bubbleLay`; `s3_maiden.json` `_docS461` | TODAY at the top, the names in colour inside the bubbles, the times inside: who said what? |
| 44-B3 the review | phoneE3 `drawReviewMark` | "removing…" on the name's row inside the bubble it removes. |
| 44-B4 GracePlatform | graceQueueLite `drawSignIn`, `drawTile`; trainingPanel `drawStepper` | The sign-in card, the stepper, the cards with their pictures across the top. |
| 44-B5 the tour | graceQueueLite `drawWelcomeRing` | The screen darkens around what the card shows. Too dark? |
| 44-B6 the labels | fonts.ts `e3` weight 500 | Medium, lighter than the old bold: readable at the desk? |

Job 44 Part B's own list: `HEADSET_CHECKLIST_JOB44B_2026-12-06.md`.

## Added by S466–S469 (6 Dec): the headset's pulse and the controllers drawn

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 44-C1 the buzz | xrInput `choose`, app.ts `xrPressLit` | Can you feel it on a lit button? Nothing on a miss? |
| 44-C2 the first moment | xrFrame `setLesson`, app.ts `tickXrLessons` | The yellow card with the trigger lit beside where you point; gone with the first press. |
| 44-C3 Controls | xrFrame `drawControlsPicture` | Both controllers; each button you press turns dark blue with its words. |
| 44-C4 How to look | setup.ts `drawWindow` (headset) | The head turning and the controller with its trigger lit. |
| 44-C5 the grip and the stick | app.ts `tickXrLessons` | The card on the first thing you can pick up (grip) and the first long page (stick); after you carry once, the small hand icon again. |
| 44-C6 Lamby's Show me | app.ts `lambyLessonKey` | The card with the trigger while Lamby points; B or Y puts it away. |

Job 44 Part C's own list: `HEADSET_CHECKLIST_JOB44C_2026-12-06.md`.

## Added by S471–S483 (7 Dec): 1997 and 2003, from the history

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 44-D1 the BIOS screen | os.ts `drawReinterpPost` | Long enough to read its last two lines (PROFILE SERVICES, CLASSIFICATION … STANDBY)? |
| 44-D2 the Welcome screen and the webcam | os.ts `drawE2Welcome`; app.ts the LED on `accountability.alerting` | The tile reads; the camera on the monitor's top edge, its light red during the alert. |
| 44-D3 the poster | app.ts `turnPoster` | After the pledge, turn round and back: do you notice the pledge card? |
| 44-D4 sound: the MIDI and the TV spot | os.ts `sync1997Loop`, `syncSpot` | ■ stops the music; the spot plays in the headset while the music waits. |
| 44-D5 the 2003 pages | web2003.ts `drawPending`, `drawPrintDialog`; testimony.ts `drawIntro` | Harbor's gate, the Print dialog (not in the headset), the counter, the Flash intro and Skip Intro. |
| 44-D6 the carries | xrFrame `setLesson` (the side), app.ts `tickXrLessons` (felt) | Left hand: the card on the right of where you point. Diary open: no grip or stick card. |
| 44-D7 the frame rate | tools/s396-drawcalls-probe.mjs: 1997 worst 37 → 38, 2003 45 → 45 (one more while the webcam's light is on); budget 75 | Does 1997 or 2003 stutter when you turn? |

Job 44 Part D's own list: `HEADSET_CHECKLIST_JOB44D_2026-12-07.md`.

## Added by S485–S487 (7 Dec): 2016, from the history

| check | the Mac finds it by | what only your eye can judge |
|---|---|---|
| 44-F1 the end screen | graceQueueLite `drawRenataStudio` → e3EndScreen.ts `drawEndScreen` | Her story done, press Play on the published version: in its last five seconds the end screen lies over it. Her last line readable? |
| 44-F2 the report | graceQueueLite `drawSendLine` (View report) → e3Report.ts | After the send, View report, then Back to the film. The Trending row at its foot: the platform's, blaming no one? |
| 44-F3 the group's page | phoneE3 `drawGatherGlimpse` (the review's lead) | Open the group from "GracePlatform is reviewing this group": the gather header under the bar. Long enough? Folds calmly? |
| 44-F4 Bea's story ring | phoneE3 `drawStoryRing`; phone.ts `dateWidget` (stacked) | On the home, beside the date card: "Bea · 21h". Noticed? Readable? |
| 44-F5 the chip | placesList.ts (Áine's card) | "from: a public post" on her card's top right. Readable in the headset? |
| 44-F6 2016's light | data/room/cluster.json rigs.e3 (`zoneW`); cluster.ts E3_LIFT | Golden-pink, the lamp the warm source: calm, not dark? Malta's lift still felt? |
| 45-B1 the camp's spot, beside the words | web1997 `drawSpotBox` | The camp page: the movie's box on the right, every line of the page whole. Press it: a short loading band, then the film. Followable in the headset? |
| 45-B2 its captions | web1997 `drawSpotBox` (s1_browser.json `spot.captions`) | Each spoken line under the bar while it is said. Readable in the headset? |
| 45-B3 its sound | os.ts `syncSpot` (film channel) | In headphones: lighter than the sampler, the beat and the YES as they were. Comfortable? The page's MIDI stops while it plays. |
| 45-B4 its end | os.ts `syncSpot` | At the end his last look stays; ► plays it again; leaving the page stops it. |
| 45-B5 the film, sharper | tools/spot97 (640 × 480), web1997 `drawSpotBox` | Your notes: "quite difficult to read in the headset"; "go with 360p or even 480p, we want to see it". The film is 640 × 480 now (pixel for pixel in the headset; was 160 × 120). Can you see it now? |
| 45-B6 the thumbs-up | tools/spot97 draw.js `thumbsUp()` | In the mirror shot (about 0:19–0:22) he gives his reflection a thumbs-up, and the reflection's comes a beat late. Does it read as a thumbs-up at a glance? (It had read as a middle finger; redrawn in S494.) |
| 45-C1 the camp is a week | data (s1_browser, s2_forum, the 1997 form, aim), printArt, tools/spot97 | Your "Yes, rename it": Summer Youth Week, Sat 12 – Sat 19 July. The page, the film's cards and its line ("Give your son a week away from the world."), the poster on his wall, the 1997 form's ad, 2003's file. Does it read as one camp, one week? Does the new line sit in the music as the old one did? |
| 46-A1 the 2026 set in both eyes | src/room/teachingTv.ts `xrBesidePlan` (two eyes), data/room/teaching_tvs.json 2026 `xrBeside` | Your E8: the set beside Maya's screen was cut by the left eye's edge. Bring HEDGE™ (L's Bring it, or a press on the set on her shelf): it stands to the right of the screen, smaller than before (about 0.6 of its old size). Turn your head about 24° toward it: is it whole in both eyes, and is the screen still there beside it? |

Job 44 Part F's own list: `HEADSET_CHECKLIST_JOB44F_2026-12-07.md`.
