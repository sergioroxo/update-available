STATUS: live

*The short run of 28 Nov 2026, part 1 (orchestrator S357hj). Read by the orchestrator from the headset's pictures, the game's
log and his own recording (his transcription, `~/Pc_Simulation/Audio from HEadset/28 Nov_part1/28nov_part1_clock.tsv`, moved
to Mac time by −281 s: checked on three moments, the menu's Recentre 10:05:34, the Meta button 10:06:34, the welcome 10:16:17).
Spot-checked against the code where a cause is named. Frames, sheets, the pads probe and the report are local
(`out/trial-2026-11-28/`, untracked). Part 2 (steps 5–7 and, if he wants, 2026) comes after his break.*

# Headset run, 28 Nov 2026 (part 1) — 2016 from Sign in to the update's terms

Quest 3, live build 21c2b34 (the bundle `index-C07ZrBwo.js`; the plate reads `build 4bc1264`, the docs push after it), entered
through the debug panel's Enter VR (39-F works). In VR 10:02:50 → 10:31:03 (Mac clock). The report: 17 of 29 items found.
Frame rate in VR: median 81; 50 of 317 reads under 72, 18 under 60 (below). Peak draws 76.

Key: **P** = a problem in the piece · **Q** = the Quest itself · **G** = something he liked · **C** = his call.

## What worked (G)

1. **Recentre is a cut** (39-A): "It didn't do any fade … which I widely appreciate"; the Meta button the same.
2. **The welcome came in order** (40-A): Sign in 10:16:17 → Show me around → five tour cards → Lambient's consent (10:17:56)
   → This week → Begin (10:18:45). Step 2's refusal chain: "I'll ask you more kindly … I like this very much."
3. **Scrolling** in Bea's news: "I like this scrolling action now"; "Oh the joystick, it works" (the thumbstick scrolls).
4. **Bea's Malta preview** opened on his tap and Back returned (40-B3, 10:27:20 → 10:27:26).

## Problems (P) and the Quest (Q)

1. **P · The seat is still behind the chair** (39-A). On arrival "my starting position is on top of the back of the chair",
   and after both recentres "outside of the chair … I should be there in the middle of the chair, closer to the screen".
   The plate after the Meta button (frame 100642): `head −0.02 −0.08 0.22 · yaw 5`, `room shift 0.15 0.00 −0.01`. S430
   measured 0.0 cm in an emulated session; the Quest says otherwise.
2. **P · Match my table never takes a controller** (39-B), three tries. Cause, measured (`pads-table.jsonl`, 5 reads a second,
   10:14:13–10:14:46): the left controller lay on the table with 0.0 mm movement over 1.5 s, 0.38 m below the eye (the rule
   is 0.2–0.85) — every rule passed except `touched`. **The Quest Browser reports gamepad button 7 as touched on both
   controllers at all times** (in the hand and lying down), buttons 8–10 often; `xrInput.controllers()` counts any button
   (`some(b => b.touched || b.pressed)`), so a lying controller always reads "in a hand". Fix: count only the xr-standard
   buttons 0–6. Where the desk would have gone: 0.7608 − 0.03 = 0.731 m against the desk top's 0.750 m, about 2 cm lower (his
   first word: "It's too high"). His ideas: "Maybe we need a visual element here telling us?"; and for every control, "a
   way of showcasing the controller … the trigger illuminated".
3. **Q · The Quest switched to hands** while a controller was down (10:08:23 pads 0 · hands 2; frame rate 51–57 then). He
   changed the Quest's own hand-tracking switch setting to try it, and asked: **"please let me know after we did all of these
   tests to turn it back on"**.
4. **P · The popping is still there** (39-E): "a lot of clipping in and out of stuff when I move"; in the tour, "the panels
   there on the side are clipping out and in". The A/B is step 7 of part 2.
5. **P · Before Sign in, the guide pointed at the Start menu** (frames 101241–101305): "Have you checked the Start menu? · Take
   me there" came while he stood at Sign in (busy in the game menu); Take me there opened the Start menu. His words: "kind of
   broken … it goes to the grace platform. It doesn't come from Lambient." At Sign in the one thing to do is Sign in.
6. **P · "Four steps", then five numbered things** (40-A): the welcome says "Your training has four steps" and lists the tour
   as chips numbered 1–5. "So it's four steps but then we have five steps on our tour? Confusing."
7. **P · NOW is promised, "Start here" is shown**: the tour's lesson card says each lesson is "marked NOW"; the lit card on
   the board says "Start here" (`s3_queue.json` `lessonLit`). "Where is it marked now? It says start here."
8. **P · This week's one line is unclear, and Begin skips the board**: "Heartwood, Session Two · on the set by the door" —
   "Set. TV? Set, maybe?"; then Begin opened Step 2 at once: "a bit confusing because we're showing the panels but then jump
   to it."
9. **P · Heartwood never came** (39-C not met). Step 2 was done 10:20:38; he opened Step 3 at 10:21:15, before the Mentor's
   message had been read and the board had rested. Since S428 the offer is never due once Step 3 has been opened
   (`app.ts` ~1116, `!placesOpened`), so the set stayed dark by the door for the rest of the era (no `guide:tvcall` in the
   log), while This week names it. Content that cannot be met, for a player who goes straight on.
10. **P · Step 2's two lines read as a contradiction**: "Name the dependency, not the person" and "We say dependency. A name
    can hurt someone." — "Are we teaching why dependency is wrong to say? … a bit contradicting."
11. **P · The arrows under the photos** (frames 102153–102206): "What are these arrows under the photos? … Why are they here?"
12. **C · "Nothing to press. Lambient shows you."** (Steps 2 and 4): "No, it should not be that … I think we need to be the one
    to press it. Either we're showcasing an example and we see an image of it, and then we replicate it, or it doesn't make
    a lot of sense."
13. **P · Text in the headset** — "the whole straight lines are all serrated. All very blurry"; the mothers' scripts, "this is
    a lot of text". The plate: 25.0 px per degree on average, 19.1 at the centre. T57 (`?quad=1`) is the planned test.
14. **P · Lambient after the training** (10:24:14): "Nothing here needs you now. Your phone is on the right." — "it didn't
    show me what I need to press"; and a jump in the picture there ("feels like it's an overload").
15. **C · Kindredraft's second press**: "See what you wrote … Maybe this doesn't need to be a two button. It could just be one
    panel … so we can reduce the amount of clickings."
16. **P · A group line he could not read**: Hanne's "read that again susan" — "What does that mean?"
17. **P · The end felt stuck again** (16-17b/16-18): after "Review could not keep up." (10:28:51) nothing moved until he went
    back to the inbox (10:29:48): "now it's stuck. So, what's happening? … oh so I need to get out of the messages for this to
    advance". The gate (S428) is her act: forward the link, or close the group. In no picture of that minute is
    "↪ Forward the link" visible at the bottom of the group (zooms 102905, 102931): check whether it is drawn below the
    Handset Window's visible edge in VR. Lambient's answer then (10:29:23, `guide:chain-end`) was "Nothing here needs you now.
    Your phone is on the right." — while the phone was in front of him.
18. **C · The phone in the training**: "we cannot just ignore the fact that we have a phone … we had no interactions with the
    phone other than just to pop in the messages."
19. **P · The update screen runs at 49–61 fps with only 44 draws** (10:29:55–10:31:03): a per-frame cost on the notice and
    the terms, not draw calls.

## Not done in part 1

- 36-A, the controller line: never shown (the log's `line` stayed false). 39-D, the phone game: not played. 39-E, the A/B:
  for part 2.
