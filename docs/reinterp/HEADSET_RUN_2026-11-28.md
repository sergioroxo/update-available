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

---

# Part 2 (11:39–12:32, Mac clock) — the controller line, the phone game, the popping A/B, then 2026 and the Close

*His transcription `~/Pc_Simulation/Audio from HEadset/28 Nov _ part 2/28Nov_part2_clock.tsv`, moved to Mac time by about
−560 s (the hands line 11:43:49, entering 2026 11:56:26, "Catch me up" 12:00:22, the Close's line 12:17:31). The report now
finds 25 of 29 items. 2026 in VR 11:56:26 → 12:32:35: median 89 fps, 16 reads under 60. His closing words: "there's a lot of
information here … You need to do a lot of deep researches … deploy agents … combine all of this information and add to the
research elements."*

## The headset (XR)

20. **G · The controller line** (36-A, 40-C4): after a pinch the line showed once (11:43:49) and the trigger took it down: "I
    pressed it and it got away. So it's almost there." He learned the Quest's own switch (double-tap the controllers).
21. **P · The phone game** (39-D): 61–77 fps while it played (11:44:26–11:46:54), mostly near 72: "It's 60, it still goes
    down … it seems to be kind of stable."
22. **P · The popping is neither the batching nor the seat cull** (39-E): as it is, "the wick is not present on the table …
    the poster, the mouse, the mug … LambyVision popping in … all the things that are facing to the side"; with `&nobatch=1`
    (11:51:55–11:53:16, ~100 draws) "same as before"; with `&noseatcull=1` (from 11:53:49) "not really changed … I can even
    see on the other side of the screen. The transparency." So the cause is elsewhere (per-eye frustum or bounds in XR, a
    retained layer, a one-sided or depth-sorted material): the A/B rules both suspects out.
23. **P · Entering VR in 2026 moved the table away** (11:56–11:58, twice): "I started and it just moved the table away from
    me again. It keeps on doing this … it's fixated on one side, on one angle."
24. **P · 2026's headset prop answers the grip**: "when I press the side button on the right controller the headset pops in
    and out"; "why is the headset now in front of me and why is there no lamp"; and with the menu button, "the audio from the
    room just appeared".
25. **P · The console game (2026) drops to 22–54 fps for ~90 s** (12:08:45–12:10:17, 72 draws): the same class as 2016's phone
    game before S430 D. It also "has no sound, no music", and "this has [a] fictional conversion app which needs to be removed
    from the game".
26. **P · The debug plate should walk with the head** (review tool): "if I wanted to go back and understand the draw calls then
    I cannot see them."
27. **P · Joystick scrolling everywhere**: "add to the list of controls that you can scroll with the joystick and make sure
    that all of the scrolling actions can be used [with] the joystick." Again his idea: "some sort of [diagram] on the
    controllers so we can see where the buttons are", for people new to headsets (research).
28. **P · The Close's camera**: "we're jumping into the middle of the chair, like to the arm of the chair … the screen should
    have stayed there on the table"; "the camera should rotate, not force you to see to the other side"; Shepherd's "Join in
    VR": "the VR headset should come to my face".

## 2026 (his direction, at length)

29. **The opening is too fast and too much.** "It should start by the good morning and then show you the catch-up"; the top
    bar ("1,204 things handled for you"), Ask L for help, L5 Premium: "why do we need all of this repeated information from L
    … we would need to calm down on the amount of references … either there or there, and I think the status bar is the
    best one". "Can the system be on this side?"
30. **Next, not timing.** "How did we just jump to the mail? … this needs kind of like a next button system so it's not
    relying on the timing because some people will read it faster … a recap system of going next next next."
31. **A real assistant, real designs.** "If this is playing as inside of a ChatGPT it should have the design of it, not this
    fake design aesthetic"; the news "doesn't read as a news article … doesn't read like a browser … like any of the designs
    of the time"; "no spacing of the text … doesn't read as a real layout"; "put your assistant here on the side … the window
    of the assistant and you're chatting with it, much closer to what ChatGPT is and Claude: do a deep research on this".
32. **The catch-up shows its work, step by step.** "The catch-me-up would do that animation of opening your Finder folder,
    opening your email … it collects that information and makes a summary of it, and then shows it to you, and you go step
    by step." "If it's controlling your computer right now, then you're giving away the important element … that these
    generative systems can take over your control."
33. **Guidance, then the loss of autonomy, in two steps.** "This is guiding you. And after a little bit, it will just start
    playing for you. So you have to lose your sense of autonomy." "In the first part, you have access to your computer, and
    then you become ingrained inside of the LLM … a two-step of the agent." His proposal: "L makes the video for us and then
    with that video you are forced to install Second Thoughts, and Second Thoughts … creates the rest of the interaction that
    is much harder and harsher."
34. **Second Thoughts: gentle, not garish.** "The colors of the Second Thoughts, this is too much"; "it doesn't help with the
    black and yellow"; "this design doesn't work at all, it's too aggressive … a system that preys on the weaponization of
    care, preys on the fact that it uses a language of love, and this is too garish … it showcases the evil side of it and we
    don't want to showcase it directly"; "it needs to be gentle visually". The wellbeing review: "why is this so different
    from the rest?" "Take control back doesn't need to be there." Liked: "I love the Second Thoughts manipulating the stuff,
    it's very good … I like that it was grabbing stuff from the computer"; "the memory updated works better this way".
35. **Things he could touch or not**: "there's a confusion of things that I can touch or not"; the sponsor line "Free from 18"
    "doesn't read [as] what you intend".
36. **Shepherd: slower, and a real session.** "I love that you can see the space becoming [smaller]"; "much better than it was
    before but it needs to be much slower … a lot of overlapping"; "it doesn't ask you questions about exploratory therapy …
    we need to include a full therapy session and the photographs are part of it." The video: always play and pause.
37. **Junie and Rae**: their arrival "still a bit strange … look into visual cultural references … how does Discord handle this
    or Zoom". **"Junie shouldn't control my screen to go to the TransJesus because that would be repeating the manipulation."**
38. **The stream's fund line — his ruling**: the stream reads "for Maya's name change" (`s4_acts.json` `fund`). "This is not
    for Maya's name change, don't do this because she's already Maya, that would be conversion therapy … add that note to the
    research … the system failing to understand … conversion therapy." Take it out.
39. **Less on the way**: "maybe we don't need to see the web pages from Mum"; HEDGE (the parents' course) "closes by itself so
    it doesn't give me time"; LambyVision "didn't appear at all as a suggestion" (2026's set only comes through Mum's link).
    "The clock is not real" (2026 still not the time of day). "The popping in the sound, up and down with the text, it's kind
    of annoying." Liked: "I love that you changed the colors of the room."
40. **Visual culture, for the whole piece**: "all of the visual cultural references that we have on the project, we need to
    match it with real examples and the mood boards of those real examples. This is something that is lost and something
    that I can help you with, but if not it's something that you need to do a deep research on." **→ TODO.**

## The Close

41. **The network over your head**: "the stars information should be at the top, like the previous version, where there's a
    huge cloud on top of you … the production script, the lexicon, APA, NARTH … right here at the top of it, so we have more
    space to read"; "the network mesh should be on top of me". Daniel's CRT with L's messages "should still keep being there on
    the table, it should not move … this should appear right in front of me or follow me".
42. **The cards' figures** (his to word; the Close cards are his): "For trans people it was nearly 1 in 2" beside "today
    pressure to change is twice as high for trans people": "That's repetition. Choose one … probably just 'today pressure to
    change is twice as high for trans people' and for everyone who experienced it '3 in 4 said they would never agree to
    it'." And: "it doesn't invalidate that conversion therapy still exists for non-trans people … that needs to be clear at the
    end … the tendency now is more against trans people, even by LGB organizations, but that doesn't mean there isn't
    persecution against LGB people."
43. **Players and panels**: a playing video "should pause the sound of the Close"; "the media panel should have … a subsection
    so you can jump quickly"; "the players should have the same thing of play, pause, jumping ahead, even for the songs"; "I
    love that you added the lyrics of the song"; "Bootcut. Broken." (to check); "put on a designer hat and … make it more
    cohesive". Liked: "it makes a lot more sense now, the Close … I really like it."
44. **The Lexicon**: "should the lexicon be something outside of this, so people can look into it"; "it's showing me click
    areas of the panels behind it"; "missing … a button to open the machine's page".
45. **Jumps from the Close**: "I jumped to Vera and it did jump … but the song kept on being here"; "it doesn't let me jump to
    the Close."
46. **? · The menu's Leave**: "shouldn't it also go to the fake Wikipedia page?" (to answer).
