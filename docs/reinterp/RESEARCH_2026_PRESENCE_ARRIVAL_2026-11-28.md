STATUS: live

# Research: how friends arrive in 2026 — presence, calls, lives and sign-ins (Junie and Rae, beats 10–11)

*28 Nov 2026. A research helper for the orchestrator (T109; his headset run of 28 Nov, `HEADSET_RUN_2026-11-28.md`
points 36–38). Research only: nothing in the code or data was changed. Method: web searches and page fetches, read
against the build as it is (`data/dialog/s4_acts.json` act3.b10 and act4.b11, `src/desktop/apps/e4ActThree.ts`
beat10, `e4ActFour.ts` beat11, `data/dialog/s4_ball.json` stream). As in `RESEARCH_COMMONS_STREAM_2026-11-10.md`:
**O** = the page was opened and the claim read there; **L** = seen only in a search listing or a page that refused the
fetch (Discord's and Twitch's help centres both returned 403 or nothing). Nothing was downloaded. Button labels are
quoted because they are labels; no source is quoted beyond a few words. Real product names appear in this document as
research only — never in the piece (section 4).*

---

## 0 What he said, and what is built now

**His words (28 Nov, part 2).** On the arrival: "still a bit strange … look into visual cultural references … how does
Discord handle this or Zoom". On the stream: **"Junie shouldn't control my screen to go to the TransJesus because that
would be repeating the manipulation."** On Shepherd, the act the friends break into: "it needs to be much slower … a
lot of overlapping". On the fund (point 38): take "for Maya's name change" out; she is already Maya. His earlier call
(20 Nov, 26-21) still stands beside these: "maybe we don't need to accept Junie entering or the link and maybe it's
just she invades the system to try and protect us", and Junie needs a presence, "it's not a pop-up".

**What plays now (measured from the code, not from a run).**

- Beat 10 (`e4ActThree.ts` beat10): Junie's tell is read alone (good). Then, in about **4 seconds**, the first sign-in
  chip and Junie's tile, Junie's cursor, the second sign-in and Rae's tile, Rae's cursor — while Shepherd's picture,
  its "Becoming 99%" ring and its "Sent as Maya" notes are still on the glass. The friends' cursors then open Settings
  on **her** screen and press Remove twice. If she does not press **Yes** within `yesSeconds` (40 s), **both cursors
  press it with her** (`!pressed` branch).
- Beat 11 (`e4ActFour.ts` beat11): Junie's "i know. come in." and the link land in her thread; then **Junie's yellow
  cursor moves to the link and presses it** ("her friend opens it for her … never the system's"). This is the moment
  point 37 names.

So the "strange" has three parts: the friends arrive in the **system's** voice (two security chips) before their own;
everything arrives at once over a session that is still running; and the friends' hands do on her screen exactly what
the system's hand did all act long (open, press, move her on).

---

## 1 Reference table

*Look and pacing = what appears first, how long it stays, what the user must press. "Date" is the page's date where it
has one.*

### 1a Discord (the 2026 reference for a trans teenager: see 1g)

| # | Product · moment | Look and pacing | Source (O/L, date) |
|---|---|---|---|
| D1 | Discord · a friend's Go Live | A red **"Live"** badge sits beside the streamer's name **inside the voice channel's member list**. Nothing opens by itself: the viewer hovers the name and presses **"Join Stream"** (Discord's own help calls it "Watch Stream"). The stream opens in the viewer's own window. | How-To Geek, 2 Apr 2020, https://www.howtogeek.com/664048/how-to-stream-through-discords-go-live/ (O); Discord help https://support.discord.com/hc/articles/360040816151 (L, 403) |
| D2 | Discord · "X is live" push | Sent only if the streamer ticks "Notify my friends in this server"; a streamer can send one every **15 min**; a friend gets at most one per **6 h**. The push is an invitation ("join in!"), not a jump. | Go Live Streaming Push Notifications FAQ, https://support.discord.com/hc/en-us/articles/4416120444311 (L, 403; text from the search listing) |
| D3 | Discord · Activities (watch/play together) | Friends' current activities appear in a list above the member list, each with a **"Join"** button; you see what friends are doing in chat, profile and member list. Presence first, then a button. | Discord blog, 24 Sep 2024, https://discord.com/blog/discover-more-ways-to-play-with-apps-now-anywhere-on-discord (O) |
| D4 | Discord · voice invite and DM calls | 2026: a new voice-invite card names the server and channel and **how many people are in it**; on mobile a **confirmation step** now follows the DM call buttons (to stop accidental calls); a fix for the system ring that kept ringing after the call was answered. | Discord patch notes, 4 Jun 2026, https://discord.com/blog/discord-patch-notes-june-4-2026 (O) |
| D5 | Discord · status | Four core statuses, read by colour and shape: online (green circle), idle (yellow moon), do-not-disturb (red minus), offline. | Discord Social SDK design guidelines, https://docs.discord.com/developers/discord-social-sdk/design-guidelines/status-rich-presence (O) |
| D6 | Discord · joining a voice channel | No ring: you see who is in the channel (avatars under its name; a ring lights round whoever speaks), you press the channel, and a short **join chime** plays for those already inside. Users ask for ways to mute it, and report it playing before audio connects. | Discord feedback forum, e.g. https://support.discord.com/hc/en-us/community/posts/13681699327895-Voice-user-join-sound (L); speaking ring: BetterDiscord issue https://github.com/BetterDiscord/BetterDiscord/issues/1569 (L). [VERIFY SOURCE] for an official page |
| D7 | Discord · new login location | An email asks the owner to **"Verify Login"** when the account is used from a new place or device. | Discord blog "Keeping Discord safe and sound", https://discord.com/blog/keeping-discord-safe-and-sound (L) |

### 1b Video calls: Zoom, Google Meet, FaceTime, SharePlay

| # | Product · moment | Look and pacing | Source (O/L, date) |
|---|---|---|---|
| V1 | Google Meet · asking to join | The joiner sees a pre-join screen (the "green room"), types a name if not signed in, presses **"Ask to join"**, and waits until someone inside lets them in. If the organiser is absent, an outside guest's request stalls. | Google Meet Help, https://support.google.com/meet/answer/9303069 (O); known issues https://support.google.com/meet/answer/7290456 (L) |
| V2 | Google Meet · the host's side | Since 2023 requests sit in the **people panel**, not in a dialog that blocks the call; hosts Admit or Deny each. Since March 2026 a **second queue** holds requests "more likely to need a closer look", and its **default is to deny**. | Workspace Updates 7 Jun 2023, https://workspaceupdates.googleblog.com/2023/06/admitting-or-denying-join-requests-google-meet.html (O); 24 Mar 2026, https://workspaceupdates.googleblog.com/2026/02/safeguarded-guest-admit-flow-in-google-meet.html (O) |
| V3 | Zoom · waiting room | The host's Participants icon flashes and a pop-up offers **Admit**; a join/leave chime is a meeting-wide setting. | Cornell IT, https://it.cornell.edu/zoom/admit-zoom-attendees-waiting-room (L); Zoom Community threads (L) |
| V4 | Zoom · remote control | Someone watching a shared screen chooses **Request Remote Control → Request**; the sharer must press **Approve**; the status bar turns yellow; **the sharer takes control back by clicking anywhere**, or "Abort Control". | University of Oslo IT, https://uio.no/english/services/it/phone-chat-videoconf/zoom/help/remote-control.html (O) |
| V5 | FaceTime · joining from a link | The joiner presses **Join**; people already in the call see a **waiting notification at the top** and press Approve or Decline (Mac guide). | Apple, FaceTime User Guide for Mac, https://support.apple.com/guide/facetime/join-a-call-from-a-facetime-link-fctm2cd42547/mac (O) |
| V6 | FaceTime / SharePlay · watching together | The shared show is offered inside a call; each person taps **"Join SharePlay"**, and **each device plays its own copy** (everyone needs their own access). Watching together never means someone else drives your screen. | Apple, iPhone User Guide, SharePlay, https://support.apple.com/guide/iphone/watch-listen-or-play-together-using-shareplay-iph861568c10/ios (L, listing) |
| V7 | FaceTime · remote control (iOS 18 →) | The viewer asks; the sharer sees a request and taps **Allow** or **Don't Allow**. Allowed: "your own taps, swipes or typing take priority"; **Stop** ends it. Declined: screen sharing goes on and the other person **can still draw on your screen to point**. Contacts only; some settings and payments are locked. | Apple, iPhone User Guide, https://support.apple.com/guide/iphone/request-give-remote-control-a-facetime-call-iph5d70f34a3/ios (O); BGR, 11 Jun 2024, https://bgr.com/tech/shareplays-new-remote-control-feature-in-ios-18-and-ipados-18-will-save-my-relationship-with-my-parents/ (O) |
| V8 | Figma · Spotlight (the counter-example) | A presenter presses "Spotlight me"; everyone in the file gets a prompt and **is pulled into following after a few seconds unless they press "Not now"**; followers leave with "Stop following". | Figma Help, https://help.figma.com/hc/en-us/articles/360040322673 (O) |

### 1c Messaging: WhatsApp, iMessage, Instagram

| # | Product · moment | Look and pacing | Source (O/L, date) |
|---|---|---|---|
| M1 | WhatsApp · group call | A group call rings (a lighter ringtone for groups); **Ignore** does not end it — you can join later from the Calls tab while it lasts. The call info screen shows **who is already in and who was invited but has not joined**. | WhatsApp blog, 19 Jul 2021, https://blog.whatsapp.com/never-miss-a-group-call-again (O); TechCrunch, 18 Oct 2021 (ongoing-call icon on the group's picture), https://techcrunch.com/2021/10/18/whatsapp-is-integrating-its-joinable-calls-feature-directly-into-group-chats/amp (L) |
| M2 | iMessage · typing (iOS 26) | Three moving dots in a bubble; since iOS 26 **group chats show who is typing**. Timings are not published (one 2026 test: dots stay ~90 s after the first character). | Apple Newsroom, 9 Jun 2025, https://www.apple.com/newsroom/2025/06/apple-elevates-the-iphone-experience-with-ios-26/ (O); 9to5Mac, 12 Jan 2026, https://9to5mac.com/2026/01/12/ios-26s-messages-app-adds-five-great-new-group-chat-features/ (O); BGR test, https://bgr.com/2192532/why-imessage-shows-three-blinking-dots-explained/ (L) |
| M3 | Instagram · a friend goes Live | The friend's picture moves to the top of the feed **with a colourful ring and the word "Live"**; followers (or Close Friends) are notified; tapping the ring opens the broadcast. A viewer may **request to join** it; the host accepts. | Instagram Help (L, listing); Instagram blog, request to join, 2017, https://about.instagram.com/blog/announcements/new-request-to-join-a-friends-live-video (L) |
| M4 | Instagram · DM call | A full-screen call or, while in the app, a banner with **"Decline"** and **"Join"**; in a group thread the camera icon changes colour while a call is live, and tapping it joins. | Gadget Hacks, https://smartphones.gadgethacks.com/how-to/video-audio-chat-instagram-direct-messages-for-quick-calls-with-one-or-more-users-0182585/ (L); Later, https://later.com/blog/instagram-video-chat (L) |

### 1d Live streams: Twitch, YouTube, TikTok

| # | Product · moment | Look and pacing | Source (O/L, date) |
|---|---|---|---|
| L1 | Twitch · raid (the counter-example) | A streamer sends their audience to another channel; the raiding streamer has a **90-second countdown** (or "Raid Now"). In the 2017 design viewers clicked a prompt to go along; today third-party extensions sell an automatic "leave raid", which suggests viewers are now carried over unless they leave [VERIFY SOURCE]. Public asks to let viewers opt out go back to 2017. | Twitch API docs, https://dev.twitch.tv/docs/api/raids (O); Kotaku, 3 Nov 2017, https://kotaku.com/what-twitchs-new-raiding-system-means-for-streamers-1820129829 (O); Previews extension, https://previews-app.com/features/twitch-auto-leave-raids (L) |
| L2 | Twitch · a newcomer in chat | A **first-time chatter** highlight helps the streamer welcome new people; highlights are seen only by the streamer and mods, never by other viewers. | Twitch blog, 29 Sep 2022, https://blog.twitch.tv/en/2022/09/29/identify-quicker-and-engage-smarter-with-chat-highlights-and-cues/ (O) |
| L3 | YouTube · going live | Subscribers with "All" notifications get one "live" notification; at most **3 notifications per channel per 24 h**. Live chat has two views, "Top chat" and "Live chat". Paid **Super Chats** are pinned with a countdown ticker, longer the more is paid. | YouTube Help, https://support.google.com/youtube/answer/7389684 (L); https://support.google.com/youtube/answer/2524549 (L); https://support.google.com/youtube/answer/7288782 (L) |
| L4 | TikTok · LIVE | **18+ to go LIVE and to send gifts**; 16+ for DMs. Viewers can ask to join a multi-guest LIVE ("Apply"); the host accepts. | TikTok Community Guidelines, https://www.tiktok.com/community-guidelines/en/accounts-features (O); Screen Rant, https://screenrant.com/tiktok-live-broadcast-request-join-how/ (L) |

### 1e Account security alerts

| # | Product · moment | Look and pacing | Source (O/L, date) |
|---|---|---|---|
| S1 | Google · new sign-in | An alert "by phone or email" for a sign-in on a new device: **device type, time and location**; two answers, **"Yes"** or **"No, secure account"**. | Google Account Help, https://support.google.com/accounts/answer/2590353 (O) |
| S2 | Apple · new sign-in | A notification on her other devices, sometimes with **a map of the approximate location**; **Allow** shows the code the new device needs. The prompt waits until dismissed (users report it vanishing when a shared account dismisses it elsewhere). | Apple Support, https://support.apple.com/en-us/HT204974 (O); Apple Community threads (L) |
| S3 | Instagram · login activity | "We noticed a login…" with **"This Was Me"** and **"This Wasn't Me"**; the list of logged-in devices lives in Settings › Security › Login Activity, where each can be logged out. | Instagram Help, https://help.instagram.com/android-app/2761108904184084 (L) |
| S4 | Discord · new location | See D7: an email, "Verify Login". | (L) |

### 1f The operating system's grammar (2025–26)

| # | Product · moment | Look and pacing | Source (O/L, date) |
|---|---|---|---|
| OS1 | Apple · how loud a notification may be | Four levels: Passive, Active (default), **Time Sensitive** (for "an account security issue"; may break through Focus), Critical. Messages and calls are **communication notifications**: delivered by *who* sent them. Rule: never overstate urgency. | Apple HIG, Managing notifications, https://developer.apple.com/design/human-interface-guidelines/managing-notifications (O) |
| OS2 | Apple · what a person's notification looks like | Communication notifications show **a prominent sender avatar**, the sender always in the title, a group's recipients in the subtitle. | WWDC21 session 10091, https://developer.apple.com/videos/play/wwdc2021/10091/ (O) |
| OS3 | macOS · how long it stays | Alert style **Temporary** ("disappear after a while") or **Persistent** ("remain until you dismiss them"); grouping by app. | Mac User Guide, https://support.apple.com/guide/mac-help/change-notifications-settings-mh40583/mac (O) |
| OS4 | Apple · camera and mic lights | A **green dot** at the top of the screen when the camera is on; **orange** for the microphone. | Apple Support, https://support.apple.com/en-us/108331 (O) |
| OS5 | macOS Tahoe 26 · the menu bar | iPhone **Live Activities appear in the Mac menu bar** (a call, a delivery); the menu bar is "completely transparent" (Liquid Glass); Call Screening **answers unknown callers for you** and asks who they are. | Apple Newsroom, 9 Jun 2025, https://www.apple.com/newsroom/2025/06/macos-tahoe-26-makes-the-mac-more-capable-productive-and-intelligent-than-ever/ (O) |

### 1g Who uses what (why Discord is the right reference)

| # | Finding | Source (O/L, date) |
|---|---|---|
| W1 | In the Trevor Project's 2024 survey (18,663 LGBTQ+ people aged 13–24), **53% of trans and nonbinary youth felt safe and understood on Discord** (30% of cisgender youth); TikTok led overall (59%), Discord second (45%). | Trevor Project research brief, 17 Sep 2025, https://www.thetrevorproject.org/research-briefs/online-experiences-and-mental-health-of-lgbtq-young-people/ (O) |
| W2 | A 2026 co-design study ran a private Discord server with LGBTQ+ youth aged 13–18 and credits its privacy with their sense of safety. | JMIR Formative Research 2026, https://formative.jmir.org/2026/1/e80852 (L; the page did not load) |

---

## 2 The shared grammar, in plain words

1. **Two voices, never mixed.** Every platform keeps the *system's* voice (security: a device, a place, a time, "was
   this you?") apart from a *person's* voice (a face, a name in the title, their own words) (OS1, OS2, S1–S3). A friend
   never arrives as a "new sign-in". When she does, the account is treating her as a threat. That is what our system
   thinks of Junie, and it is why the arrival reads strangely: we meet the friends first through the system's eyes.
2. **Presence comes before contact.** You see who is there before anything rings: the names under a voice channel,
   the LIVE badge beside a name, the ring round a profile picture, "who is in, who was invited" (D1, D3, M1, M3). A
   friend's arrival is first a light: a face, a name, something going on. The ask comes after.
3. **An invitation waits. It does not open itself.** Join Stream, Join, Ask to join, Join SharePlay, Approve: in every
   real product the person on the receiving end makes the last press (D1, D3, V1, V5, V6). Joinable calls stay open
   after you ignore them (M1). Platforms also ration their asks: one Go Live push per 6 hours (D2), three live
   notifications a day (L3), a confirmation before a call (D4).
4. **Only two patterns move you without your press, and both draw complaints.** Figma pulls you into following "unless
   Not now" (V8); a Twitch raid sends an audience to another channel (L1), and people have asked since 2017 for a way
   to opt out. These are the grammar of a host, or a platform, taking you somewhere. They are our system's grammar.
5. **Another person's hand on your screen needs your Allow, and your hand wins.** FaceTime: Allow / Don't Allow, your
   own taps take priority, Stop is always there (V7). Zoom: Approve, then a click anywhere takes control back (V4).
   Declined, the other person may still **point**: draw a mark on your screen that fades (V7). Pointing is the
   friend's gesture. Pressing is yours.
6. **Watching together means everyone has their own window.** SharePlay plays a copy on each device (V6); Go Live opens
   in the viewer's own window (D1). Nobody's screen is driven to the show.
7. **Loudness follows urgency.** A security issue is "time sensitive" and stays until it is answered (OS1, S2). A
   person's message is delivered because of who sent it (OS1, OS2). A banner may fade, an alert stays (OS3). One thing
   is loud at a time.
8. **The room welcomes the newcomer, quietly.** A join chime for those already inside (D6); a first-time chatter
   flagged so the host can say hello (L2); the count goes up by one. The newcomer is not asked to do anything.
9. **In 2026 the machine answers for you, and suspicion is the default.** Call Screening answers unknown callers (OS5);
   Meet's new queue defaults to deny (V2); security alerts ask you to prove a friend is you (S1–S3). The piece's system
   only takes these 2026 defaults further.

---

## 3 Design brief: Junie and Rae's arrival in 2026

### 3.1 The principle

**The system takes; the friends ask. The system hurries; the friends wait. The friends act on the system, never on
her life. When they have done that one thing, they give the computer back, and then they knock.**

Point 37 is not a detail of beat 11. Act II's thesis is the hand on her machine (Second Thoughts' cursor "using your
computer": muting Junie, answering Dad, booking the programme). If the friends' hand does the same — opens her
Settings, presses her Yes after 40 s, opens her link — the visitor cannot tell care from capture. Real software
already draws that line (grammar 5): a friend may **point**, and may act on **their own** screen; the press on hers is
hers. Two presses in this stretch are hers, and each is the one thing lit on the glass: **Yes** (remove Second
Thoughts) and **Join** (the stream).

Tempo carries the same meaning. Everything the system says in 2026 is in a hurry ("Booked ✓ · today", "Everything
we've worked for today will be lost", "Stay with me, Maya"). The friends should be the only voice in 2026 that does
not hurry her. That is also his "slower": one thing at a time, each held for its reading time.

### 3.2 Two ways to stage the fight for the glass (his call)

- **Option 1 (recommended): their screens, her button.** The friends never touch her glass. Each tile shows **their own
  screen** (a small screen-share inside the tile, the way a call shows a shared screen): Junie's laptop on her
  account's settings, Junie's cursor on *her own* laptop pressing Remove. On Maya's glass arrives only what real 2FA
  sends to the trusted device: a request she alone can answer — *Remove Second Thoughts? · requested from Junie's
  laptop · Yes*. The system's cursor is then **the only foreign hand on her screen**, which makes the contrast
  visible. It drags the request away ("Securing your account…"); Rae sends it again from her phone. Cost: a
  screen-share inside a tile is small, and in the headset (about 25 px per degree, point 13) it must be big enough to
  read Junie's cursor, or carried by a line ("junie: removing it from here").
- **Option 2 (smaller change).** Keep the friends' named cursors on her glass for the fight, since they act on the
  system (Settings, Remove), but they **never press what is hers**. At the Yes, Junie's cursor stops beside it and only
  draws a ring that fades (V7's pointing). They sign out before the stream (step 9 below).

In both options, remove the `!pressed` branch where "the two cursors press it with her". See 3.5 for what replaces it.

### 3.3 The sequence, one voice at a time

*Durations are proposals, not measurements. "Hold" means `readHold` of the text plus air. Shepherd, L and the guide
say nothing while a person's words are on the glass, as now (felt). The system's band stays at its edge.*

| Step | What she sees | Whose voice | How long | Her press |
|---|---|---|---|---|
| 1 | Shepherd's last "Sent as Maya" settles; **the session's picture freezes and dims**, its ring stops moving. The overlap ends here. | — | 1.5 s of stillness | — |
| 2 | Junie's tell through the mute, as a person's message: her avatar, "Junie", her line (as built). | Junie (felt) | hold + 1 s | — |
| 3 | The system, alone, in its security voice at the AI's edge: *New sign-in · Junie's laptop · Was this you?* Its own default is lit, *Secure account* (V2, S1). It is not hers to answer. It fails: *Couldn't verify this device.* | the system | ~4 s | — |
| 4 | **Junie as a person**: her tile at the glass's edge lights up (head and shoulders in her own light, as built), with her name under it. Only then her cursor (Option 2) or her shared screen (Option 1). | Junie | tile alone 2–3 s; then her cursor or screen | — |
| 5 | Rae, the same three steps, only after Junie is settled: the system's alert → Rae's tile → Rae's cursor or screen. | the system, then Rae | ~8 s | — |
| 6 | The fight for the glass, **in turns**: a friend moves, the system answers, a friend moves again. Never two moving at once. | the friends / the system | as now, slower | — |
| 7 | *Remove Second Thoughts?* **Yes**, the one lit thing. Junie: "maya. press yes." Her cursor (Option 2) stops beside it and draws a ring that fades; it does not press. | Junie (felt) | until she presses (3.5) | **Yes** |
| 8 | What breaks (as built): Shepherd cut mid-word, the studio light drains, L stutters. | the system breaking | as built | — |
| 9 | **They give it back.** Their cursors go home into their tiles; the system reports its own loss in its flat voice: *Junie's laptop signed out. · Rae's phone signed out.* The tiles leave the glass. Her computer is hers. | the system | ~4 s | — |
| 10 | Her words restored, sent to Junie at last; Junie: "i know." (as built, from "i know. come in.", see 3.6) | her, then Junie (felt) | as built | — |
| 11 | **The invitation** lands in Junie's thread (3.4): who is there, a LIVE ring on Rae, one button. | Junie (felt) | it stays | — |
| 12 | Her press. The stream grows **out of the card she pressed** (as built, from her press, not Junie's). The chat sees her: "maya joined", 41 → 42, Rae holds up the candles, the welcomes one at a time. | the stream (respite) | as built | **Join** |

The arrival (steps 1–5) grows from about 4 s now to about 25 s. That is the "slower" he asked for, and nothing in it
overlaps.

### 3.4 How the stream invitation should reach her

| Option | What it is | Verdict |
|---|---|---|
| A · a link preview in Junie's thread (as built) | A URL card: "TransJesus birthday · LIVE", the site's address. | Keep the address as small print, but on its own it is web-page grammar: it says "a site", not "your friends are there". |
| **B · a live card, presence first (recommended)** | Under Junie's message, a card in Kettle's own style: the lot's small round faces in a row (rae, junie, and the others from the poster's stream), **a LIVE ring round Rae's face**, one line, *rae is live · transjesus.str · 41 here*, and **one button: Join**. No countdown, no sound after one soft tone, no "starting in 3". It stays until she presses (M1, D1, D3, M3). | It is the shape a 2026 teenager knows (who is there, a ring, a Join), it is her press, and it keeps the poster's stream as the place. |
| C · a ringing group call ("the lot is calling") | A ring with Join / Decline. | A ring is a demand with a clock on it. Use at most one soft tone, then the card in B (WhatsApp's "join later"). |
| D · the platform's own push ("transjesus.str is live") | A banner from the site. | No: that is a platform calling her, not her friends; it is attention-economy grammar, and the system's habit. |

**Junie's words carry it, not a guide.** Beats 10–11 are felt and respite: no Lamby, no conduction (CLAUDE.md, the
guide's law). So the pointer is Junie's own line, placed beside the card, saying she will wait. In the headset the
card is brought before the eye the way every distant thing is now (the held-device grammar, his 15 Nov rule), but the
trigger press is hers.

**Joining as herself.** Many call apps show a pre-join step (V1). Do not add a second press (his point 15: fewer
clicks). Put her name on the one button instead: **Join as maya**. After Shepherd's "There's nothing to restore. I'm
Maya.", the first thing a platform says about her is her name, with nothing to fill in. The camera stays off (no
self-view: never read her body for her, Commons research §3.3 points 1–3).

### 3.5 If she does not press (the two waits)

The project's practice is that a wait has a cap and a way out; the input law also says "no timers". The friends must
not press for her. Three ways, his call:

- **(a) Recommended: they wait, and say why.** At about 20 s, a second line from Junie beside the Yes: *"it has to be
  you. we can't press it."* (draft). The Yes stays lit; the ring is redrawn now and then. The game menu (Esc) always
  works. Same at the Join: Rae, at about 20 s, *"no rush. we'll keep you a spot."* (draft), and the card stays. Nothing
  is pressed for her. A visitor who never presses stays in her room while her friends are live; then beat 12 comes
  anyway (the system's band and SESSION TERMINATED), drawn over the card instead of over the stream.
- **(b)** As (a), but after a long cap the system takes the silence as consent: *Second Thoughts kept · no response*.
  The session resumes, and the friends try again. Truthful to the system, but it can loop.
- **(c)** As built: they press it with her. It contradicts point 37.

### 3.6 Small text changes the sequence needs (Claude's drafts; his edit wins)

- Junie's answer: **"i know."** stays her line. **"come in."** moves into the invitation's line: *"we're on. come
  whenever."* Her answer to Maya's restored words should stay unhurried and separate from the invitation.
- The system's security lines, in its flattest voice: *New sign-in · Junie's laptop · Was this you?* / *Couldn't verify
  this device.* / *Junie's laptop signed out.* The witness line (`act3.witness.signin`) would gain *signed out* to
  match.
- The invitation line, in the stream's own lowercase: *rae is live · transjesus.str · 41 here*; the button *Join as
  maya*.
- The fund line goes (point 38, his ruling). The gifts that fill it (`act4.b11.gifts`) then need a new reason or should
  go too (section 4).

### 3.7 Questions for him

1. Option 1 (their screens, her button) or Option 2 (their cursors on her glass, never on hers to press)?
2. The waits: (a), (b) or (c)?
3. The friends signing out before the stream: yes?
4. The invitation as a live card with *Join as maya* (B), instead of a link that someone opens?

---

## 4 What not to copy

- **No real names, marks or trade dress.** Not Discord, Zoom, Meet, FaceTime, SharePlay, WhatsApp, iMessage, Instagram,
  Twitch, YouTube, TikTok, Figma, nor their product words used as names: Go Live, Join Stream, Activities, Raid, Super
  Chat, Spotlight, Live Activities, Dynamic Island, "Was this you?" as a branded screen. No blurple, no Twitch purple,
  no FaceTime green as a brand colour, no gift icons (roses, lions, coins), no ringtones, no join chimes copied from a
  product. Generic words are fine: call, join, live, sign-in, here, watching. Use the piece's invented marks only
  (Kettle, Larkpost, transjesus.str, L, Second Thoughts, Shepherd Live™) and colours from `src/desktop/theme/` only
  (the aesthetic law; Junie's yellow and Rae's pink already come from the era 4 palette: `PLACE.sunHi` and
  `PLACE.textileHi`, `shepherd.ts` INK).
- **No real streamers, communities or people.** Trans Academy and the streamathons stay what the Commons research made
  of them: a model to honour (peer-run, free, moderated), never a name or a look (Commons §2.5).
- **Not the patterns that move a person.** No raid (being carried to a channel), no auto-follow ("in a few seconds
  unless Not now"), no remote control without Allow, no link opened for her, no countdown, no "starting in 3". These
  are the system's grammar in this piece; the friends never use them.
- **Not money.** Real platforms price attention: paid chats pinned longer the more is paid (L3), gifts limited to over-18s
  (L4). A birthday stream for trans youth should show no money changing hands. This supports his point 38. If the gifts
  stay as gestures, make them free: each viewer lights a candle, and Rae's candles count the people, not coins (a
  suggestion).
- **Not the security voice for a friend.** Keep the system's "new sign-in" in the system's colour at the AI's edge; never
  let it be the first or only sign that Junie has come. Her face and her words are her arrival.
- **Not surveillance dressed as presence.** Typing dots, read receipts and "last seen" are real 2026 presence, but on the
  friends' side they put pressure on her. If the piece shows them at all, they belong to the system (its "Memory"
  watching her), not to Junie and Rae.
- **Not the platform's applause.** No "new viewer!" banner, no badge for joining, no counter that cheers. The room's
  welcome is people's lines (as built in `s4_ball.json` stream.welcome), and the frame never plays.

---

## 5 Summary

1. Every real platform (Discord, Meet, FaceTime, WhatsApp, Instagram) keeps the system's security voice apart from a person's voice, and shows presence (who is there, a LIVE ring) before it asks anything.
2. The last press is always the receiver's (Join, Ask to join, Join SharePlay, Approve); only raids and Figma's auto-follow move people without one, and both draw complaints.
3. Another person's hand on your screen needs your Allow and your taps win (FaceTime, Zoom); declined, they may only point. In the build, Junie's cursor opens the stream and both cursors press Yes after 40 s: that is the manipulation's grammar.
4. Brief: the friends act on the system, never on her life (best: from their own screens, with only a request on hers); they arrive one at a time in about 25 s, not 4; they sign out; then a live card in Junie's thread with one button, "Join as maya".
5. Not to copy: names, marks, colours, sounds, raids, auto-follow, countdowns, paid gifts (TikTok bars under-18s from gifting; it supports his point 38).
