STATUS: live

# Mood boards for 1997 and 2003: every screen we drew, matched to real ones (28 Nov 2026)

*Research only. No code, data or assets changed. His ask, in the headset on 28 Nov: "all of the visual cultural
references that we have on the project, we need to match it with real examples and the mood boards of those real
examples … the web pages need to be redone … using real designs". This file covers **1997** (era e1, Daniel at
sixteen) and **2003** (era e2, Daniel as an adult). 2016 and 2026 are in a separate file by another researcher.*

---

## 0. How to read this file

**The rules this file keeps (CLAUDE.md).**
- The links are **design references only**. Take the grid, the type, the density, the colour, the image treatment,
  the navigation and where the ads sit. Never take a real name, logo, photograph, slogan or sentence onto a screen.
  Every mark in the piece stays invented (NetPilot, Seekr, Harbor, Restorify, HopeRestored, PureMail…).
- Real organisations and products are **named here only as references**. The ministry captures listed are ones the
  knowledge base already holds (`REFERENCE_LINKS_CHECKED_2026-10-31.md`, `SOURCES_1997_WEB_2026-09-27.md`,
  `SOURCES_ARCHIVE_FINDS_2026-11-02.md` / `-11-07.md`). Using any of them as a model stays Sérgio's ethics call.
- **No private person's home page is linked.** For the personal-page look I give the free hosts' own neighbourhood
  indexes and curated galleries instead. The hand-made ministry pages linked (the link directory in 97-12, the
  faculty page in 97-14) are documented sources the knowledge base already holds.
- **People are never drawn.** Where a real page used stock photos of people (most 2003 ministry sites did), the
  piece should use the photo slot with a pixel picture of a place or an object, as `drawProfilePicture` already does.

**How the links were checked (28 Nov 2026).** All 121 `web.archive.org` links were confirmed that day: about half
opened directly with HTTP 200, and the rest were confirmed by the Wayback Machine's availability service (a status-200
capture at that exact timestamp). When the direct checks slowed, the Wayback answered with timeouts, never with a
"not found". Links marked **(read)** I also opened as
raw HTML, to take sizes, colours, faces and labels from the page itself. The live galleries (Toasty Tech, GUIdebook,
Restorativland, GifCities) answered 200. **Web Design Museum** and the **One Terabyte of Kilobyte Age** tumblr refuse
automated checks (403); they come from his 29 Sep visual archive (`~/Pc_Simulation/Sources/Deep Research/visual
archive.md`) and open normally in a browser. A few captures fall just outside the period window; the date says so.

**How to make the boards.** The project already has a shooter for reference links: `out/probes/refshots.mjs`
(see `REFERENCE_LINKS_CHECKED_2026-10-31.md`). Two tips:
- Put `if_` after the timestamp (`…/web/19970805124102if_/http://…`) to get the period page **without** the Wayback
  toolbar and with its images still loading. (`id_` gives the raw HTML, good for reading colours, bad for pictures.)
- Shoot 1997 pages at **640 × 480** and **800 × 600**, 2003 pages at **800 × 600** and **1024 × 768**. Keep the shots in
  `output/moodboards/<year>/<id>/` (never committed), one folder per entry below.

**The scale, so period sizes can be copied straight across.** The monitor canvas is 512 × 384
(`src/desktop/theme/era1.ts` ERA1_CANVAS).
- **1997:** 512 / 640 = **0.8**. The canvas *is* a 640 × 480 screen at 0.8. A 468 × 60 banner is 374 × 48 on the
  canvas; an 88 × 31 button is 70 × 25; a 20 × 18 bullet GIF is 16 × 14.
- **2003:** a page built for 800 × 600 was **760 px** wide. 512 / 800 = **0.64**, and 760 × 0.64 = 486, which is the
  width of WebView's viewport. A 468 × 60 banner is 300 × 38; a 160 × 600 skyscraper is 102 wide.

---

## 1. What every 1997 and 2003 screen has in common (read this first)

1. **The type is the biggest tell.** `src/desktop/theme/fonts.ts` draws every surface of e1 and e2 in one monospace
   bitmap face (Fixedsys Excelsior, bold under 13 px). That face is period-true in only a few places:
   **Notepad** (its default font in Windows 95/98 was Fixedsys), **mIRC** (its default font was Fixedsys), the
   **boot text**, the **printouts**, and a **Usenet FAQ** posted as plain text. Everywhere else it reads as costume:
   - 1997 web pages: the default face was **Times New Roman 12 pt** (proportional serif). Authors set Arial or
     Verdana (Verdana shipped with Internet Explorer 3 in 1996), and personal pages used Comic Sans.
   - 1997 windows and dialogs: **MS Sans Serif 8 pt**, a proportional bitmap face. Bold only in title bars and default
     buttons. Disabled text is grey with a 1 px white shadow (embossed).
   - 2003 windows: Windows XP used **Tahoma 8 pt** for the interface and **Trebuchet MS Bold** in the blue title bars.
     ClearType was off by default, so most 2003 screens showed hard-edged text.
   - 2003 web pages: **Verdana / Tahoma / Arial at 10–12 px**, set in CSS (phpBB 2003: Verdana 11 px, **(read)**;
     Messenger's own site 2003: Tahoma 11 px, **(read)**).

   **Proposal:** choose the face by *surface*, not by era: `mono` (Fixedsys, kept) for Notepad, IRC, boot and
   printouts; `ui` for windows; `webSerif` and `webSans` for pages. Licence-safe candidates to check before
   vendoring: Liberation Serif / Liberation Sans (SIL OFL 1.1; Times and Arial metrics), Tinos / Arimo (Apache 2.0;
   same metrics), DejaVu Sans (Bitstream Vera licence; Verdana-like widths), Wine's Tahoma (LGPL). [check each
   licence and add it to `assets/LICENSES.md`]. Do **not** vendor Microsoft's own core web fonts: their licence does
   not allow repackaging. Keep the headset minimums (`LARGE_TEXT_MIN`, 9 px). A proportional face fits more words in
   a line at the same size, so it should read better, not worse; measure with `tools/text-angle.mjs`.

2. **Real pages were made of pictures; ours are text.** Even plain pages had a logo GIF at the top, GIF bullets,
   divider bars and small badges. The 1997 counsellor's site repeats one 20 × 18 bullet GIF 48 times beside its links
   **(read)**. Yahoo put a 28 × 11 "new" GIF beside fresh categories **(read)**. In 2003, pages were sliced in
   Fireworks into image buttons with hover states and spacer GIFs (`shim.gif`, 768 px wide; **read**), or built in
   FrontPage with theme buttons (`_borders/`, 95 × 20 image buttons, 100 × 100 photo squares; **read**). Every page
   below should get at least one picture element drawn in its era palette: a pixel logo, image bullets, a divider
   GIF, an image button or a photo slot.

3. **Density.** 1997: a centred single column about 600 px wide, or a two-column table; `<HR>` between everything;
   the browser's default 8 px margin. 2003: a fixed 760 px table, zero margins (`topmargin=0 leftmargin=0`; read),
   a left navigation column of about 150 px, 11 px text, boxes with 1 px borders and a coloured strip on top. With a
   proportional face (point 1) the piece can reach the real density at its sizes.

4. **Window chrome, by year.** Windows 95 (1997) title bars are **solid navy** (#000080); the two-colour gradient
   arrived with **Windows 98 (June 1998)**. Check the `classic` skin in `ui.windowFrame` (`src/desktop/theme/
   chrome.ts`): the frames I saw draw a two-tone bar. 2003 already has an XP skin (S295); keep its blue title
   bars and rounded tops consistent on every window.

5. **Ads, by year.** The IAB's own list of standard units, January 2003 **(read)**: 468 × 60 full banner, 234 × 60
   half banner, 88 × 31 micro bar, 120 × 90 and 120 × 60 buttons, 120 × 240 vertical banner, 125 × 125 square button,
   then the newer 300 × 250, 250 × 250, 240 × 400, 336 × 280, 180 × 150 rectangles and 160 × 600 / 120 × 600
   skyscrapers. The banners and buttons are the original 1996 set [check 1996 against the IAB/CASIE list].
   - 1997: banners sit **at the top, centred, above the site's own logo** (the free host's ad always comes first;
     GeoCities 1997 **read**). LinkExchange members carried a 400 × 40 banner plus a 40 × 40 "LE" tag: a 440 × 40 slot
     with a 1 px border **(read)**.
   - 2003: 468 × 60 at the top plus a skyscraper in the right column; pop-up windows on load (Exodus 2003 and
     Beliefnet 2003 both open one; **read**); free forum hosts put their banner above the forum's own masthead.

6. **Addresses, by year.** 1997 free hosts had a grammar: GeoCities = `/Neighbourhood/Suburb/1234/` ("Heartland/
   Meadows/1338"; read), Angelfire = `/state code/name/` (`angelfire.com/ak/…`; read), universities = `/~user/`.
   2003 addresses end in `.asp`, `.cfm`, `.php?id=` or `ultimatebb.cgi?ubb=…`. Invent hosts, keep the grammar.

7. **Not "1990s costume".** His visual archive warns against putting a webring, a counter, a guestbook and "under
   construction" on the same page. The piece already splits its pages into three grammars (`geo`, `ring`, `dir`;
   S343). Keep that: one or two period objects per page, chosen by what kind of page it is.

8. **A finding to put to him (not a recommendation).** The 1997 page styles say "a beaded rule (never a rainbow:
   these are ministry pages)" (`theme/web1997.ts`). In the period a rainbow bar GIF was generic clip-art: the
   documented faculty page that models our college page uses one as its rule (`rainban.gif`, 600 × 5, red to violet;
   I opened the image), and mIRC's own 1997 site uses a spectrum bar (`rain_lin.gif`, 750 × 4, navy through green and
   red to yellow; opened). The beaded rule is a reading choice, and a fair one. It is his call.

---

## 2. 1997 — era e1, Daniel's room

### 2.0 Inventory (what the piece draws in 1997)

| id | invented name | kind | what it is for in the story | where it lives |
|---|---|---|---|---|
| 97-01 | LambyOS Setup, with Lamblippy | setup wizard + paper-clip-style helper | the entrance: the machine is set up *for* you | `src/desktop/setup/`, `data/strings/setup.json` |
| 97-02 | LambyOS boot · Profile setup · Profile complete | boot text + first-run dialog | "this computer was made for you"; the first data taken (icon, three things, a goal) | `os.ts` (O2/O3), `data/strings/opening.json` |
| 97-03 | the desktop, Start menu, taskbar, screensavers | Windows 95-style shell | Daniel's own machine, before and after the kit | `os.ts`, `startMenuMap.ts`, `screensaver.ts` |
| 97-04 | UNWALK.EXE · Un-Walk (TriedPath Fellowship) | floppy programme, Win95 wizard | the era's programme: five steps in order | `kit.ts`, `data/dialog/s1_kit.json` |
| 97-05 | the Pray step | tape with word-timed words | the companion tape's prayer | `kit.ts`, `s1_prayer.json` |
| 97-06 | the pledge card | on-screen document | intention turned into a signed object | `kit.ts`, `s1_kit.json` pledge |
| 97-07 | Internet Setup Wizard · Make New Connection · Connect To | dial-up dialogs | the kit dials the fellowship | `kit.ts`, `s1_kit.json` setup |
| 97-08 | NetPilot 3.0 | web browser | the web of 1997 | `web1997.ts` |
| 97-09 | The Fellowship Network (portal) + FIT IN ad | portal home page + small ad | where the dial-up lands; "Join #stillstruggling" | `web1997.ts`, `s1_browser.json` portal, `cx3b.json` |
| 97-10 | Seekr (search and results) | search engine | the search for help returns only the network | `s1_browser.json` results |
| 97-11 | Seekr directory | Yahoo-style category tree | discovery by category down to "Ex-Gay" | `s1_browser.json` directory |
| 97-12 | Fellowship Links | link directory by state (`dir`) | referral | `s1_browser.json` pages.directory |
| 97-13 | Can you change? YES! | personal testimony page (`geo`) | testimony as a door | pages.testimony |
| 97-14 | Christianity and Homosexuality | faculty page with anonymous mailer (`dir`) | referral abroad, "write anonymously" | pages.college |
| 97-15 | The Walking-Out Ring + its member list | webring hub (`ring`) | every next page is another ministry | pages.ring, list, ringBar |
| 97-16 | Healing FAQ | FAQ page (`ring`) | "Join the chat. Someone is always there." | pages.faq |
| 97-17 | Understanding the Root | counsellor's articles (`geo`) | the cause theory, sold | pages.root |
| 97-18 | A Letter to Parents | page for families (`geo`) | enlisting parents | pages.parents |
| 97-19 | Summer Youth Weekend | event page (`geo`) | the placement, advertised | pages.weekend |
| 97-20 | Ministries Worldwide | country list (`dir`) | the network is international | pages.intl |
| 97-21 | #stillstruggling (mIRC-style client) · private message · DCC Send · yes.gif viewer | IRC client | the warm room that routes him to Rob | `irc.ts`, `yesPoster.ts`, `s1_irc.json` |
| 97-22 | The Family Form (TriedPath Family Companion) | questionnaire in the ministry's print look | the mentor's form about the father | provotype `origin_intake_e1` |
| 97-23 | TriedPath Fellowship — Placement | typed letter, two pages | the placement drawn from the form | `packet.ts`, `s1_end.json` packet |
| 97-24 | DIARY.TXT | Notepad | the diary that will not delete | `diary.ts`, `s1_end.json` diary |
| 97-25 | ROOTCAUSE.EXE (Root Cause Digger) | shareware quiz game | only the programme's answer scores | `rootCause.ts` |
| 97-26 | TriedPath Un-Walk — System Notice → EULA → install → error cascade | update | the change to 2003 | `update.ts`, `updates.json` u2 |
| 97-27 | the 1997 era website (`public/sites/1997/`) | frame-voice website, "a GeoCities-style home page" | everything about 1997, outside the piece | `tools/gen_era_sites.mjs`, `era_sites.json` |

Not covered here (not computer screens, or covered by the games law): FIT IN on the handheld, the racket's
exercise card, the cassette tapes, the teaching TVs, and the opening film "Welcome Home". One-line pointers for them
are at the end of this section (§2.28).

---

### 97-01 · LambyOS Setup, with Lamblippy

**What it is.** The entrance: a setup wizard that unfolds from a star, with a lamb in the manner of the 1997 paper-clip
helper, talking in balloons. It sets the machine up *for* the visitor.

**References**
- **Windows 95 interface (Toasty Tech gallery)** — http://toastytech.com/guis/win95.html — live. Take: the wizard
  layout (picture panel on the left, bold title, plain text, `< Back` `Next >` `Cancel` along the bottom right), push
  buttons 75 × 23 px, the default button's extra black outline, the etched line above the buttons.
- **Microsoft Office 97 pages, January 1998** — https://web.archive.org/web/19980120112052/http://www.microsoft.com:80/office/ — 1998-01-20.
  Take: how Office 97 presented its Office Assistant. Its balloon is tooltip yellow with a thin black border and a
  tail to the character; the choices are rows with small round blue bullets, not push buttons.
- **Microsoft Agent, 2000** — https://web.archive.org/web/20001205112800/http://www.microsoft.com:80/msagent — 2000-12-05
  (later than 1997; Agent itself shipped in 1997). Take: the animated characters standing *on* the desktop, outside
  any window, with the same balloon.
- **Windows 95 screenshots (GUIdebook)** — http://www.guidebookgallery.org/screenshots/win95 — live. Take: setup and
  welcome screens ("Welcome to Windows 95" with its tip of the day and Next Tip button).

**Make it read real**
1. Draw the balloon as the 1997 assistant's: tooltip yellow (`ERA1.tooltip` already exists), 1 px black border, a
   tail to Lamblippy, choices as rows with round bullets; Yes/No as text rows, not grey buttons.
2. Make the setup pages a true Win95 wizard: picture panel left (a dithered 16-colour picture), bold title top right,
   75 × 23 buttons in the order `< Back` `Next >` `Cancel`, the default one outlined.
3. Use MS Sans Serif-like UI type for the wizard (§1.1). Keep the stars; the window inside them should be the
   only flat grey thing.

### 97-02 · LambyOS boot · Profile setup · Profile complete

**What it is.** The machine starts in text ("This computer was made for you"), then asks for a picture, three things
about you and a goal, and files them ("You can change none of this").

**References**
- **Windows 95 (Toasty Tech)** — http://toastytech.com/guis/win95.html — live. Take: the order of a 1997 start-up
  (text, then the full-screen splash with its moving bar at the bottom, then the log-on dialog), the "Change Icon"
  picker (32 × 32 icons in a white list box with a scroll bar), property sheets with tabs.
- **Mac OS 8.1 (Toasty Tech)** — http://toastytech.com/guis/macos81.html — live. Take: the Mac OS Setup Assistant's
  one-question-per-page manner ("What is your name?"), a gentler model for "we filled this in for you".
- **ICQ, April 1997** — https://web.archive.org/web/19970408062228/http://www.icq.com:80/ — 1997-04-08. Take: 1997
  profiles asked for *interests* as tick-boxes and categories; that is the period form of "tell us three things".
- **AOL, June 1997** — https://web.archive.org/web/19970625234511/http://www.aol.com:80/ — 1997-06-25. Take: the
  friendly first-run voice of a 1997 service that wants your screen name.

**Make it read real**
1. Draw the icon choice as a Win95 "Change Icon" list (32 × 32 pictures in a white sunken box, a horizontal scroll
   bar, the chosen one with a navy highlight), not as large tiles.
2. Put the three chips in an etched group box titled like a property page ("About you") as tick-boxes, with MS Sans
   Serif-like labels.
3. Draw "Profile complete" as a Win95 Properties sheet (tabs: General · About you · Focus) whose fields are disabled:
   grey text with the 1 px white emboss. "You can change none of this" then needs no extra emphasis.

### 97-03 · The desktop, Start menu, taskbar and screensavers

**What it is.** Daniel's machine: teal desktop, icons (the A: drive, DIARY.TXT, ROOTCAUSE.EXE), taskbar with a status
well, the Start menu as the map, a starfield saver that the kit replaces with "WALK ON" in tumbling 3D text.

**References**
- **Windows 95 (Toasty Tech)** — http://toastytech.com/guis/win95.html — live. Take: the Start menu's vertical banner
  up its left edge, 32 × 32 desktop icons with white labels on teal, the shortcut arrow overlay, the tray at right.
- **Windows 98 (Toasty Tech)** — http://toastytech.com/guis/win98.html — live. Use as a *contrast*: what NOT to use in
  1997 (gradient title bars, the Quick Launch bar, the Active Desktop channel bar).
- **Microsoft Windows 95 pages, January 1998** — https://web.archive.org/web/19980120133242/http://www.microsoft.com:80/windows95/ — 1998-01-20.
  Take: how the system presented itself in its own pages (product shots, the add-ons offered for it).
- **After Dark, December 1997** — https://web.archive.org/web/19971211002724/http://www.afterdark.com:80/ — 1997-12-11.
  Take: the 1997 idea of a screensaver as a product with a mascot, for the kit's "WALK ON" saver.

**Make it read real**
1. Give the Start menu its vertical banner with the system's name on its side (invented: "LambyOS") in the Win95 grey on
   dark grey.
2. Put a 16 × 16 Dial-Up Networking icon (two small monitors whose screens blink) in the tray while the fellowship
   is connected, and a speaker icon beside the clock. It ties the room's machine to 97-07.
3. Desktop icon selection the Win95 way: navy label, the icon dithered with navy; shortcuts with the small curved
   arrow in the corner.

### 97-04 · UNWALK.EXE and the Un-Walk wizard

**What it is.** The programme on the companion disk ("© 1996 TriedPath Fellowship"): a Win95 wizard whose First Steps
page is the era's spine (read · pray · pledge · connect · journal · form).

**References**
- **InstallShield, December 1997** — https://web.archive.org/web/19971210123744/http://www.installshield.com:80/ — 1997-12-10.
  Take: the 1997 installer's look: a full-screen background stepped from blue to black, the product name in large
  white bold italic type with a drop shadow, top left; the licence page's "Press the PAGE DOWN key to see the rest".
- **Windows 95 (Toasty Tech)** — http://toastytech.com/guis/win95.html — live. Take: Explorer's window for a drive
  ("3½ Floppy (A:)"), its status bar ("4 object(s)"), and the 1997 help window (WinHelp: `Help Topics` `Back`
  `Options`, links as **green underlined** words, pop-ups as green dotted-underlined words).
- **Christianity.net, January 1997** — https://web.archive.org/web/19970103150806/http://www.christianity.net:80/ — 1997-01-03.
  Take: the period's Christian publishing voice and its "Software & CD-ROMs" reviews (programmes like this were sold
  and reviewed, not hidden).
- **LifeWay, December 1998** — https://web.archive.org/web/19981206164119/http://www.lifeway.com:80/ — 1998-12-06.
  Take: how a Christian publisher's products were shown in 1998 (small box shots, catalogue lines).

**Make it read real**
1. A floppy never ran by itself: Windows 95's AutoPlay worked for CD-ROMs only. Before the wizard, show the
   **A: drive window** (UNWALK.EXE, SETUP.EXE, README.TXT, UNWALK.HLP, 16-colour icons, "4 object(s) · 1.21MB")
   and let the press on UNWALK.EXE open it. The "READING DRIVE A:" lines can stay as the drive's sound and light.
2. Draw the *Read* step as a **WinHelp** topic: grey title band that does not scroll, white page, green jump words.
   A 1997 programme's text lived in a .HLP file, not in the wizard.
3. Paint the wizard's picture panel as a dithered 16-colour bitmap (the period's wizard pictures were), and the
   screen behind it as the stepped InstallShield gradient with "Un-Walk" in white italic. The steps (banding) obey
   the pixel law.

### 97-05 · The Pray step (the companion tape)

**What it is.** The tape's prayer plays; its words light as they are sung; one press at the end.

**References**
- **Windows 95 (Toasty Tech)** — http://toastytech.com/guis/win95.html — live. Take: Sound Recorder (black panel, green
  wave line, Position / Length in seconds, ◄◄ ►► ► ■ ● buttons) and CD Player (LED-style track and time).
- **Windows 95 screenshots (GUIdebook)** — http://www.guidebookgallery.org/screenshots/win95 — live. Take: the
  multimedia accessories as a set.

**Make it read real**
1. Put a small Sound Recorder-style strip above the words: the green wave moves while the tape plays, "Position:
   12.40 sec." counts.
2. Show the words in a read-only text box with a sunken 3D border and a vertical scroll bar, the sung word in reverse
   video (white on navy), as 1997 software highlighted.
3. Keep the one press as a real default button ("Amen" or the current label) in the wizard's button row.

### 97-06 · The pledge card

**What it is.** The programme's own pledge card in Daniel's typed name; signing or setting it aside both lead on.

**References**
- **True Love Waits, January 1999** — https://web.archive.org/web/19990125092421/http://truelovewaits.com:80/ — 1999-01-25
  (the nearest capture to 1997). Take: the pledge-card movement's own presentation: the commitment statement, the
  signature and date lines, the wallet card. (Documented in the pledge's `_doc`; design only.)
- **LifeWay, December 1998** — https://web.archive.org/web/19981206164119/http://www.lifeway.com:80/ — 1998-12-06.
  Take: the publisher behind such cards, and its two-colour print look.

**Make it read real**
1. Wallet-card proportion (3.5 : 2), two inks only (navy and one spot colour from the era palette), rounded corners,
   a dotted cut line around it.
2. Three ruled lines: "Signed", "Date", "Witness", in small capitals under the lines, the commitment text above.
3. The "copy for the fridge" as the Win95 Print dialog's result: a print job icon in the tray and "1 document(s)
   pending". Small, but it makes the card an object.

### 97-07 · Internet Setup Wizard · Make New Connection · Connect To

**What it is.** The kit's connect step on the black screen: a wizard that dials 555-0197; the channel opens when the
modem song ends.

**References**
- **Windows 95 (Toasty Tech)** — http://toastytech.com/guis/win95.html — live. Take: Dial-Up Networking. The field
  labels in `s1_kit.json` are already the real ones; take the "Connect To" dialog (User name, Password in asterisks,
  "Save password", Phone number, "Dialing from", Connect / Cancel) and the "Connected to …" dialog (speed,
  "Duration 000:00:05", Disconnect, Details >>).
- **Internet Explorer 4 pages, January 1998** — https://web.archive.org/web/19980120125849/http://www.microsoft.com:80/ie/ie40/ — 1998-01-20.
  Take: the Internet Connection Wizard that came with the browser.
- **AOL, June 1997** — https://web.archive.org/web/19970625234511/http://www.aol.com:80/ — 1997-06-25. Take: the
  service's own 1997 face. Its sign-on screen (in the AOL client, not on this page) made the dial-up a little show:
  three pictures lit one after another (dialling, connecting, checking password). Find a screenshot of the client for
  the board.
- **Integrity Online, May 1997** — https://web.archive.org/web/19970505230808/http://www.integrityonline.com:80/ — 1997-05-05 **(read)**.
  Take: a Christian filtered dial-up provider of 1997 ("A Cleaner Internet Service"). Its existence is why a
  fellowship's own dial-up number is plausible.

**Make it read real**
1. After the number page, show the Win95 "Connect To" dialog exactly (the fields above, filled in by the disk), then
   the status line stepping "Dialing…", "Verifying user name and password…", "Logging on to network…".
2. End on the small "Connected to Fellowship" dialog ("Connected at 28,800 bps", the duration counting), which then
   minimises to the tray icon of 97-03.
3. Keep the black screen around it, but give the wizard a Win95 frame and the 75 × 23 buttons.

### 97-08 · NetPilot 3.0 (the browser)

**What it is.** The 1997 browser. It already uses Netscape 4's grammar: picture buttons, the location field, a
status bar (S197).

**References**
- **Netscape Navigator 3.0 product page, June 1997** — https://web.archive.org/web/19970613235348/http://home.netscape.com:80/comprod/products/navigator/version_3.0/ — 1997-06-13.
  Take: the Navigator 3 toolbar (Back, Forward, Home, Reload, Images, Open, Print, Find, Stop: nine picture buttons
  with labels), the directory buttons row (What's New?, What's Cool?, Destinations, Net Search, People, Software).
- **Netscape Communicator / Navigator 4, June 1997** — https://web.archive.org/web/19970613210356/http://home.netscape.com:80/comprod/products/communicator/navigator.html — 1997-06-13.
  Take: Navigator 4's buttons (Back, Forward, Reload, Home, Search, Guide, Print, Security, Stop) and its component
  bar in the bottom-right of the status bar.
- **Netscape home, July 1997** — https://web.archive.org/web/19970709112850/http://home.netscape.com:80/ — 1997-07-09.
  Take: the page every browser opened on: a portal of destinations.
- **Internet Explorer pages, January 1998** — https://web.archive.org/web/19980120111844/http://www.microsoft.com:80/ie/ — 1998-01-20.
  Take: the rival's look (small flat icons, "Channels"), to keep NetPilot clearly on the Netscape side.
- **Web Design Museum: Netscape Communicator 4.0 (1997) and Internet Explorer 4.0 (1997)** —
  https://www.webdesignmuseum.org/web-design-history/netscape-communicator-4-0-1997 ·
  https://www.webdesignmuseum.org/software/internet-explorer-4-0-in-1997 — from his archive (403 to automated checks).

**Make it read real**
1. Animate the "N" box while a page loads (the throbber: stars or comets crossing it), and only then. It is the one
   moving part a 1997 browser had; respect `reducedMotion()`.
2. Use Netscape's own loading words in the status bar: "Contacting host: www.fellowship.net…", "Host contacted.
   Waiting for reply…", "Document: Received 3 of 12K bytes", then "Document: Done"; and the key icon at left (broken
   key = not secure). Draw the page text first, its pictures a moment later.
3. When Seekr's page 3 never loads, use the period's real failure: a Netscape alert box ("Netscape is unable to locate
   the server … The server does not have a DNS entry.") or "Document contains no data". [check exact wording against a
   screenshot]

### 97-09 · The Fellowship Network (portal) and the FIT IN advertisement

**What it is.** The kit's home page, where the dial-up lands: "Others like you are online tonight", one big Join for
#stillstruggling, the search, Resources, the ring, a small FIT IN ad, a visitor counter.

**References**
- **Integrity Online, May 1997** — https://web.archive.org/web/19970505230808/http://www.integrityonline.com:80/ — 1997-05-05 **(read)**.
  The closest real model: a Christian dial-up provider's home page. Take: a textured background picture, a text
  navigation row with double bars ("Home || Welcome || Products || Support…"), "Christian Links", a list of its
  members' sites, the webmaster mail line, and the FrontPage counter ("You are visitor number ▢▢▢▢▢▢ since June 14,
  1997").
- **Christianity.net, January 1997** — https://web.archive.org/web/19970103150806/http://www.christianity.net:80/ — 1997-01-03 **(read)**.
  Take: a Christian portal's anatomy: tiled background, a 475 × 60 banner at the very top, a big logo GIF
  (575 × 110), an image-map of buttons in a left column (146 × 175), a bordered "Today's Feature" picture
  (120 × 165), sections in capitals ("ADVICE/Q&A", "Love, Sex & Teens", "Teens – Let's Talk"), "It's Free to JOIN".
- **GeoCities, Heartland neighbourhood, July 1997** — https://web.archive.org/web/19970703000426/http://www15.geocities.com:80/Heartland/ — 1997-07-03 **(read)**.
  Take: sponsor ads above the masthead and a 120 × 90 button ad in the column; "CHAT THIS WAY — check out our new
  chat rooms"; a chat offer was a normal thing for a 1997 home page to lead with.
- **LinkExchange, July 1997** — https://web.archive.org/web/19970725191028/http://www.linkexchange.com:80/ — 1997-07-25 **(read)**.
  Take: the small-site ad: a 440 × 40 slot with a 1 px border, and 88 × 31 buttons.
- **IAB, December 1997** — https://web.archive.org/web/19971210060856/http://www.iab.net:80/ — 1997-12-10. Take: the
  standard ad sizes (see §1.5).

**Make it read real**
1. Give the page a **logo GIF** at the top (a pixel mark for "The Fellowship Network": the TriedPath sunrise and path
   from the Family Form's letterhead would tie them) and make "Join #stillstruggling" an **image button** with a chat
   picture (a bevelled GIF with shadowed type). Pages did not use grey system buttons for links; only the search's
   submit button is a grey form button.
2. Resize FIT IN to a standard unit: the **234 × 60 half banner** is 187 × 48 on the canvas, almost today's 184 × 66,
   with a 1 px border and "Click here!" in it; or a **125 × 125 square button** (100 × 100) in the right column. Keep it
   on the portal only (his 8 Nov ruling).
3. Draw the counter as **odometer digits** (one black cell per digit, light numerals) inside a sentence: "You are
   visitor number 0022047 since June 1996". A question for him about "Recent searches" (S190/S194 put them on the
   portal on purpose): 1997 pages kept no search history. The period place for the nights before is NetPilot's own
   **Go menu / History window** (visited result pages listed by title, e.g. "Seekr Search: am i gay"), or the Location
   field's drop-down, which keeps the beat and moves it into the browser.

### 97-10 · Seekr — the search and its results

**What it is.** Tonight's query already in the field; six results, all of them the network; page 2 the same network
again; page 3 never loads.

**References**
- **AltaVista, December 1997** — https://web.archive.org/web/19971210060408/http://altavista.digital.com:80/ — 1997-12-10.
  Take: search-first: a long field, "Search the Web" in a select box, small type, results as a numbered list.
- **Excite, July 1997** — https://web.archive.org/web/19970725090743/http://www09.excite.com:80/ — 1997-07-25.
  Take: the relevance percentage beside each result and "More Like This".
- **Infoseek, June 1997** — https://web.archive.org/web/19970605005803/http://www.infoseek.com:80/ — 1997-06-05 ·
  **HotBot, December 1997** — https://web.archive.org/web/19971210171157/http://hotbot.com:80/ — 1997-12-10 ·
  **Lycos, December 1997** — https://web.archive.org/web/19971210225901/http://lycos.com:80/ — 1997-12-10.
  Take: three more 1997 engines for the board; HotBot for loud colour, Lycos and Infoseek for plain lists.
- **Yahoo! search results, September 1999** — https://web.archive.org/web/19990904053459/http://search.yahoo.com:80/bin/search?p=christian — 1999-09-04 **(read)** (later than 1997).
  Take: the structure: "Found 673 categories and 10805 sites for christian", then "Category Matches (1 - 20 of 673)"
  above the sites. (By 1999 the paths used " > "; in 1997 Yahoo used ":"; see 97-11.)

**Make it read real**
1. Header grammar: "Seekr found 6 matches for **christian help homosexual**", then "Seekr Category Matches (1 – 1 of 1)"
   with the Ex-Gay path, then "Web Pages (1 – 6 of 6)".
2. Each result: bold title link, a two-line snippet, then the address and "– size 3K – 14 Jun 97" in small grey, and a
   relevance figure at the left ("86%").
3. Page links as "Result Pages: **1** 2 3 [Next >>]"; page 3's failure as in 97-08 (a browser error, not a
   message from Seekr).

### 97-11 · The Seekr directory

**What it is.** Discovery by category: the path down to "Ex-Gay", its sub-categories with counts ("@" marks one
cross-listed from elsewhere), its site listings (the ring's members).

**References**
- **Yahoo!, "Society and Culture: Religion: Christianity", August 1997** — https://web.archive.org/web/19970805124102/http://www10.yahoo.com:80/Society_and_Culture/Religion/Christianity/ — 1997-08-05 **(read)**.
  The exact model. Take: the 447 × 57 menu-bar image at top; the path in bold, one size up, separated by colons
  ("Top:Society and Culture:Religion:Christianity"); the field with `Search` and small "Options", and two radio
  buttons under it ("Search all of Yahoo" / "Search only in **Christianity**"); a two-column list of **bold**
  category names with *italic* counts "(35)"; "@" on cross-listed names ("Companies@", "Software@"); the 28 × 11
  "new" GIF beside fresh ones; a "Net Events: today's chats" line at the top; a one-line text ad at the foot;
  "Copyright © 1994-97".
- **Yahoo!, "Society and Culture: Religion", August 1997** — https://web.archive.org/web/19970805071718/http://www10.yahoo.com:80/Society_and_Culture/Religion/ — 1997-08-05.
- **Yahoo!, "Society and Culture: Sexuality", August 1997** — https://web.archive.org/web/19970801055920/http://www5.yahoo.com:80/Society_and_Culture/Sexuality/ — 1997-08-01.
- **Yahoo! home, August 1997** — https://web.archive.org/web/19970805071802/http://www10.yahoo.com:80/ — 1997-08-05, and
  **30 June 1998** (his archive) — https://web.archive.org/web/19980630072557/http://www.yahoo.com/
- **Web Design Museum: Yahoo in 1998** — https://www.webdesignmuseum.org/gallery/yahoo-in-1998 — his archive (403 to
  automated checks).

**Make it read real**
1. Draw the path with **colons**, bold, one size larger than the body, ending in the category's own name (Yahoo had
   no separate heading: "Top:…:Sexuality:Ex-Gay" *is* the heading). Today `drawDir` draws it at 8 px with " > " and
   then a separate "Ex-Gay (12)" heading (`web1997.ts` ~line 325); the results page's category link (~line 303) too.
2. Under the search field, the two radios: "Search all of Seekr" / "Search only in **Ex-Gay**". Category names in
   **bold**, counts in *italics* in parentheses (today both are plain); one "new" mini-GIF; "International@" already
   follows the real grammar.
3. Site listings as Yahoo did them: a bullet, the linked name, " - " and a short description on the same line; a
   small "cool" picture beside one; a one-line text ad at the very foot; "Copyright © 1995-97 Seekr".

### 97-12 · Fellowship Links — ministries by state

**What it is.** The `dir` page: "Ministries regarding healing from homosexuality… Listed by U.S. state", a table of
states, "Last updated".

**References**
- **"WWW Ex-Gay Links" on GeoCities, international page, December 2001** — https://web.archive.org/web/20011217061929/http://geocities.com/exgaylinks/IntlLinks.html — 2001-12-17
  (documented in `SOURCES_1997_WEB_2026-09-27.md`; the page's own text dates its lists to 1999–2003). Take: a huge
  hand-made link list, a legend of coloured icons, a table of contents, lists by country and by state, webrings and
  mailing lists as headings, a counter.
- **The same site's home, August 2001** — https://web.archive.org/web/20010816185208/http://www.geocities.com:80/exgaylinks/ — 2001-08-16.
- **Exodus International, April 1999** — https://web.archive.org/web/19990417133357/http://www.exodusintl.org:80/ — 1999-04-17
  (documented). Take: the referral network's own home at the end of the decade.
- **The WWW Virtual Library, December 1998** — https://web.archive.org/web/19981201203709/http://www.vlib.org:80/ — 1998-12-01.
  Take: a plain 1990s directory: white page, a two- or three-column table of plain links, nothing else.

**Make it read real**
1. A **table of states** with a visible 1-pixel grid (border=1, cellpadding 2), state names as links, a count after each.
2. A colour legend at the top: small coloured squares (in the era palette) that mark "residential", "support group",
   "counsellor", "under construction" (the period's yellow square for the last).
3. At the foot: "Last updated: June 14, 1997 · send corrections to the webmaster" with a small envelope GIF and a
   mailto link; nothing else decorative.

### 97-13 · "Can you change? YES!" — testimonies

**What it is.** The `geo` page: a free-homepage testimony page ("Then a friend sent me a link.").

**References**
- **GeoCities, Heartland neighbourhood, July 1997** — https://web.archive.org/web/19970703000426/http://www15.geocities.com:80/Heartland/ — 1997-07-03 **(read)** ·
  **Heartland/Plains, August 1997** — https://web.archive.org/web/19970807024629/http://www16.geocities.com:80/Heartland/Plains/ — 1997-08-07.
  Take: the neighbourhood that held family and faith pages ("Christian MIDI songs" among its featured homesteaders),
  its address grammar, its sponsor bar above each page.
- **Restorativland's GeoCities gallery, Heartland** — https://geocities.restorativland.org/Heartland/ — live. Take:
  hundreds of real Heartland pages to pick a palette and a layout from, without linking any one person's page.
- **GifCities (the Internet Archive's GeoCities GIF search)** — https://gifcities.org/ — live. Take: the actual
  "NEW!", "e-mail me", "sign my guestbook", praying-hands and dove GIFs of the period; search the words, copy the
  shape into the era palette (never the file).
- **Angelfire, June 1997** — https://web.archive.org/web/19970605005803/http://www.angelfire.com:80/ — 1997-06-05 ·
  **Tripod, April 1997** — https://web.archive.org/web/19970418071056/http://www.tripod.com:80/ — 1997-04-18.
  Take: the other free hosts and their banners.
- **One Terabyte of Kilobyte Age** — https://oneterabyteofkilobyteage.tumblr.com/ — (403 to automated checks). Take:
  GeoCities pages rendered in period browsers at period sizes.

**Make it read real**
1. Address in GeoCities' shape on the piece's own invented host: `members.homepage.com/Hearth/Meadow/4471/yes.html`
   (neighbourhood / suburb / number), and the host's own ad bar above the page (a thin strip with a 234 × 60 slot and
   "Free home pages!"). Check any new host name is not a live domain before it goes on screen.
2. Testimony quotes as a **centred** column in an *italic serif*, each in a bordered table cell, with a small GIF
   between them (a dove or a sunrise, era palette). The "NEW!" burst beside the newest one.
3. A MIDI line at the bottom ("♫ now playing: amazing.mid") with a tiny embedded-player bar (a grey 144 × 15 strip with
   ► and ■), silent, and "Sign my Guestbook · View my Guestbook" as two small image buttons.

### 97-14 · "Christianity and Homosexuality" — the college faculty page

**What it is.** The `dir` page: help and referrals "in the USA and abroad", and an anonymous mailer.

**References**
- **The documented faculty page, "Christianity and Homosexuality Home Page", February 1999** — https://web.archive.org/web/19990220222444/http://www.messiah.edu:80/hpages/facstaff/chase/h/ — 1999-02-20 **(read)**
  (documented; `SOURCES_1997_WEB_2026-09-27.md`). The model itself. Take: plain white page, a heading with ©, a
  **rainbow bar GIF** as its rule, "new" GIFs beside new items, a logo borrowed from an Angelfire page, a **digits
  counter** ("Only folks downloading images are currently counted"), the **RSACi rating badge** ("We rated with
  RSACi"), a "site map" for browsers with frames and JavaScript, first letters set apart ("P ortland…").
- **Its change log, February 1999** — https://web.archive.org/web/19990203115611/http://www.messiah.edu:80/hpages/facstaff/chase/h/changes.htm — 1999-02-03.
  Take: the dated list of changes ("1996: the anonymous mailer…") as a page of its own.
- **Matt's Script Archive, June 1997** — https://web.archive.org/web/19970615185812/http://www.worldwidemart.com:80/scripts/ — 1997-06-15.
  Take: where 1997 forms came from (FormMail, the guestbook, the counter); the mailer's form grammar: labels left,
  a textarea, `Submit` and `Reset`.
- **RSAC, June 1997** — https://web.archive.org/web/19970606215153/http://www.rsac.org:80/ — 1997-06-06 ·
  **SafeSurf, June 1997** — https://web.archive.org/web/19970610043700/http://www.safesurf.com:80/ — 1997-06-10.
  Take: the content-rating badges family and church pages displayed in 1997.
- **digits.com, June 1997** — https://web.archive.org/web/19970619021320/http://www.digits.com:80/ — 1997-06-19.
  Take: the counter service's digit styles.

**Make it read real**
1. Address with a tilde (`www.faith-college.edu/~staff/h/` is already right); a small grey line at the top: "Return to
   the Faculty Home Pages".
2. The anonymous mailer as a real 1997 form: "Your e-mail (optional):" field, a textarea, `Submit` and `Reset`
   buttons, and under it the promise in small type. Drawn, never typed into (the no-typing law).
3. One invented rating badge (88 × 31, "rated for families", era palette) and a digits-style counter at the foot.

### 97-15 · The Walking-Out Ring, its bar and its member list

**What it is.** The `ring` page: night-sky background, yellow text, cyan links; every page carries the ring's bar
(Prev · Next · Random · List); the list shows 212 member sites, two "under construction".

**References**
- **WebRing, April 1997** — https://web.archive.org/web/19970414080621/http://www.webring.org:80/ — 1997-04-14 **(read)**.
  Take: the ring service's own look: black page, teal text (#3fdfdf), white links, a 468 × 60 ad at the top, a text
  menu "| News | Ring Index | Join | Creating a Ring | Support |", and its explanation of Next / Previous / Random /
  List.
- **RingSurf, December 1998** — https://web.archive.org/web/19981212032340/http://www.ringsurf.com:80/ — 1998-12-12.
  Take: the second ring service, for the list page's layout.
- **Bravenet "sitering" member lists, 2002 and 2003** (documented) —
  https://web.archive.org/web/20020220075002/http://pub3.bravenet.com/sitering/nav.php?usernum=190360998&action=list&siteid=35917 —
  2002-02-20. Take: a real ring's list page: numbered sites, title, one-line description.
- **The ex-gay site ring on Bravenet, December 2004** (documented) —
  https://web.archive.org/web/20041210155856/http://pub44.bravenet.com/sitering/show.php?usernum=3709574186 — 2004-12-10.
  Take: an actual ex-gay ring's own page (later, the webring.org original no longer resolves).
- **Bravenet, January 1999** — https://web.archive.org/web/19990116225702/http://www2.bravenet.com:80/ — 1999-01-16.

**Make it read real**
1. The ring bar as the period's **fragment**: a centred table with a 1 px border, the ring's small logo GIF on the
   left, and the text "This site is a proud member of **The Walking-Out Ring** [ Prev | Skip | Next | Random | List
   Sites ] Want to join? Get the info." The words differ from ring to ring; that shape did not.
2. The list page in the ring service's own look (not the member's): a narrow white or black page, "Sites 1–10 of 212",
   numbered rows, title link and one line each, "Next 10 >>" at the foot.
3. Under construction: the yellow-and-black stripe GIF *or* the yellow square, on two rows only, as now.

### 97-16 · Healing FAQ

**What it is.** A Q/A page on the ring ("Q: What if I have a question? A: Join the chat. Someone is always there.").

**References**
- **The Usenet FAQ archive, December 1996** — https://web.archive.org/web/19961229082710/http://www.cis.ohio-state.edu:80/hypertext/faq/usenet/ — 1996-12-29 ·
  **faqs.org, May 1997** — https://web.archive.org/web/19970531002604/http://www.faqs.org:80/ — 1997-05-31.
  Take: the FAQ as it was born on Usenet: numbered sections ("1.2) What does the Bible say about…"), a header block
  (Archive-name, Posting-frequency, Last-modified), plain monospace text.
- **Yahoo! Christianity category, August 1997** (see 97-11) **(read)** — lists "FAQ - soc.religion.christian" as a site:
  FAQs were destinations in their own right.

**Make it read real**
1. This is the one web page where **monospace is right**: render it as a plain-text FAQ (a `<PRE>` page) in Fixedsys,
   on the ring's background only in a narrow header band.
2. Add the header block ("Last-modified: 14 Jun 1997", "Maintainer: the webmaster") and a numbered table of contents
   that links down the page.
3. Each answer that sends you somewhere (the chat, a ministry abroad) ends with the address written out, as plain-text
   FAQs did, plus the link.

### 97-17 · Understanding the Root

**What it is.** A counsellor's articles ("by a Christian counsellor"): the cause theory, sold. The visual archive says
this page should stay *plain*.

**References**
- **The clinical association's home, December 1997** — https://web.archive.org/web/19971222054508/http://narth.com:80/ — 1997-12-22 **(read)**
  (documented; the best 1997 ministry-side capture). Take: a textured grey background GIF, a centred logo
  (366 × 234), a tagline in small type, a long list of articles each with the **same 20 × 18 bullet GIF**, two "NEW"
  bursts, `<FONT SIZE=-1>`, `<HR>`, the postal address, phone and e-mail at the foot.
- **Love in Action, December 1998** — https://web.archive.org/web/19981212030643/http://www.loveinaction.org:80/ — 1998-12-12
  (documented). Take: the splash-page habit: a parchment background, one emblem, one link "Click here to continue."
- **Christianity.net, January 1997** (see 97-09) — the magazine-article page: headline, byline, body in Times.

**Make it read real**
1. A **logo GIF** centred at the top and a one-line tagline under it in small type; body text in the serif face
   (§1.1), not monospace.
2. A list of the counsellor's other articles in the `NEW`-plus-bullet manner of the 1997 capture: one small round
   bullet GIF repeated, one "NEW" burst.
3. A footer with a (invented) postal address, a phone number with 555, and "e-mail the counsellor". The page's
   authority comes from looking like an office, not a home page.

### 97-18 · A Letter to Parents

**What it is.** "Has your child told you something? Or have you noticed the early signs…": enlisting the family.

**References**
- **The parents' organisation, November 1998** — https://web.archive.org/web/19981111184246/http://pfox.org:80/ — 1998-11-11
  (documented). Take: a white page, centred bold text, broken images, a green LED hit counter bottom left.
- **Focus on the Family, May 1998** — https://web.archive.org/web/19980524024815/http://www.family.org:80/ — 1998-05-24.
  Take: how the largest family ministry of the time dressed its parenting pages (design only).
- **The "Mom" television ad script page, November 2001** — https://web.archive.org/web/20011126031813/http://www.cwfa.org/library/family/truthinlove/mom.shtml — 2001-11-26
  (documented; material from 1998–99). Take: the parent addressed directly, and the phone number as the end card.

**Make it read real**
1. A letter: "Dear Parent," in the serif face, a narrow centred column (about 70 characters), signed with a
   scanned-signature GIF (a pixel squiggle) and "your friends at the fellowship".
2. A boxed call-out "Warning signs" as a bordered table cell with a light background, list items with small bullets.
3. A phone line in large bold at the end ("Call 1-800-555-…") and a mailto envelope GIF: parents were sent to a
   phone, not a form.

### 97-19 · Summer Youth Weekend

**What it is.** The placement, advertised: "Sat 12 – Sun 13 July · for young men aged 13–18".

**References**
- **Yahoo! search, 1999** (see 97-10) **(read)** — shows "Commercial and Summer Camps > Christian Camps" as a category:
  Christian camps were a known listing type.
- **Christianity.net, January 1997** (see 97-09) **(read)** — "Love, Sex & Teens", "Teens – Let's Talk": the youth voice of
  the period's Christian web.
- **MapQuest, December 1997** — https://web.archive.org/web/19971211230909/http://www.mapquest.com:80/ — 1997-12-11.
  Take: the "Click here for a map" link every 1997 event page carried.
- **Love in Action, December 1998** (see 97-17) — the residential ministry's own web presence.

**Make it read real**
1. A flyer in HTML: a big date block at the top (a bordered table cell with the dates), then **Who · What · Where ·
   Cost · Register by** as a two-column table.
2. A small photo slot (a pixel picture of a lake and a cabin, no people) with a 1 px border and a caption in italics.
3. "Click here for a map" and "Download the registration form (Word 6.0, 24K)": the form you print, sign and post.

### 97-20 · Ministries Worldwide

**What it is.** "Help is not only in the USA": a list by country.

**References**
- **"WWW Ex-Gay Links", international page, December 2001** (see 97-12) (documented).
- **Yahoo! Regional: Countries, October 1997** — https://web.archive.org/web/19971015225503/http://www1.yahoo.com:80/Regional/Countries/ — 1997-10-15.
  Take: the plain alphabetical country list of 1997, in columns.
- **Evergreen International, October 2004** (see 03-05) **(read)** — small flag GIFs (24 × 15) as language links, a habit
  that started in the 1990s.

**Make it read real**
1. Countries in three columns, alphabetical, each with a tiny flag (drawn in the palette, simplified, 12 × 9 on the
   canvas).
2. Each country opens to entries in a fixed form: ministry name, city, a postal address, a phone with the country code,
   "English spoken".
3. "Last updated" and "If you know of a ministry not listed here, please e-mail us" at the foot.

### 97-21 · #stillstruggling — the IRC client, the private message, DCC Send and yes.gif

**What it is.** The channel the kit routed him to (felt): a warm room, then MentorRob's private message request, then a
picture sent over DCC that he must accept.

**References**
- **mIRC home page, June 1997** — https://web.archive.org/web/19970629143638/http://www.mirc.co.uk:80/ — 1997-06-29 **(read)**.
  Take: the version of the moment (5.02; "the Switchbar now has mini-icons on its buttons").
- **"What does mIRC look like?", June 1997** — https://web.archive.org/web/19970619024605/http://www.mirc.co.uk:80/look.html — 1997-06-19 **(read)**.
  The board's core. Take: the screenshots of the toolbar, the main window with several channel windows inside it,
  the Status window, the switchbar of window buttons, the minimised-window pictograms, the DCC Send dialog, the DCC
  Get accept dialog and the transfer windows with progress bars, the right-click pop-up menus.
- **mIRC FAQ, November 1996** — https://web.archive.org/web/19961111061216/http://www.mirc.co.uk:80/faq.html — 1996-11-11.
- **ICQ, April 1997** — https://web.archive.org/web/19970408062228/http://www.icq.com:80/ — 1997-04-08. Take: the other
  way strangers found you in 1997 (the "uh-oh" message window), to keep IRC distinct.
- **ACDSee, December 1997** — https://web.archive.org/web/19971221114135/http://acdsystems.com:80/ — 1997-12-21 ·
  **LView Pro, October 1997** — https://web.archive.org/web/19971011051356/http://www.lview.com:80/ — 1997-10-11.
  Take: the 1997 image viewers that opened a received .gif (grey toolbar, the picture at 100%, size and colours in the
  title or status bar).
- **Bridges Across, mailing lists, December 1998** (documented) — https://web.archive.org/web/19981206001012/http://www.bridges-across.org/ba/lists.htm — 1998-12-06.
  Take: the period's list-and-chat culture between the two sides.

**Make it read real**
1. mIRC's **defaults**: a white channel window with black text in Fixedsys (right here), the nick list on the right in
   white with "@" before operators, the topic in the window's title bar ("#stillstruggling [+nt]: one day at a time")
   rather than a strip. Join, part and topic lines in **green** with "***" ("*** Now talking in #stillstruggling",
   "*** Topic is 'one day at a time'", "*** Set by MentorRob on Thu Jul 10 21:02:11"), actions in purple. The black
   window today is a user's custom theme, not 1997's first sight of mIRC.
2. Add the **toolbar** (a row of small grey picture buttons) and the **switchbar** under it (Status · #stillstruggling
   · MentorRob · DCC), all inside one mIRC main window, so the private message opens as a second child window.
3. DCC: the request as mIRC's own "DCC Get" box ("MentorRob has sent you yes.gif (48K). Accept / Cancel"), then a
   small transfer window with a progress bar ("Received 48K of 48K, 1.9K/sec"), then the viewer with the picture at
   100% and "yes.gif - 96x150x256" in its title.

### 97-22 · The Family Form (TriedPath Family Companion)

**What it is.** The mentor's questionnaire about the father, on the desktop; it wears the ministry's 1997 print look
(letterhead, form number, an ad column, a verse; S343).

**References**
- **Love in Action's "The Source" application, 2001 (Smithsonian NMAH.AC.1428)** —
  https://americanhistory.si.edu/collections/archival-collection/sova-nmah-ac-1428 — documented in the KB (bot-checked;
  open by hand). Take: the real programme form's sections, references and tick-box questions.
- **The "Find A Ministry" record, November 2002** (documented) — https://web.archive.org/web/20021107172717/http://www.exodusnorthamerica.org/findministry/ministries/a0001123.html — 2002-11-07.
  Take: the plain data block in monospace that a referral network kept on each place.
- **Microsoft Office 97 pages, January 1998** (see 97-01). Take: Word 97, where such a form on a desktop would open:
  grey-shaded form fields, ☐ tick boxes, a ruler, two toolbars.

**Make it read real**
1. Open it in a **word processor window** (WordPad or Word-97-like: menu bar, toolbar, ruler, a white page with a grey
   desk around it), because a form "on the desktop" was a .DOC file.
2. Draw form fields as **grey-shaded** boxes and ☐ boxes that tick, the way Word 97 forms looked on screen.
3. Keep the letterhead and form number; add a footer "Form FC-3 rev. 5/97 · Please return in the envelope provided".

### 97-23 · TriedPath Fellowship — Placement (the letter)

**What it is.** The placement drawn up from his form, two pages (the room slip and the house rules), with dotted
leaders.

**References**
- **Windows 95 (Toasty Tech)** — http://toastytech.com/guis/win95.html — live. Take: Notepad and WordPad windows.
- **The "Find A Ministry" record, 2002** (see 97-22). Take: the monospace data block.
- **Love in Action, December 1998** (see 97-17). Take: the residential programme's own vocabulary on the web.

**Make it read real**
1. Keep the typewriter/printout face (monospace is right here) but put it on a **paper page** with a faint
   continuous-feed edge (sprocket holes in a light grey) or a letterhead, not on a window's white.
2. "[ already signed ]" as a scanned signature in navy ink, not as text: the parent's signature as an image is what
   makes the consent feel done.
3. Page 2 as a separate sheet that the window scrolls to, with "Page 2 of 2" at the bottom right.

### 97-24 · DIARY.TXT

**What it is.** Notepad with his diary; the system flags it, tries to erase it, and fails.

**References**
- **Windows 95 (Toasty Tech)** — http://toastytech.com/guis/win95.html — live. Take: Notepad: menus **File · Edit ·
  Search · Help** (no Format menu in 1997), Fixedsys, the title "Diary - Notepad", word wrap under Edit.
- **Windows 98 (Toasty Tech)** — http://toastytech.com/guis/win98.html — live. Take: Notepad's famous limit (the page
  notes it still could not open files over about 60K), a period detail for the erase beat.

**Make it read real**
1. Menu bar exactly **File Edit Search Help**; the title bar "Diary - Notepad" (Explorer hid extensions by default)
   [check against a Win95 screenshot].
2. The flag and the erase as **Windows message boxes** (the yellow "!" warning icon, OK / Cancel), stacked as the
   error cascade does, rather than in-text marks.
3. When the erase fails, use a real period refusal: "Cannot delete DIARY: Access is denied. Make sure the disk is not
   full or write-protected and that the file is not currently in use." [check the exact Win95 wording]

### 97-25 · ROOTCAUSE.EXE (Root Cause Digger)

**What it is.** A shareware quiz game from the disk: the programme's answer scores, the honest one is kept.

**References**
- **Windows 95 (Toasty Tech)** — http://toastytech.com/guis/win95.html — live. Take: Minesweeper's frame (the smiley
  button, the red LED counters), the model for small 1997 Windows games.
- **Christianity.net, January 1997** (see 97-09) — "Quiz: Build Your Bible Power", "Trivia: Faith in History": Christian
  quizzes were a 1997 genre.
- **Matt's Script Archive, 1997** (see 97-14) — the shareware economy around such pages.

**Make it read real**
1. A shareware nag on start: "UNREGISTERED COPY — Day 3 of 30 · Register now for $15!" with an OK button that waits a
   moment before it works.
2. Red seven-segment counters for the score, like Minesweeper's.
3. An About box with a small icon, "Version 1.0 · © 1996 TriedPath Fellowship · Shareware", and a credits line.

### 97-26 · The update (1997 → 2003): System Notice, EULA, install, error cascade

**What it is.** "TriedPath Un-Walk — System Notice"; Remind me later works once; the EULA with one live "I Agree";
the install with its changelog; the stack of error windows.

**References**
- **InstallShield, December 1997** (see 97-04). Take: the 1997 licence page: "Software License Agreement — Press the
  PAGE DOWN key to see the rest of the agreement. Do you accept all the terms of the preceding License Agreement?
  If you choose No, Setup will close." with **Yes / No** (not "I Agree"). [check wording]
- **Microsoft Windows pages, January 1998** — https://web.archive.org/web/19980120112046/http://www.microsoft.com:80/windows/ — 1998-01-20.
  Take: how system updates were offered before Windows Update existed (download pages, service packs).
- **Windows 95 (Toasty Tech)** — http://toastytech.com/guis/win95.html — live. Take: the "Copying files…" progress
  dialog (the flying-paper animation between two folders), and the "Setup is restarting your computer" box.

**Make it read real**
1. The EULA's question in the 1997 form (Yes / No under a scrolling text box), with the No drawn dead.
2. The install as the "Copying files…" box with a file name changing under the bar (`C:\UNWALK\FILING.DLL`), its
   changelog in the README the installer shows at the end ("View README.TXT now?").
3. The error cascade as identical Win95 message boxes ("This program has performed an illegal operation and will be
   shut down. If the problem persists, contact the program vendor.", Close / Details >>), each offset 16 px from the
   last; the period's own image of a system that cannot stop. [check wording and icon against a screenshot]

### 97-27 · The 1997 era website (public/sites/1997/)

**What it is.** The project's own website for 1997, in the frame's plain voice, styled as "a GeoCities-style home
page" (construction stripe, Times heading with a shadow, Verdana body, counter, ring bar, ridge footer, "best viewed").

**References**
- **Restorativland, GeoCities gallery** — https://geocities.restorativland.org/ — live. Take: real proportions of a
  1997 home page (a 600 px column, a tiled background, a centred heading GIF).
- **WebRing, April 1997** (see 97-15) **(read)** — the bar.
- **LinkExchange, July 1997** (see 97-09) **(read)** — the 88 × 31 buttons row.
- **GifCities** — https://gifcities.org/ — the badges and "e-mail me" GIFs.

**Make it read real** (it is a reading page for visitors: legibility first, so keep Verdana)
1. A left navigation column built like a 1997 frame (a narrow coloured column with the tabs as small image buttons),
   the page in a 600 px white table beside it.
2. A row of 88 × 31 badges in the footer (invented: "Made with Notepad", "Viewable with any browser", "No cookies"),
   which also says what the page does.
3. "Last updated" with an envelope GIF and a mailto to the project, the ring bar as the period fragment (97-15, 1).

### 2.28 Pointers for what this file does not cover (1997)
- **FIT IN on the handheld** (`s1_fitin.json`): period hardware, not a web page; the Game Boy Pocket's four greens
  are already in `HANDHELD` in the theme.
- **The racket's exercise card** and the **cassettes**: print and objects; references in the tapes' docs
  (`TEACHING_TAPES_2026-11-14.md`).
- **The opening film "Welcome Home"** (an infomercial): for its ad grammar see the documented 1998–99 campaign pages,
  https://web.archive.org/web/20011204191826/http://www.cwfa.org/library/family/truthinlove/ (2001-12-04) and the "Mom"
  script page in 97-18.

---

## 3. 2003 — era e2, Daniel as an adult

### 3.0 Inventory (what the piece draws in 2003)

| id | invented name | kind | what it is for in the story | where it lives |
|---|---|---|---|---|
| 03-01 | Restorify boot splash ("Chase the Clouds") · the LambyOS 2003 boot | CD-ROM splash + karaoke words | consumer software that wants you to know it cost money | `bootSplash.ts`, `s2_lamby.json` osBoot*, `s2_jingle_lyrics.json` |
| 03-02 | the XP-style desktop, tray balloon, screensaver "lambs" | Windows XP-style shell | the same room, six years on; the machine now has a helper | `os.ts` (xp skin), `screensaver.ts` |
| 03-03 | Lamby (intro, programme, notices, guide balloons) | desktop assistant | the helper who conducts and corrects | `s2_lamby.json`, `lambyGuide.json` |
| 03-04 | Restorify — "Today", the daily check-in, the streak | photo "restoration" + check-in software | the programme as software that asks how he is every morning | `restorify.ts`, `s2_lamby.json` |
| 03-05 | Harbor Forums in WebView 6 (rules, index, thread, pages, bookstore, Anchor Program application) | ministry forum and site in an IE6-style browser | the recommendation; peer accountability; the application pre-filled from 1997 | `web2003.ts`, `s2_forum.json` |
| 03-06 | Restorify Media — Your Story (preparation sheet, release form, the tapes, Story Editor) | testimony production tools | the network turns you into media | `testimony.ts`, `s2_testimony.json` |
| 03-07 | the "1997" folder and Your file (read only) | XP Explorer folders | the file came with him; his video is saved there | `folder1997.ts`, `folder1997.json` |
| 03-08 | Stories of Hope · New Morning apply online · Discover the New You (DVDs) | ministry testimony page, form, web shop | his story as a door for the next family | `testimony.ts`, `s2_testimony.json` online |
| 03-09 | NetVision Player — "The New You Program" | streaming ministry TV / infomercial in a media player | Lamby's recommendation after the relapse | `netvision.ts`, `s2_media.json` |
| 03-10 | HopeRestored Messenger · the attachment · Media Player | instant messenger + desktop player | Caleb; his song as a file | `caleb.ts`, `mediaPlayer.ts`, `s2_caleb.json` |
| 03-11 | Restorify — Accountability (the alert) and the Accountability network | accountability software alerts | the wanting is filed as conduct; the network fails to answer | `accountability.ts`, `s2_caleb.json` alert, network |
| 03-12 | PureMail (inbox and letter) | e-mail client | "We have to stop." | `s2_caleb.json` pureMail |
| 03-13 | Restorify — Service Transition (u3 notice) | update notice | the change to 2016 | `update.ts`, `updates.json` u3 |
| 03-14 | the 2003 era website (`public/sites/2003/`) | frame-voice website, "a portal with tabs and a left nav" | everything about 2003, outside the piece | `tools/gen_era_sites.mjs` |

Not covered (§3.15): CLEAR on the flip phone, the pocket pet, the floor marker.

---

### 03-01 · Restorify's boot splash and the 2003 boot

**What it is.** A thirty-second animated splash that cannot be skipped, playing the programme's jingle with its words
lit, then the machine comes up at its new version.

**References**
- **Windows XP pages, January 2002** — https://web.archive.org/web/20020125064426/http://www.microsoft.com:80/windowsxp/ — 2002-01-25.
  Take: the XP boot (black screen, the logo, a small bar of three blue blocks moving) and the blue Welcome screen.
- **iLumina (an animated Bible CD-ROM), May 2002** — https://web.archive.org/web/20020530062805/http://www.ilumina.com:80/ — 2002-05-30.
  Take: Christian consumer software of 2002 selling itself with rendered animation.
- **QuickVerse, January 2002** — https://web.archive.org/web/20020120153859/http://quickverse.com:80/ — 2002-01-20.
  Take: the boxed-software voice ("NEW! Deluxe edition") and box shots.
- **Pinnacle Systems, February 2003** — https://web.archive.org/web/20030205100501/http://www.pinnaclesys.com:80/ — 2003-02-05.
  Take: how consumer software of 2003 looked when it wanted to look expensive (glossy gradients, chrome type).

**Make it read real**
1. End the splash on a CD-ROM **autorun menu** (three large glossy buttons: "Install · Explore · Exit", only the first
   live), the way a 2003 disc greeted you.
2. A small "© 2003 Restorify Inc. All rights reserved. Version 2.0" and a progress line ("Loading components…") in
   the corner while the song plays.
3. The karaoke words in the period's karaoke manner: a fill colour sweeping across each word, on a dark band.

### 03-02 · The XP-style desktop, tray balloon and the "lambs" screensaver

**What it is.** The same room in 2003: an XP-style desktop (sky and grass), an XP tray balloon that speaks once,
the Restorify flock flying out of the dark as a screensaver.

**References**
- **Windows XP (Toasty Tech)** — http://toastytech.com/guis/wxp.html — live **(read)**. Take: the Luna theme (blue
  title bars with rounded tops, the green Start button, the two-column Start menu with the user picture at the top),
  the cream tray balloon with a bold title, an icon and an X.
- **Windows 2000 (Toasty Tech)** — http://toastytech.com/guis/w2k.html — live. Use as contrast: the grey "classic"
  look many 2003 offices still ran.
- **After Dark, December 1997** — https://web.archive.org/web/19971211002724/http://www.afterdark.com:80/ — 1997-12-11 ·
  **Berkeley Systems, December 1998** — https://web.archive.org/web/19981212012824/http://berkeleysystems.com:80/ — 1998-12-12.
  Take: the flock that flies all one way across a black screen, a saver everyone knew; the lambs quote it.
- **Mac OS X (Toasty Tech)** — http://toastytech.com/guis/osx.html — live. Take: the other 2003 desktop (Aqua), as a
  check that ours reads as the PC.

**Make it read real**
1. The Start menu in XP's two columns: the user picture and name at the top on a blue band, "Internet" and "E-mail" at
   the top left, "All Programs ▸" at the bottom, "Log Off" and "Turn Off Computer" in the orange-on-blue footer.
2. Tray: the clock with AM/PM, a speaker, the network icon, the Restorify icon, and the "Hide inactive icons" chevron.
3. Desktop icon labels in white with XP's drop shadow (already done for 2003, S376); the Recycle Bin in the bottom
   right corner.

### 03-03 · Lamby, the assistant

**What it is.** One guide with era skins; in 2003 he presents himself, then Restorify, then conducts the check-in;
balloons with Yes/No; always dismissable.

**References**
- **The Office Assistant's retirement campaign, May 2001** — https://web.archive.org/web/20010505210342/http://www.microsoft.com:80/office/clippy/ — 2001-05-05.
  Take: by 2003 the paper-clip helper was a known joke; Lamby's eagerness lands on a public that already rolled its eyes.
- **Microsoft Agent, December 2000** — https://web.archive.org/web/20001205112800/http://www.microsoft.com:80/msagent — 2000-12-05.
  Take: characters free on the desktop, the cream balloon, "Hide" in the right-click menu.
- **BonziBUDDY, March 2004** — https://web.archive.org/web/20040320010541/http://www.bonzi.com:80/ — 2004-03-20.
  Take: the 2000s free desktop "friend" that was also advertising and tracking: the closest real cousin of a helper
  who files what you do. Design only; never named on screen.
- **Windows XP (Toasty Tech)** — http://toastytech.com/guis/wxp.html — live. Take: XP's own animated helper, the dog
  in the Search Companion, which sat inside a window's left pane (if the gallery does not show it, any XP search
  screenshot does).

**Make it read real**
1. The balloon as Microsoft Agent's: cream (tooltip) fill, rounded corners, the tail to Lamby, the text in Tahoma-like
   type; the choices as blue underlined links in the balloon, not grey buttons.
2. Right-click on Lamby opens a small menu ("Hide", "Options…", "What can I do?"); "Hide" is the dismissal, logged
   (the law).
3. When he is idle, a small idle animation (he looks at his watch, or reads) every so often, as Agent characters
   did, never during `felt` scenes.

### 03-04 · Restorify — "Today", the daily check-in and the streak

**What it is.** The check-in shell: the purity streak ("412 days · includes supervised period"), the Daily
Realignment question with answer chips, the evening check-in. The era site calls Restorify photo "restoration"
software.

**References**
- **Adobe Photoshop Album, February 2003** — https://web.archive.org/web/20030202075251/http://www.adobe.com:80/products/photoshopalbum/ — 2003-02-02.
  Take: 2003's photo organiser: a calendar view, tags, a thumbnail grid, the "fix photo" buttons.
- **Microsoft Picture It! / imaging, July 2003** — https://web.archive.org/web/20030717121500/http://www.microsoft.com:80/products/imaging/ — 2003-07-17 ·
  **Ulead, January 2003** — https://web.archive.org/web/20030128011913/http://www.ulead.com:80/ — 2003-01-28.
  Take: the "restore old photos" promise of 2003 consumer software (scratch removal, red-eye, before / after).
- **Weight Watchers, January 2003** — https://web.archive.org/web/20030122180103/http://www3.weightwatchers.com:80/ — 2003-01-22.
  Take: the 2003 daily tracker (points today, a week's chart, a friendly coach voice): the streak's real grammar.
- **Covenant Eyes, March 2002** — https://web.archive.org/web/20020331121925/http://www.covenanteyes.com:80/ — 2002-03-31 **(read)**.
  Take: Christian accountability software's own 2002 site: a deep navy page (#201e71), rollover image buttons (About,
  Privacy, Testimonials, FAQ, Addiction, Become a member, Log in, Support).

**Make it read real**
1. A left pane of **tasks** in XP's manner (blue gradient pane, collapsible boxes "Today", "My Progress", "Get Help")
   and the main area as the "Today" page; the streak as a big number with a small seven-day bar chart under it.
2. A before / after strip at the top (two small pixel photos, one faded and scratched, one "restored"): the product's
   promise in its own picture.
3. A status bar at the bottom: "Last check-in: today 8:02 AM · Your partner can see your report", so the surveillance
   is the software's ordinary furniture.

### 03-05 · Harbor Forums in WebView 6

**What it is.** The programme's forum in the 2003 browser: a Rules page ("I Agree" live), the index (rooms by age,
sex and marriage; the recommended thread), the thread and its one posted line, Resources pages, "Find a group near
you", Conference 2003, the Bookstore, and the Anchor Program application pre-filled from 1997.

**References**
- **Evergreen International, 28 October 2004** — https://web.archive.org/web/20041028162709/http://www.evergreeninternational.org/ — 2004-10-28 **(read)**
  (documented; his archive's model). Take: a FrontPage site (the `_borders/` folder): beige page (#EDE3D6), teal links
  (#008080), Arial, a 150 × 36 logo, 95 × 20 image buttons ("Home", "Search"), **photo squares about 100 × 100 for each
  audience** (Individuals, Family, Support Groups…), 24 × 15 flag GIFs for languages, a featured book.
- **Exodus International, July 2003** — https://web.archive.org/web/20030722041109/http://exodus-international.org/ — 2003-07-22 **(read)**
  (documented). Take: a Dreamweaver/Fireworks page: tan (#CC9966), Verdana, a 768 px sliced header, rollover image
  buttons, a strip of three portrait photos, a pop-up window on load, zero margins.
- **Bridges Across, Web Forums, December 2003** — https://web.archive.org/web/20031203012836/http://www.bridges-across.org/ba/lists.htm — 2003-12-03 **(read)**
  (documented). The model for Harbor's Rules. Take: a **confidentiality pledge** in capitals ("…YOU MUST OBTAIN
  PERMISSION FROM THE ORIGINAL AUTHOR BEFORE DOING SO. NO EXCEPTIONS!"), registration by e-mail, "a person will verify",
  the forum "accessible only to registered forum participants", a UBB address (`ultimatebb.cgi`).
- **phpBB community forum, February 2003** — https://web.archive.org/web/20030207084200/http://www.phpbb.com:80/phpBB/ — 2003-02-07 ·
  **its "Registration Agreement Terms", September 2004** — https://web.archive.org/web/20040923074041/http://www.phpbb.com:80/phpBB/profile.php?mode=register — 2004-09-23 **(read)**.
  Take: the forum software's grammar: Verdana 11 px, link blue #006699, pale blue-grey rows, folder icons for
  new / no new posts, "Who is Online", and the agreement page's three choices: "I Agree to these terms and am over or
  exactly 13 years of age", "I Agree to these terms and am under 13 years of age", "I do not agree to these terms".
- **UBB (Infopop), January 2002 / January 2003** — https://web.archive.org/web/20020119210144/http://infopop.com:80/ — 2002-01-19 ·
  https://web.archive.org/web/20030130212539/http://www.ubbcentral.com:80/ — 2003-01-30 · **ezboard, January 2003** —
  https://web.archive.org/web/20030130055610/http://www1.ezboard.com:80/ — 2003-01-30.
  Take: UBB for the Topic / Author / Replies / Views / Last Post matrix; ezboard for a free forum with the host's banner
  above the community's own masthead.
- **Regeneration Books catalogue, February 2002** (documented, the best bookstore example) — https://web.archive.org/web/20020202102348/http://www.exodusnorthamerica.org:80/resources/ — 2002-02-02.
  Take: a dark left "Browse" menu of categories, covers in a list, cover · title · two lines · price · order.

**Make it read real**
1. **WebView 6 as Internet Explorer 6 on XP:** icon buttons with only Back, Search and Favorites labelled ("selective
   text on right", XP's default), a green **Go** arrow, "Links »", a throbber (the window flag) at the right of the
   menu bar, and a status bar with the page icon and "Done" at left and "Internet" with a globe at right.
2. **Forum furniture:** a breadcrumb ("Harbor Forum Index » Under 27 » Home from the summer programme"), folder icons
   beside each topic, a "Who is Online" box ("3 members and 12 guests"), "Our users have posted a total of 18,402
   messages", and "Powered by" an invented board engine with a © line. Rules page as the three-choice agreement plus
   Bridges Across's capitals pledge; "I Do Not Agree" drawn dead.
3. **Ministry pages in Evergreen's/Exodus's grammar:** the audience row as four **photo squares** (pixel places, no
   people: a porch, a road, a circle of chairs, a lectern) with captions; image buttons in the left column; the
   Bookstore as cover · title · copy · price · "Add to order"; and one pop-up window on first visit ("Sign up for our
   e-newsletter!") that closes with its X.

### 03-06 · Restorify Media — Your Story (preparation, release, tapes, Story Editor)

**What it is.** The testimony's life cycle in one window: STORY PREPARATION (six topics, answers started for him from
his 1997 file), the media release as a 2003 setup wizard (Decline greyed), the tapes (silent footage, the tape keeps
running after "cut"), the Story Editor ("NewYou_participant_v{v}": BEFORE · THE PROGRAM · AFTER · CALL NOW).

**References**
- **Windows Movie Maker 2, February 2003** — https://web.archive.org/web/20030207041119/http://www.microsoft.com:80/windowsxp/moviemaker/ — 2003-02-07.
  Take: the editor everyone with XP had: the "Movie Tasks" pane (1. Capture Video, 2. Edit Movie, 3. Finish Movie),
  collections of clips, the storyboard / timeline toggle, the preview monitor at right with its seek bar.
- **Pinnacle Studio, March 2002** — https://web.archive.org/web/20020311173244/http://www.pinnaclesys.com:80/studio/ — 2002-03-11.
  Take: the three big tabs (Capture · Edit · Make Movie) of consumer video editing.
- **Windows XP (Toasty Tech)** — http://toastytech.com/guis/wxp.html — live. Take: two wizards. The ordinary XP wizard
  (white header band with title, subtitle and a small icon; grey body; Back / Next / Cancel). And **XP's own Setup**
  screen: a blue panel on the left listing the steps (Collecting information · Dynamic Update · Preparing
  installation · Installing Windows · Finalizing installation) with the current one lit, and "Setup will complete in
  approximately: 39 minutes". The release form's navy step panel is exactly that screen.
- **Pinnacle Systems, February 2003** (see 03-01). Take: the 2003 camcorder-capture vocabulary.

**Make it read real**
1. The release as XP Setup's left panel (steps: Preparation · Release form · The tapes · Your page, the current one
   with a bullet) and the form on a white page beside it; "Decline" greyed exactly as XP greys a disabled button.
2. The tapes in a MiniDV viewfinder grammar: "▶ PLAY" or "● REC" top left, timecode "0:12:05:14" top right, a battery
   icon, "SP", a date stamp bottom right; the tape keeps counting after "cut".
3. The Story Editor as Movie Maker 2: a Movie Tasks pane on the left, the storyboard of four cells (BEFORE · THE
   PROGRAM · AFTER · CALL NOW) at the bottom with a "Show Timeline" button, the preview monitor at right.

### 03-07 · The "1997" folder and Your file (read only)

**What it is.** His file came with him: a folder on the desktop, read only; the programme saves his cut there as
Daniel_1997.wmv; inside are the unsent card, the roll of 27 photos, the certificate, the mix tape's J-card.

**References**
- **Windows XP (Toasty Tech)** — http://toastytech.com/guis/wxp.html — live. Take: Explorer with the blue task pane
  on the left ("File and Folder Tasks", "Other Places", "Details"), Thumbnails view, and the **Filmstrip** view for
  pictures (a large preview, the strip of thumbnails under it, ◄ ► buttons).
- **Adobe Photoshop Album, February 2003** (see 03-04). Take: a 2003 way to show 27 scanned prints.

**Make it read real**
1. Open ROLL_01's pictures in **Filmstrip** view; frame 27 is the last thumbnail, reached with ►.
2. The left pane's "Details" box shows the selected file: "Daniel_1997.wmv · Windows Media Audio/Video file · Date
   Modified: 14 November 2003, 10:12 PM · Size: 3.41 MB".
3. "Read only": the folder's Properties with the Read-only box ticked and greyed; a small padlock over the folder icon
   is not period-true (XP had none); use the Properties box instead.

### 03-08 · Stories of Hope · New Morning apply online · Discover the New You (DVDs)

**What it is.** His story's page ("Daniel's Story — as seen in Discover the New You", WATCH — BROADBAND (300k),
"Requires MediaPlay 9", "This week, N people applied…"), the next family's form with "Daniel's story" already ticked,
and the ministry's DVD shop where Caleb's teaser plays.

**References**
- **People Can Change, January 2003** — https://web.archive.org/web/20030129045212/http://www.peoplecanchange.com:80/ — 2003-01-29 **(read)**
  (documented). Take: a 2003 testimony site still built in a site-builder: lavender texture, teal page (#408080), a
  bordered 323 × 211 logo, "fancy button" GIFs, an "E-Mail Us" button, a hit counter. Small ministries in 2003 still
  looked like 1998, a useful mix.
- **Love in Action, July 2003** — https://web.archive.org/web/20030720052225/http://loveinaction.org/ — 2003-07-20
  (documented). Take: a strip of smiling faces as proof (as a slot only: never draw people).
- **The "Truth in Love" campaign page, December 2001** (documented) — https://web.archive.org/web/20011204191826/http://www.cwfa.org/library/family/truthinlove/ — 2001-12-04.
  Take: video stills with player badges and a call line under each.
- **Apple QuickTime trailers, December 2002** — https://web.archive.org/web/20021202210345/http://www.apple.com:80/trailers/ — 2002-12-02.
  Take: the 2002–03 way to offer a video in sizes/speeds, each a separate link.
- **CBN, February 2003** — https://web.archive.org/web/20030204073408/http://cbn.com:80/ — 2003-02-04 **(read)**.
  Take: a Christian broadcaster's site of 2003: Helvetica/Arial, white, "TODAY'S 700 CLUB — Watch the Program · Audio
  Only" links.
- **Christianbook, February 2003** — https://web.archive.org/web/20030207222018/http://www.christianbook.com:80/ — 2003-02-07.
  Take: the 2003 Christian web shop for the DVD page (cover, title, price, "Add to Cart", "Usually ships in 24 hours").

**Make it read real**
1. The watch links as a 2003 **choice of player and speed**: "Watch: [Windows Media] 56k · 300k  [RealPlayer] 56k ·
   300k", small player logos drawn as invented badges, and "Requires MediaPlay 9 — Download free" under them.
2. The story page in a ministry template: the site's header and left navigation (as Harbor), a still with a 1 px
   border and the quote in italic beside it, "Email this story to a friend" with an envelope icon.
3. The DVD shop as a 2003 catalogue: cover (pixel art, invented), title, "DVD · 28 min", price, "Add to Cart", and
   "Customers who bought this also bought" under it.

### 03-09 · NetVision Player — "The New You Program"

**What it is.** The faux-VHS infomercial (PASTOR DALE, MARCUS, an announcer, a crowd; chyrons, a sing-along, a phone
number), played in a 2003 media player as Lamby's recommendation after the relapse.

**References**
- **RealNetworks, December 2002** — https://web.archive.org/web/20021223144541/http://www.real.com:80/? — 2002-12-23.
  Take: RealOne Player: the video beside a content pane full of channels and offers, "Buffering…" with a percentage,
  the bandwidth line. The closest real model for a player that sells while it plays.
- **Windows Media Player 9, February 2003** — https://web.archive.org/web/20030202064303/http://www.microsoft.com:80/windows/windowsMedia/ — 2003-02-02.
  Take: the 2003 player chrome (the features taskbar on the left, the seek bar, the transport buttons).
- **TBN, January 2003** — https://web.archive.org/web/20030123194214/http://www3.tbn.org:80/ — 2003-01-23 ·
  **CBN, February 2003** (see 03-08) **(read)**. Take: Christian television on the web in 2003: "Watch live",
  schedules, prayer lines, partner appeals.
- **The "Truth in Love" campaign page, 2001** (see 03-08) (documented). Take: ads offered as RealPlayer clips.

**Make it read real**
1. The player as RealOne-like: video on the left, a **content pane** on the right with the ministry's offers (the
   order line, "Partner with us", "More videos"), the player's own logo invented.
2. "Buffering… 42%" and "Connecting to stream…", then a bandwidth line ("300 kbps · Broadband") in the status bar.
3. A chyron band in TV style inside the video (the phone number, "CALL NOW"), and the player's own "Clip info" box
   with title, author ("New You Ministries"), copyright.

### 03-10 · HopeRestored Messenger, the attachment and the Media Player

**What it is.** The conversation with Caleb (felt): a 2003 messenger (MSN look, his ask), a contact list, his display
picture, the transcript; his file "last night_B (rip).mp3" as an attachment; the player it opens in.

**References**
- **MSN Messenger, January 2003** — https://web.archive.org/web/20030130051624/http://messenger.msn.com:80/ — 2003-01-30 **(read)** ·
  **December 2003** — https://web.archive.org/web/20031203125740/http://messenger.msn.com:80/ — 2003-12-03.
  Take: version 5 (early 2003: grouped contacts, emoticons) and version 6 (late 2003: **display pictures**,
  backgrounds, emoticons, the new conversation window).
- **AIM, January 2003** — https://web.archive.org/web/20030122152250/http://aim.com:80/ — 2003-01-22 ·
  **ICQ, February 2003** — https://web.archive.org/web/20030203023733/http://icq.com:80/ — 2003-02-03 ·
  **Yahoo! Messenger, February 2003** — https://web.archive.org/web/20030206191737/http://messenger.yahoo.com:80/ — 2003-02-06.
  Take: the other 2003 messengers, to compare buddy lists and the "is typing" line.
- **Mac OS X (Toasty Tech)** — http://toastytech.com/guis/osx.html — live. Take: Apple's iChat (2002–03), the 2003
  messenger that drew **speech bubbles**.
- **Winamp, January 2003** — https://web.archive.org/web/20030129110347/http://www.winamp.com:80/ — 2003-01-29 ·
  **MusicMatch, February 2003** — https://web.archive.org/web/20030206221324/http://www.musicmatch.com:80/ — 2003-02-06 ·
  **Windows Media Player 9** (see 03-09). Take: how a ripped mp3 played in 2003: Winamp's small black player with a green
  digital time, "128 kbps 44 kHz", the scrolling title.

**Make it read real**
1. **The nudge and the wink are anachronistic.** They came with MSN Messenger 7 in 2005. In 2003 the row under the
   typing box held a **Font** button, an **Emoticons** button and (version 6) **Backgrounds**. The toolbar across the top
   of a version 6 window held Invite · Send Files · video · voice · Activities · Games [check the exact labels]. Change
   `contacts.nudge` / `wink` in `s2_caleb.json` (drawn dead either way).
2. **"Bubbles" is a choice to put to him.** MSN never drew bubbles: each message was "caleb says:" in grey, then the
   text indented under it. iChat drew bubbles. The window can keep bubbles (his 8 Nov ask) and still read as MSN by
   adding the MSN furniture: the "To: caleb <caleb_b@…>" strip at the top, "caleb is typing a message." and "Last
   message received at 11:42 PM on 11/18/2003." in the status bar, display pictures in the right column.
3. **The file:** the attachment as MSN's file-transfer line in the transcript ("caleb wants to send you the file 'last
   night_B (rip).mp3' (2.1 MB). Do you want to Accept (Alt+C) or Decline (Alt+D)…?" [check wording]), then the player
   as a Winamp-like classic skin: tiny, dark, green time digits, the title scrolling.

### 03-11 · Restorify — Accountability (the alert) and the accountability network

**What it is.** The alert fires on the press: "ACCOUNTABILITY ALERT", "● Content Blocked Until Further Evaluation",
"interaction classified: HOMOSEXUAL CONDUCT"; then the system's own list tries the people holding him, and each fails.

**References**
- **ZoneAlarm, December 2002** — https://web.archive.org/web/20021201045604/http://zonealarm.com:80/ — 2002-12-01 ·
  **Zone Labs, January 2003** — https://web.archive.org/web/20030128063615/http://www3.zonelabs.com:80/ — 2003-01-28.
  Take: the defining 2003 alert window: a coloured header band naming the alert class, a plain question, Allow / Deny,
  "Remember this answer", "More Info". The alert as an ordinary piece of security software.
- **Net Nanny, June 2004** — https://web.archive.org/web/20040616033653/http://netnanny.com:80/ — 2004-06-16.
  Take: the blocking page of a filter (a warning icon, the category name, "this site has been blocked").
- **Covenant Eyes, March 2002** (see 03-04) **(read)**. Take: the Christian accountability product's own words
  (partner, report, testimonials).
- **Windows Update, April 2003** — https://web.archive.org/web/20030405181231/http://v4.windowsupdate.microsoft.com:80/ — 2003-04-05.
  Take: a list of items, each with its own status line and result, which is the network window's grammar.

**Make it read real**
1. The alert as a security-suite alert: a header band in the alert colour with the class name, a large icon, the
   classification in a two-column "details" table (Time · Program · Interaction · Classification), a single live
   button. Keep Sérgio's ⟨S⟩ lines exactly as they are.
2. A "Remember this answer" tick box drawn checked and greyed: the decision is not his.
3. The network window as a 2003 status list: each line with a small spinning icon, then a red "x" and the failure
   text, and an overall progress bar that stops.

### 03-12 · PureMail

**What it is.** The envelope that arrives after the apparatus fails: "PureMail — Inbox", "1 new message", "We have to
stop." from "the Restorify team"; Open is held for a few seconds.

**References**
- **Outlook Express, January 2002** — https://web.archive.org/web/20020124023954/http://www.microsoft.com:80/windows/oe/ — 2002-01-24 ·
  **outlookexpress.com, March 2002** — https://web.archive.org/web/20020326013224/http://outlookexpress.com:80/ — 2002-03-26.
  Take: the XP mail client: folders at left ("Inbox (1)" in bold), the message list (! · paper clip · From · Subject
  · Received), the preview pane, unread in bold with a closed envelope.
- **Eudora, February 2003** — https://web.archive.org/web/20030202010327/http://eudora.com:80/ — 2003-02-02. Take: the
  other desktop mail client of 2003.
- **Hotmail, March 2001** — https://web.archive.org/web/20010331035651/http://hotmail.com:80/ — 2001-03-31 (nearest
  usable capture). Take: webmail's sign-in and tabs; its inbox lived behind the log-in and was not archived.
- **Integrity Online, May 1997** (see 97-07) **(read)**. Take: "cleaner" filtered services ran their own mail; a
  name like PureMail is that tradition.

**Make it read real**
1. A three-pane client: folders (Inbox (1), Outbox, Sent Items, Deleted Items, Drafts, and "Filtered (14)") at left;
   one bold unread row in the list; the preview pane empty until Open.
2. The opened message in its own window with a header block (From · Date · To · Subject) on grey, and the period's
   footer ("This message was scanned by PureMail Filter. No objectionable content was found.").
3. The "1 new message" as the tray envelope and a small toast from the tray, as Outlook Express did.

### 03-13 · Restorify — Service Transition (the u3 notice)

**What it is.** "Restorify — Service Transition": the notice that ends 2003; "Remind me later" works once ("Restorify
is being removed. It will ask again."). Its EULA is GracePlatform's community guidelines (2016: the other file).

**References**
- **Windows Update, January 2002 and April 2003** — https://web.archive.org/web/20020124103947/http://windowsupdate.microsoft.com:80/ — 2002-01-24 ·
  https://web.archive.org/web/20030405181231/http://v4.windowsupdate.microsoft.com:80/ — 2003-04-05.
  Take: XP's update language ("Critical Updates", "Review and install updates", the restart prompt).
- **Windows XP (Toasty Tech)** — http://toastytech.com/guis/wxp.html — live. Take: the tray balloon that announces
  updates and the "Restart now / Restart later" box.
- **InstallShield's 2003 licence page** (described from memory; check against any 2003 installer screenshot): radio
  buttons "I accept the terms in the license agreement" / "I do not accept…", Next greyed until accept. [check]

**Make it read real**
1. The notice as an XP tray balloon first ("Restorify is changing. Click here to continue."), then the window.
2. The window with XP's update grammar: a small header band, a list of what changes, "Remind me later" as a link-styled
   button at the bottom left, the main button at the bottom right.
3. If the 2016 EULA keeps a 2003 shell for its first frame, use the radio-button accept form, not 1997's Yes / No.

### 03-14 · The 2003 era website (public/sites/2003/)

**What it is.** The project's site for 2003 in the frame's voice, styled as "a portal with tabs and a left nav"
(Tahoma, navy banner, tab labels, boxes with header strips).

**References**
- **Yahoo!, January 2003** — https://web.archive.org/web/20030127104212/http://www.yahoo.com:80/ — 2003-01-27 ·
  **MSN, February 2003** — https://web.archive.org/web/20030209013241/http://www.msn.com:80/ — 2003-02-09 ·
  **AOL, February 2003** — https://web.archive.org/web/20030204175359/http://www.aol.com:80/ — 2003-02-04.
  Take: the 2003 portal: a fixed-width page, a tab row, boxes with coloured header strips, dense 11 px links.
- **Beliefnet, February 2003** — https://web.archive.org/web/20030202080134/http://beliefnet.com:80/ — 2003-02-02 **(read)**.
  Take: a faith portal of 2003: a long left column of topics A–Z ("Prayer Circles", "Sexuality", "Teens"), a pop-up
  on load (495 × 482), zero margins.
- **Crosswalk, January 2003** — https://web.archive.org/web/20030126080442/http://crosswalk.com:80/ — 2003-01-26.
  Take: the Christian portal of 2003.
- **Yahoo! Groups, January 2003** — https://web.archive.org/web/20030130044519/http://groups.yahoo.com:80/ — 2003-01-30.
  Take: the mailing-list control panel (Messages · Members · Files · Photos · Links · Calendar) his archive suggests
  for 2003's group life.

**Make it read real** (a reading page for visitors: keep it accessible)
1. Fix the page at 760 px, centred, on a light grey ground, as 2003 pages were for 800 × 600.
2. Draw the tabs as 2003 tabs: rounded top corners, the selected tab the same colour as the box under it, the others a
   shade darker (the CSS-only tabs can keep working; this is styling).
3. A footer line in the 2003 manner: "© 2003–2026 … · Privacy · Terms of Use · Contact", small and grey, under a 1 px rule.

### 3.15 Pointers for what this file does not cover (2003)
- **CLEAR on the flip phone** (`s2_clear.json`): Zuma itself is from December 2003 — https://web.archive.org/web/20031214173452/http://popcap.com:80/ (2003-12-14).
- **The pocket pet** (`companion.ts`): https://web.archive.org/web/20030523154226/http://tamagotchi.com:80/ (2003-05-23).
- **The floor marker** is the frame's movement, not a screen.

---

## 4. If only five things change (priority, my reading)

1. **Faces by surface** (§1.1). It changes all 41 entries at once and is the strongest "this is fake" signal today.
2. **Seekr's directory and results in Yahoo's 1997 grammar** (97-10, 97-11): the model is read to the label and the
   change is small (colons, radios, italics, counts).
3. **mIRC's defaults** for #stillstruggling (97-21): white window, green "***" lines, toolbar and switchbar.
4. **Harbor as IE6 + phpBB/UBB + an Evergreen-style ministry page** (03-05): breadcrumb, folder icons, Who is Online,
   photo squares (no people), image buttons.
5. **HopeRestored without the 2005 nudge and wink**, with MSN's own furniture around his bubbles (03-10).

---

## 5. Summary

1. Inventory: 27 entries for 1997 and 14 for 2003 (some hold several windows: browser pages, chat, mail, forum, apps, documents, updates, the two era websites), each with its invented name, story job and file.
2. Every screen has 2–6 real period references, checked on 28 Nov 2026 (Wayback captures confirmed; key pages read as raw HTML for sizes, colours, faces and labels).
3. The biggest cross-cutting tell is type: one monospace face draws every 1997 and 2003 surface; the period used Times/Verdana on pages, MS Sans Serif and Tahoma in windows, and Fixedsys only in Notepad, mIRC and plain text.
4. Concrete corrections found: Yahoo's 1997 colon paths and italic counts, mIRC's white default window, Win95's solid title bars, floppies not autorunning, and MSN's nudge/wink being 2005 (not 2003).
5. Each screen gets three buildable changes, all with invented marks only; the "rainbow rule" and the messenger's bubbles are put to Sérgio as choices, not changes.


---

## 6. Lineage: where each screen came from (for before/after compositions)

*Added 28 Nov 2026. Research only: no code, data or asset changed. Traced through `BUILD_LOG.md`, git history (`main` and
`reinterp`), the June documents in `docs/`, the original build's untracked files in the main checkout, `docs/reinterp/`,
and his words in the co-creation logs. Every image path below was checked with `ls` on 28 Nov. Where nothing was found,
the block says so.*

### 6.0 How to read this section

**Keys used in the blocks.**
- **BL** = `BUILD_LOG.md` in this repo (line numbers). **BL-main** = `~/update-available/BUILD_LOG.md`: the original build's
  own log, Rounds 8–56, 12–25 June. Its rounds after 13 June are **uncommitted** changes in the main checkout (in no
  commit), and that checkout's `docs/ERA2_LOGIC_v1.md` (14 Jun), `ERA2_STORYTELLING_PASS_2026-06-16.md`, `ERA2_AUDIO_DIRECTION.md`
  (15 Jun), `ERA1_2_ADDITIONS_2026-06-30.md`, `data/dialog/s2.json`, `s2_media.json` and `src/desktop/apps/restorify.ts` are
  **untracked** (checked with `git status`, 29 Nov). The reinterp
  ported from them from 8 July (Session 18; `docs/REINTERP_ERA_MINING_R28_2026-07-10.md`). **Back these files up: they are
  the only record of the 2003 build of June.**
- **PS2 / PS3** = `docs/PRODUCTION_SCRIPT_v0.2.md` / `v0.3.md` (10 Jun). **SU4…SU8** = `docs/SCRIPT_UPDATE_v0.4.md` … `v0.8.md`
  (10–13 Jun). **E1L** = `docs/ERA1_LOGIC_v1.md` (12 Jun). **M1 / M2** = `docs/MOODBOARD_ERA1_ROOM.md` / `ERA2_ROOM.md`
  (12–13 Jun). **VCI** = `docs/reinterp/VISUAL_CULTURE_INVENTORY_2026-11-09.md` (what each element evokes, 9 Nov).
- **His words**: **LA / LB / LC** = `research/co-creation-evidence-2026-11-20/logs_A_jun-aug.txt` / `logs_B_sep-oct.txt` /
  `logs_C_nov.txt` (line numbers; some lines are long voice transcripts). **RR3** = `docs/reinterp/REVIEW_ROUND_3_2026-09-17.md`.
  **WT** = `docs/reinterp/WALKTHROUGH_2026-08-21.md`. Typos are his, kept.
- **Image folders** (all verified):
  - **[REF]** `~/Pc_Simulation/References images/` — his own period screenshots, given 16 Sep (Win95 wizards, 95/98/XP desktops).
  - **[EARLY]** `research/article-images-2026-11-26/early-concepts/` · **[JUNJUL]** `research/article-images-2026-11-26/from-downloads-jun-jul/`
    (see that folder's `README.md`).
  - **[SEP22]** `docs/reinterp/review-2026-09-22/img/` — the whole piece photographed on 22 Sep (same frames in `out/tour-e1/`, `out/tour-e2/`).
  - **[P7]** `out/phase7/raw/` — 29 Sep, the first 1997 web pages and Harbor (local, git-ignored).
  - **[OCT31]** `research/article-images-2026-10-31/cropped/` (and `with-ui/`) · **[FIG]** `output/article-figures-2026-10-31/` ·
    **[STILLS]** `out/stills/` (last written 31 Oct).
  - **[VC97]** `research/article-images-2026-11-10/visual-culture-1997-S343/` · **[VC03]** `…/visual-culture-2003-S339/` (9–10 Nov).
  - **[S362]** `research/article-images-2026-11-11/fixes-1997-2016-S362/` (11 Nov).
  - **[SWEEP]** `~/Documents/YUHF-research-archive/worktrees-2026-11-20/agent-a6b16d02f9df057d3/out/s375/browser/sweep/` — 12 Nov,
    every surface a player meets; `*.canvas-os.png` is the flat screen alone, the best "after" half for a composition.
  - **[SHEETS]** `research/article-images-2026-11-12/job19-partA-S375/` — the same day as contact sheets (`sheet-1997*.png`, `sheet-2003*.png`).
  - **[REFSHOTS]** `output/reference-shots-2026-10-31/` — period captures of documented ministry sites, already shot (31 Oct).
    These are ready "before" halves.
- **A numbering trap.** Job 32 (S407, 21 Nov) used its own ids "97-11", "97-15", "97-21" for headset items. They are not these entries.

**The shape of the history, in one paragraph.** The idea starts on 7 June (a ChatGPT concept of "the first desktop", with
real marks, [EARLY] `2026-06-07_chatgpt-concept_the-first-desktop.png`) and his 10 June line "I like the idea of using the mIRC,
MSN" (LA:164). PS2 (10 Jun) already plans a dial-up, "a primitive web ring ('testimonies of freedom')" and the mIRC channel.
The original build (12–13 Jun, `git log main`) made the boot, the mIRC channel and the kit; its continuation (13 Jun–1 Jul,
never committed) made the whole 2003 era (XP, Restorify, Lamby, the MSN-style messenger, NetVision). The reinterpretation (from 2
Jul) kept the channel and 2003's apps, and built the 1997 web (28–29 Sep), the wizard (20 Sep), the folder (31 Oct), the
setup in the stars (13 Oct) and the era sites (1 Nov). His 28 Nov ask ("match it with real examples") is the latest turn.

### 6.1 The cross-cutting look (§1)

- **Type.** One monospace face since the first slice (12 Jun). 13 Sep, `0356fe8f`: "the faces, one per era"
  (`theme/fonts.ts`, bold under 13 px in 1997/2003). His words that day: "we might need to consider fonts from the time and
  adjust them, so they have more contrast or be more legigble. Especially in the Era-1" (2026-09-13, LB:957). VCI (9 Nov) found
  that no font file ships, so "Fixedsys Excelsior" falls back to each system's own face. 12 Nov, he lists "Fixedsys" among
  what he likes (LC:1692). 28 Nov, faces by surface: "sure" (`UIB_JOB_44_2026-11-28.md`, Part A 1).
- **Window chrome.** The grey classic frame exists since 12 Jun (`theme/chrome.ts`, vertical slice `21e982a4`). S165 (21 Sep):
  every 1997/2003 window gets a minimise box and a taskbar button. S295 (2 Nov): 2003 windows take an XP skin.
- **Pictures.** S169 (21 Sep): the desktop icons drawn, ten pictures in the 16-colour palette. S376 (12 Nov): the profile
  pictures as six 32 × 32 Win95-style icons.
- **Ads.** CX3b (24 Oct): FIT IN as a 468 × 60 NetPilot banner under every page, "his yes". S343 (9 Nov, his T38): the banner is
  gone; a 184 × 66 button ad on the portal only.
- **The three page grammars** (`geo`, `ring`, `dir`) and the beaded rule "never a rainbow on a ministry page": S343 (9 Nov).
  **The rainbow rule was lifted on 28 Nov** (S357hq, BL L2494; `UIB_JOB_44` Part A 3), after he looked at the documented 1999
  faculty page.
- **"Not 1990s costume."** From his visual archive (Deep Research, 29 Sep), recorded in `PLAN_WEB_AND_HELPERS_2026-09-28.md` §6.
- **Dropped:** the June OS name **PHASE/2 95** and its tagline "EVERY PHASE PASSES." (a placeholder "for co-writing", E1L
  L127–129). LambyOS was used from 4 Jul (Session 5) and made the name throughout on 3 Oct ("his reason in the article log",
  S209g, BL L1909). The June lines still sit unused in `data/strings/slice.json` (`boot.lines`).

### 6.2 1997

#### 97-01 · LambyOS Setup, with Lamblippy
- **First seen:** 13 Oct, Codex "setup-lamblippy" (`fb39329d`, `data/strings/setup.json`), merged in S239 and made the
  default front door in S240 (13 Oct, BL L1978). The name "Lamblippy" enters git the same day (S238, `6e9e7e90`).
- **Its reference then:** "a canvas-based Win95 LambyOS Setup with silent Lamblippy" (BL L1974): the Win95 setup wizard and the
  1997 paper-clip assistant. VCI: "a 1990s software installer wizard, ending on an advert".
- **Ancestors:** June 10, PS2 Stage 0.2: a "Win3.1/95 setup box", "What should we call you?" (built 12 Jun as the name dialog).
  4 Jul (Session 5): "Before you begin" and "Start-up options" (`opening.json`). 8–9 Jul: the cork board (Sessions 19–32).
  24 Jul (S44, BL L256): the log-in panel. 10 Oct (S227): LambyOS Home, a flat 1997 living room in the manner of a 1995
  "friendly home" shell (his Bob-style reference, `docs/reinterp/refs/lambyos_home_bob_style_reference_2026-10-11.png`).
- **How it changed:**
  - S241 (13 Oct): Lamblippy asks "Is your sound on?"; the About page points to the Library.
  - S245 (14 Oct): the LambyOS advert plays inside the setup, mandatory, no Skip.
  - S248 (15 Oct): a Win95 volume trackbar under Lamblippy's sound balloon.
  - S379 / S381 (12–13 Nov): the Lexicon from the setup; the content note in two halves; "First Words".
- **His words:** "I think we can intrudce this as the desktop of the windows 95, with Lamby version Clippy that serves as the
  connection point that ask you question with buttons to press" (2026-10-12, LB:2666). "when Lamby asks you about the sound also
  have a slider for the sound." (2026-10-14, LB:2798)
- **Earlier images:** [OCT31] `01_setup-in-the-stars_224709.jpg`, `02_lambyos-welcome-in-the-stars_224759.jpg`,
  `03_lambyos-home-edition_105522.jpg`; `output/lambyos-home/desktop-preview.png` and its `concepts/` (the Home rounds, Oct);
  `research/article-images-2026-11-13/job21-partB-S381/pairs/01-note.browser.png` (13 Nov).
- **Dropped:** the "Start-up options" panel (Session 40 retired it, 24 Jul); the log-in panel; the cork board; the
  Bob-style Home ("I think that is not for this project", his ruling 27 Oct); the full/Speedrun choice in the setup (one
  version, 17 Nov). The June "SESSION CONFIGURATION / How long will this machine be yours?" (SU4 L167–184) never got built.
- **Before/after pair:** Period: the Office 97 assistant page, https://web.archive.org/web/19980120112052/http://www.microsoft.com:80/office/
  (or Toasty Tech's Win95 wizard) · Piece: [OCT31] `01_setup-in-the-stars_224709.jpg`. Needs a new still of the setup
  window alone (flat), as no canvas-only frame was found.

#### 97-02 · LambyOS boot · Profile setup · Profile complete
- **First seen:** 12 Jun, `e4fac5e0` (BL L93): "BIOS → PHASE/2 95 loading screen → name". The BIOS named the apparatus:
  "PROFILE SERVICES …… STANDBY / CLASSIFICATION …… STANDBY / NEW OPERATING SYSTEM FOUND". The splash had a four-square mark
  and a banded loading bar. The **profile** and "You can change none of this" first appear on **4 Jul** (Session 5, `aa39aa77`,
  `opening.json`: "LambyOS — starting up", "This computer was made for you.", six icons, "Tell us three things about you.").
- **Its reference then:** M1 §C (12 Jun): Win95/98 startup screens (stormhighway.com, GUIdebook, Toasty Tech).
- **How it changed:**
  - 13 Jun, Round 9: the power-on beat (dark glass, a press on the CRT's button).
  - S156 (20 Sep, BL L1375): the start heard on the way down; an OS splash "the four-square mark, the loading bands" with its
    own chime (`startup_1997`) before the profile. The June mark came back.
  - S369c (12 Nov): the boot screen's last hold lengthened.
  - S376 (12 Nov, BL L2242): the profile pictures redrawn as six 32 × 32 Win95-style icons.
- **His words:** "the computer was made for you with a new opeating system … a boot up sound playful (condescending childish
  with primiritvie midi polyphonic of the lamby chime)" (2026-07-03, LA:673). "We are missing the chime of the boot-up
  "Windows," as we only see the registry, and it jumps to the profile setup." (2026-09-20, LB:1259)
- **Earlier images:** [SEP22] `e1-02-boot.png`, `e1-03-profile-icons.png`, `e1-04-look-profile-filled.png`, `e1-05-look-recap.png`;
  `research/article-images-2026-11-12/job19-partB-S376/pairs/02-1997-profile.canvas.browser.png` (after S376); [SWEEP]
  `e1-boot.canvas-os.png`, `e1-profile.canvas-os.png`. No picture of the June PHASE/2 boot was found ("verified visually", BL L93).
- **Dropped:** the PHASE/2 BIOS lines (still in `slice.json`, not drawn in the visit); the typed name (June; now pre-filled
  "Daniel", "we filled this in for you"); the free-text keyboard (VR pixel keyboard, PS2 L69).
- **Before/after pair:** Period: Toasty Tech's Win95 page, http://toastytech.com/guis/win95.html (the Change Icon list) · Piece:
  [SEP22] `e1-03-profile-icons.png` (22 Sep) beside `job19-partB-S376/pairs/02-1997-profile.canvas.browser.png` (12 Nov).

#### 97-03 · The desktop, Start menu, taskbar and screensavers
- **First seen:** 12 Jun, vertical slice (`21e982a4`): teal #008080 desktop, icons A:\, mIRC, Dossier; a taskbar with a "MENU"
  button and "1997". 13 Jun (Round 10): the desktop starts empty; the kit is the only way in.
- **Its reference then:** the Windows 95 desktop (M1 §C). The screensavers: his 1 Oct brief ("relevant, creative, never over a
  video or a song", BL L1903); VCI: "Windows 95 screensavers: starfield, tumbling 3D text, pipes, maze".
- **How it changed:**
  - S169 (21 Sep, BL L1674): the desktop icons drawn.
  - S208 (1–2 Oct, BL L1903): one saver per era: 1997 the starfield, then the kit's "WALK ON" in chrome 3D text.
  - Codex "more-screensavers" (13 Oct): five pixel savers (pipes, flock, lexicon, marquee, maze).
  - S219 (8 Oct, BL L1922): "LambyOS's Start menu". G3 (15–16 Oct): the Start menu becomes the map of what to do.
  - S279 (1 Nov): the Root Cause icon always on the 1997 desktop.
- **His words:** "Desktop icons too far to the side, should be more usable, missing logos" (2026-09-17, RR3:38). "We can is make
  a screensaver isnpired on the 95 one sthe piped the corridor etc." (2026-10-01, LB:1849)
- **Earlier images:** [SEP22] `e1-06-look-desktop.png`; [FIG] `fig02_e1-02-seat-desktop.jpg`; `out/screensavers/chk_1997a_starfield.png`,
  `chk_1997b_walk_on.png` (2 Oct, with `.mp4`); `out/start-menu-map/` (16 Oct); [SWEEP] `e1-desktop.canvas-os.png`,
  `e1-screensaver-stars.canvas-os.png`, `e1-screensaver-text.canvas-os.png`. His references: [REF] `95.jpg`, `98.jpg`.
- **Dropped:** the dormant Dossier icon and the F2 "flip" (June); the June backlog's "Start-style MENU with a little flag/mark"
  and ticking clock (`OS_STYLING_BACKLOG`, 13 Jun, untracked) were partly realised later.
- **Before/after pair:** Period: [REF] `95.jpg` (his own Win95 desktop shot) · Piece: [SWEEP] `e1-desktop.canvas-os.png`. For the saver:
  After Dark, https://web.archive.org/web/19971211002724/http://www.afterdark.com:80/ · `out/screensavers/chk_1997b_walk_on.png`.

#### 97-04 · UNWALK.EXE and the Un-Walk wizard
- **First seen:** planned 12 Jun in SU7 §6 (the Starter Kit: a disk that "autoruns period-true shovelware", a MIDI hymn, a
  cassette). Built 13 Jun (Round 10, `ce7d227c`) as **FIRSTSTEP.EXE, "FIRST STEPS — Morning Light Fellowship"**, "(c) 1996",
  "♪ hymn.mid — now playing", five booklet pages ending in CONNECT NOW. Renamed **"UN-WALK — TriedPath Fellowship"** the same
  day (Round 11, `7cc5b471`; SU8 §5).
- **Its reference then:** period shovelware and a mailed ministry starter pack; the period words "struggler / SSA / change is
  possible" (E1L L155–158).
- **How it changed:**
  - 13 Jun (Round 11b/11c): the kit becomes a tri-fold brochure holding the floppy in the room.
  - R3-15 / R3-16 (his 17 Sep review): "What is the booklet?"; the white box needs a design.
  - S151 (20 Sep, BL L1231): **a Win95 wizard** from his reference `for the Era-1 programs.png` (picture panel, bold title,
    Back / Next / Cancel); its First Steps page is the era's programme (read · pray · connect · Family Form · journal).
  - S170 (21 Sep): the pledge card becomes step three. S203a (30 Sep): the buttons fit their words.
  - S227 (10 Oct): the visit's two reading pages. S271 (31 Oct): "Un-Walk out of 2003".
  - Sound: S141 (13 Sep) the floppy; `unwalk_loop_1997.mp3`, a hymn "never arriving" (VCI).
- **His words:** "On the "un-Walk" it needs a screen and actually design aestehic, is just a box with white backgound empty with
  some black andw white font." (2026-09-16, LB:1109). "we can clearly have a "The Source" — residential manual which we can infer
  on that to make the digital version of it" (2026-09-28, LB:1703)
- **Earlier images:** [REF] `for the Era-1 programs.png` (his model: the Win95 Add New Hardware Wizard); [SEP22] `e1-09-look-kit.png`,
  `e1-10-look-kit-steps.png`, `e1-11-look-kit-read.png`; [SWEEP] `e1-kit.canvas-os.png`. No picture of the June white window or
  of the booklet pages was found.
- **Dropped:** "Morning Light Fellowship" and "FIRST STEPS" (13 Jun: too close to real organisations, SU8 §5); the
  booklet look (S151); the "♪ hymn.mid — now playing" line (now a loop with no visible line); the June "autorun" (a floppy
  never autoran; see 97-04 above, "Make it read real" 1).
- **Before/after pair:** Period: [REF] `for the Era-1 programs.png` · Piece: [SEP22] `e1-09-look-kit.png` or [SWEEP] `e1-kit.canvas-os.png`.
  A strong pair: his own reference beside what was built from it.

#### 97-05 · The Pray step (the companion tape)
- **First seen:** 13 Jun, kit page 4 "Tape one — a prayer" (`ce7d227c`); E1L §2–3 (12 Jun): a boombox and tape one, "heard AND
  read".
- **Its reference then:** a church cassette and a karaoke-like sung prayer. 10–11 Jul: satirical prayer lyrics drafted
  (`2d8f7919`); the audio guide gives paste-ready prompts (`9af19604`).
- **How it changed:**
  - 22 Aug (`a15d4c68`): the prayer gets a spoken side one.
  - S151 (20 Sep): the sung words from his Whisper transcript, each lit as sung, then Amen (`s1_prayer.json`, 147/147 words).
  - S151c (20 Sep, BL L1285): Amen from the first chorus; an early Amen stops the tape and is filed, flagged.
  - S219 (8 Oct): the prayer plays from the computer. S227 (10 Oct): Amen at once in the visit.
- **His words:** "We need a new prompt for the hymn/prayer, you need to make the lyrics mor ein tuned to the reality of what we
  want if not is too realistic and not satirical." (2026-07-10, LA:1721). "The prayer, in 1997 — I really like that, it offers some
  way of resistance to the system" (2026-09-20, LB:1234)
- **Earlier images:** [SEP22] `e1-13-look-kit-pray.png`, `e1-14-look-kit-pray-words.png`.
- **Dropped:** tape two, "the kid's own mixtape" as a respite seed the system cannot classify (E1L L159–160, a proposal;
  never built; the mixtape survives as a prop and as the J-card in 2003's folder).
- **Before/after pair:** Period: Toasty Tech Win95 (Sound Recorder, CD Player) · Piece: [SEP22] `e1-14-look-kit-pray-words.png`.

#### 97-06 · The pledge card
- **First seen:** S170 (21 Sep, BL L1686), "I-03: THE PLEDGE CARD (1997)", built as the wizard's third step from his deep research
  on youth-ministry pedagogy (the 1990s signed card; Bearman & Brückner 2001).
- **Its reference then:** the 1990s abstinence pledge card (documented in the pledge's `_doc`).
- **How it changed:** S271 (31 Oct): 2003 quotes it back ("Your file says: you signed the pledge card."). S273 (31 Oct): Caleb's
  messenger status is half the pledge, "my eyes and my". S302 (2 Nov): the "Your file says" lines removed from Your Story.
- **His words:** only a research pointer: "I made a deep research that maybe can help here" (2026-09-20, LB:1238).
- **Earlier images:** [SEP22] `e1-16-look-kit-pledge.png`.
- **Dropped:** none found. No June ancestor; the nearest is E1L's "consent theater #1" (inserting the disk yourself, L38).
- **Before/after pair:** Period: True Love Waits, https://web.archive.org/web/19990125092421/http://truelovewaits.com:80/ · Piece:
  [SEP22] `e1-16-look-kit-pledge.png`.

#### 97-07 · Internet Setup Wizard · Make New Connection · Connect To
- **First seen:** 13 Jun (`ce7d227c`), the kit's `dial`: "ATDT 5550197 / DIALING … / CARRIER 28800 / CONNECTED — welcome to
  the fellowship network" on a black terminal. Planned in PS2 L195/L202: "dial-up dialog", "modem handshake (full length — let
  it be long)".
- **Its reference then:** the modem's AT commands; then, from 21 Aug, his references (below).
- **How it changed:**
  - 21 Aug (WT:102): his ask, "a very pixelated GIF of a connection symbol"; he sends the Internet Setup Wizard.
  - S141 (13 Sep): the dial-up sound made (dial tone, tones, handshake; "ours").
  - S148b (16 Sep): "his references found (Internet Setup Wizard, … Make New Connection)".
  - S151 (20 Sep): Connect becomes the Internet Setup Wizard on the black screen: Welcome, Make New Connection, 555-0197,
    dialling.
  - S190 / S194 (28 Sep): the dial-up now lands on NetPilot and the portal, not straight in the channel.
- **His words:** "a very pixelated GIF of a connection symbol" (2026-08-21, WT:102). "The internet log-in sound when the screen
  goes black; the network panel image I shared (find it)" (2026-09-17, RR3:53)
- **Earlier images:** [REF] `to enter online.png` (Win95 "Welcome to Internet Setup!") and `for IRC connection.png` (Win95 "Make New
  Connection"); [SEP22] `e1-18-look-kit-connect.png`, `e1-19-look-setup.png`, `e1-20-look-setup-number.png`, `e1-21-look-setup-dialing.png`.
- **Dropped:** the AT-command terminal (June); the channel opening straight after the modem (S190).
- **Before/after pair:** Period: [REF] `for IRC connection.png` · Piece: [SEP22] `e1-20-look-setup-number.png`. One of the best pairs:
  his own reference, the same dialog, the same field labels.

#### 97-08 · NetPilot 3.0
- **First seen:** S190 (28 Sep, `6f72a35c`, BL L1888): "after the kit's dial-up NetPilot 3.0 opens on Seekr". His idea that week:
  "Let's go for the the browser search (From early internet explorer to modern Chrome)" (2026-09-28, LB:1677).
- **Its reference then:** S197 (29 Sep, BL L1894), from his visual archive: "Netscape 4's grammar (picture buttons Back · Forward ·
  Reload · Home · Search · Print, the Location field, a status bar 'Document: Done')".
- **How it changed:** CX3b (24–25 Oct): FIT IN as a banner inside NetPilot; the Join fix. S284 (1 Nov): Lamby's "Show me" opens
  NetPilot. S343 (9 Nov): no page squeezed by the banner.
- **His words:** "It's a web page printed on 1997 continuous paper, is super interesting, but i still feel like the idea should be
  inside of the computer interactions" (2026-09-27, LB:1657). (The browser grew from this: the printout came first, S185.)
- **Earlier images:** [P7] `web-portal.png` (29 Sep, the chrome as first built); `out/cx3b-decisions/01-netpilot-banner.png` (25 Oct,
  the 468 × 60 banner, since removed); [VC97] `web-portal-canvas.png`.
- **Dropped:** the full-width banner under every page (S343).
- **Before/after pair:** Period: Netscape Navigator 3.0 page, https://web.archive.org/web/19970613235348/http://home.netscape.com:80/comprod/products/navigator/version_3.0/
  · Piece: [P7] `web-portal.png` (29 Sep) and [VC97] `web-portal-canvas.png` (9 Nov) as a three-step strip.

#### 97-09 · The Fellowship Network (portal) and the FIT IN advertisement
- **First seen:** S194 (28 Sep, `6b557a7f`, BL L1892): "the dial-up lands on the fellowship's PORTAL (the kit's home page) —
  'Welcome. Tonight, others like you are online.', one big Join #stillstruggling, then the search … Resources and the Walking-Out
  Ring's list". Planned the same day in `PLAN_WEB_AND_HELPERS_2026-09-28.md` §1.
- **Its reference then:** "a late-1990s ministry portal with a search box and a chat link" (VCI); the network form documented in
  `SOURCES_1997_WEB_2026-09-27.md`. The counter's words echo his find, "There have been OVER 70,000 visitors" (§4.3 there):
  the piece's "OVER 22,000 visitors since June 1996".
- **How it changed:**
  - S217 (4 Oct): FIT IN v4 on the handheld (his "fantastic"). CX3b (24 Oct): FIT IN as a NetPilot banner, his yes.
  - S343 (9 Nov): FIT IN shrinks to a 184 × 66 button ad on the portal only, with PLAY > and an AD tag;
    `fellowship_loop_1997.mp3`, a stiff piano praise chorus, at his 8 Nov ask.
  - S358 / S369 (10–12 Nov): holds and press fixes.
- **His words:** "Should the FIT IN be an AD on the NetPilot?" (2026-10-24, LB:3228). "we need some sort of MIDI song for the
  fellowship network here, because we had the song of the unwalk, and then when we opened this, it became very bare."
  (2026-11-08, LC:349)
- **Earlier images:** [P7] `web-portal.png`; `out/opening-blockers/portal-1997.png` (16 Oct); `out/cx3b-decisions/01-netpilot-banner.png`;
  [VC97] `web-portal-canvas.png`, `web-portal-seat.png`.
- **Dropped:** the 468 × 60 banner on every page (S343). The June neighbour's letter ("Hundreds have found their way back. So
  can you.", PS2 L188–190) was the portal's first ancestor; replaced by the kit on 12 Jun (SU7 §6).
- **Before/after pair:** Period: Christianity.net, https://web.archive.org/web/19970103150806/http://www.christianity.net:80/ (read in §2) ·
  Piece: [VC97] `web-portal-canvas.png`.

#### 97-10 · Seekr — the search and its results
- **First seen:** S190 (28 Sep, BL L1888): "tonight's query already in the field ('christian help homosexual') and the nights
  before in the history; the results are the network … page 3 of the results never loads".
- **Its reference then:** his idea that the search proves "there was already an infrastructure behind" (`s1_browser.json` `_doc`);
  the four-era browser plan in `PLAN_ROUND5_2026-09-27.md`. A June ancestor in name only: the invented "Sift™" search mark
  (SU4 §5), never built for 1997.
- **How it changed:** S198 (29 Sep): the results page names the category first. S343 (9 Nov, T38): "Seekr's results with room
  under each, the page numbers moved up to the header".
- **His words:** "Seekr needs to have a bit more space, so less text" (2026-10-07, LB:2287). "we need a little bit more space to
  make this more legible, because they need a little bit more of distance between them" (2026-11-08, LC:353)
- **Earlier images:** [VC97] `web-results-canvas.png` (after S343). No picture of the 28 Sep results page was found
  (`out/phase7/raw/` has the portal, directory and list, not the results).
- **Dropped:** the "Recent searches" list is still on the portal (§2 97-09 asks him about moving it into NetPilot's History).
- **Before/after pair:** Period: Excite, https://web.archive.org/web/19970725090743/http://www09.excite.com:80/ · Piece: [VC97] `web-results-canvas.png`.

#### 97-11 · The Seekr directory
- **First seen:** S198 (29 Sep, `7c4250d1`, BL L1895): "the Seekr DIRECTORY (Yahoo 1998's grammar, from his visual archive): the
  path down to Ex-Gay (12), sub-categories with counts ('@' cross-listed), site listings".
- **Its reference then:** Yahoo 1998, from his visual archive (Deep Research, 29 Sep; `PLAN_WEB_AND_HELPERS` §6: "discovery can be
  Yahoo's: categories as well as search").
- **How it changed:** S343 (9 Nov): the directory style (white, left-aligned). Nothing else found.
- **His words:** none found.
- **Earlier images:** [P7] `web-dir.png` (29 Sep, the day it was built); [VC97] `web-dir-canvas.png` (9 Nov).
- **Dropped:** none found.
- **Before/after pair:** Period: Yahoo, "Society and Culture: Religion: Christianity", https://web.archive.org/web/19970805124102/http://www10.yahoo.com:80/Society_and_Culture/Religion/Christianity/
  · Piece: [P7] `web-dir.png` beside [VC97] `web-dir-canvas.png`.

#### 97-12 · Fellowship Links — ministries by state
- **First seen:** as paper first. S182 (27 Sep): 1997's referral list on the wall, "the pastor's number in his mother's pen". S185
  (28 Sep, BL L1883): it becomes "a printout of an online ministry directory (tractor-feed 1997 paper, print header, link-blue
  listings, the ring's bar, 1/3, her pen)". On screen: S190 (28 Sep), "a links directory by state with its counter".
- **Its reference then:** his finds of 27 Sep: the GeoCities "WWW Ex-Gay Links" directory, by state and by country
  (`SOURCES_1997_WEB_2026-09-27.md` §2).
- **How it changed:** S343 (9 Nov): the directory grammar, "the states in a bordered table, 'Last updated: June 14, 1997'".
- **His words:** "the ministry website with "resources" being links to page sof opinion of these SOGICE "therapist" and stuff …
  create your version for here" (2026-09-28, LB:1697). He pasted the GeoCities `exgaylinks/links.html` capture on 31 Oct (LB:3555).
- **Earlier images:** the wall printout in the room ([SEP22] `e1-28-flip-wall.png`, `e1-29-look-wall-record.png`); [VC97]
  `web-page-directory-canvas.png`; period: [REFSHOTS] `41_exgaylinks-geocities-2008.png`, `47_cap_exodusintl_199904.png`.
- **Dropped:** the back wall with the printout, and the institution's corner of S183 (decided 16 Nov; retired in S401, 17 Nov,
  BL L2341; live 18 Nov).
- **Before/after pair:** Period: [REFSHOTS] `41_exgaylinks-geocities-2008.png` · Piece: [VC97] `web-page-directory-canvas.png`.

#### 97-13 · "Can you change? YES!" — testimonies
- **First seen:** S190 (28 Sep), "a testimony page". The poster twin, yes.gif, came the same day (S186; see 97-21).
- **Its reference then:** his find, the "Can homosexuals change? YES!" image (he dates it 1996), seen in a 2004 capture
  (`SOURCES_1997_WEB` §2, last row, "image only; no link given").
- **How it changed:** S343 (9 Nov): the GeoCities grammar (tiled pastel ground, pink heading with a shadow, beaded rule, NEW!
  burst, "Sign my Guestbook · View my Guestbook · Best viewed with NetPilot 3.0 at 800 x 600").
- **His words:** "The image homosexual can change? yes is from 1996" (2026-09-27, LB:1623).
- **Earlier images:** [VC97] `web-page-testimony-canvas.png`. None earlier found.
- **Dropped:** none found.
- **Before/after pair:** Period: GeoCities Heartland, https://web.archive.org/web/19970703000426/http://www15.geocities.com:80/Heartland/
  · Piece: [VC97] `web-page-testimony-canvas.png`.

#### 97-14 · "Christianity and Homosexuality" — the college faculty page
- **First seen:** S190 (28 Sep): "a college page of referrals with an anonymous mailer". The title "Christianity and Homosexuality"
  enters git on S184 (28 Sep, the source line on the questionnaire card).
- **Its reference then:** the documented Messiah College faculty page and its change log (1996: "the anonymous mailer so that folks
  can reply with e-mail that does not say who they are"), his find of 27 Sep (`SOURCES_1997_WEB` §2, §3.3).
- **How it changed:** S343 (9 Nov): the directory grammar. 28 Nov: the rainbow rule lifted for this page's model (§1 point 8).
- **His words:** "Just found this 1997:" (2026-09-27, LB:1608), pasting that page.
- **Earlier images:** [VC97] `web-page-college-canvas.png`.
- **Dropped:** none found.
- **Before/after pair:** Period: https://web.archive.org/web/19990220222444/http://www.messiah.edu:80/hpages/facstaff/chase/h/ · Piece:
  [VC97] `web-page-college-canvas.png`. After job 44 (rainbow bar), shoot again.

#### 97-15 · The Walking-Out Ring, its bar and its member list
- **First seen:** planned 10 Jun: "a primitive web ring ('testimonies of freedom')" (PS2 L188). Built S190 (28 Sep): "a webring";
  "every page carries the ring's bar". S194 (28 Sep): "the ring's List shows ten member sites (two 'under construction', period-true)".
- **Its reference then:** his Bravenet sitering finds and the "GaySiteRing / GayChange" ring (2002–2004), `SOURCES_1997_WEB` §2;
  "The webring is the network made visible" (§3.2 there).
- **How it changed:** S185 (28 Sep): the ring's < RING > bar printed on the wall's referral list. S343 (9 Nov): the ring grammar
  (night sky, yellow text, cyan links, three linked rings, "This site is a proud member of…").
- **His words:** "Like a list of other organizations (like the WebRing of the time)?" (2026-09-28, LB:1689). "Amazing work with
  the Webrings. It is defintly all of the visual references of the times that we need to explore and expand." (2026-09-28, LB:1705)
- **Earlier images:** [P7] `web-list.png` (29 Sep); [VC97] `web-page-ring-canvas.png`, `web-list-canvas.png`.
- **Dropped:** the June name "testimonies of freedom".
- **Before/after pair:** Period: WebRing, https://web.archive.org/web/19970414080621/http://www.webring.org:80/ · Piece: [P7] `web-list.png`
  beside [VC97] `web-list-canvas.png`.

#### 97-16 · Healing FAQ
- **First seen:** S190 (28 Sep, `6f72a35c`). Its line "Join the chat. Someone is always there." descends from the June kit's
  closing "ask for Rob" (SU7 L87–88).
- **Its reference then:** not named in the logs.
- **How it changed:** S343 (9 Nov): the ring grammar.
- **His words:** none found.
- **Earlier images:** [VC97] `web-page-faq-canvas.png`.
- **Dropped:** none found.
- **Before/after pair:** Period: the Usenet FAQ archive, https://web.archive.org/web/19961229082710/http://www.cis.ohio-state.edu:80/hypertext/faq/usenet/
  · Piece: [VC97] `web-page-faq-canvas.png`. Needs a new still after any plain-text redesign.

#### 97-17 · Understanding the Root
- **First seen:** S194 (28 Sep): "'Understanding the Root' — the self-therapy theory", in the seller's voice, marked with its
  dossier practice. The words first enter git on 2 Jul in a deep-research file that names a 1997 booklet title
  (`docs/CHATGPT_DEEPRESEARCH_NINE_ROOMS_2026-07-02.md` L22).
- **Its reference then:** "a counsellor's article on 'the root' (the distant father, the unmet need — the documented reparative
  rhetoric)" (`PLAN_WEB_AND_HELPERS` §2). June ancestor: the iceberg worksheet, "every answer routes toward a childhood wound"
  (PS2 L248–253).
- **How it changed:** S343 (9 Nov): the GeoCities grammar (the visual archive had asked for this page to stay plain).
- **His words:** a reference only: "also from 1997 the texts" (2026-09-27, LB:1617), beside a 1997 library text.
- **Earlier images:** [P7] `web-root.png` (29 Sep); [OCT31] `05_1997-understanding-the-root-page_111442.jpg` (31 Oct); [VC97]
  `web-page-root-canvas.png`.
- **Dropped:** none found.
- **Before/after pair:** Period: [REFSHOTS] `44_cap_narth_199712.png` (the documented December 1997 capture, read in §2) · Piece:
  [OCT31] `05_1997-understanding-the-root-page_111442.jpg`.

#### 97-18 · A Letter to Parents
- **First seen:** S194 (28 Sep): "'A Letter to Parents' — the conference guide's warning signs, 'Call your pastor. He will know
  who to call.'".
- **Its reference then:** the documented conference-guide advice (`PLAN_WEB_AND_HELPERS` §2); the parents' market
  (`SOURCES_1997_WEB` §4.4, "a must for parents of homosexual children").
- **How it changed:** S343 (9 Nov): the GeoCities grammar.
- **His words:** none found.
- **Earlier images:** [VC97] `web-page-parents-canvas.png`; period: [REFSHOTS] `46_cap_pfox_199811.png`, `43_cwfa-mom-2001.png`.
- **Dropped:** none found.
- **Before/after pair:** Period: [REFSHOTS] `46_cap_pfox_199811.png` · Piece: [VC97] `web-page-parents-canvas.png`.

#### 97-19 · Summer Youth Weekend
- **First seen:** S194 (28 Sep): "'Summer Youth Weekend 12-19 July'". S209g (3 Oct): "the weekend a legible lie" against the
  packet's 14 days.
- **Its reference then:** the residential programme's own web presence (Love in Action 1998); June ancestor: the "partner house,
  abroad" of the placement (ERA1_ENDING v1) and the camp ending (E1L).
- **How it changed:** S343 (9 Nov): the GeoCities grammar; the summer-weekend wait after Rob's picture shortened from 24 s to 8 s.
- **His words:** on "the page sells a weekend, and the packet in Daniel's hands says 14 days.": "yes this!" (2026-10-03, LB:2025).
- **Earlier images:** [VC97] `web-page-weekend-canvas.png`; the wall calendar's "camp" week ([SWEEP] `e1-room-front.png`).
- **Dropped:** none found.
- **Before/after pair:** Period: [REFSHOTS] `45_cap_loveinaction_199812.png` · Piece: [VC97] `web-page-weekend-canvas.png`.

#### 97-20 · Ministries Worldwide
- **First seen:** S194 (28 Sep): "'Ministries worldwide'".
- **Its reference then:** his find, the GeoCities directory's international page (2001 and 2008 captures, `SOURCES_1997_WEB` §2).
- **How it changed:** S343 (9 Nov): the directory grammar. S259 (24 Oct), "Support — international, Europe, Norway, Portugal", is
  the frame's support page, not this one.
- **His words:** "Like you can see that there was already a huge network even in" (2026-09-27, LB:1615); on the 2008 capture: "it
  self has various Webring websites" (LB:1613).
- **Earlier images:** [VC97] `web-page-intl-canvas.png`.
- **Dropped:** none found.
- **Before/after pair:** Period: https://web.archive.org/web/20011217061929/http://geocities.com/exgaylinks/IntlLinks.html · Piece:
  [VC97] `web-page-intl-canvas.png`.

#### 97-21 · #stillstruggling — the IRC client, the private message, DCC Send and yes.gif
- **First seen:** the oldest screen in the piece. Planned 10 Jun (PS2 1.1, "the mIRC beat (from the 06-10 addition)…
  `#stillstruggling` … MentorRob DMs… `Logging to C:\mirc\logs\`"). Built **12 Jun 05:03** (`21e982a4`, the vertical slice):
  Lume, Branwen, anjo_97, MentorRob; "hey {name} :) you're safe here"; Lume's period line "ok but did anyone tape the x-files
  yesterday" (still in `s1_irc.json`).
- **Its reference then:** mIRC, named from the start; the period words "SSA", "struggling", "walking it out" (SU7 §5).
- **How it changed:**
  - 13 Jun (Round 11b): lines type out; word wrap; Rob's DM in seven beats. Round 11c: slower, for readers of English as a second language.
  - 8 Jul (Session 18): the reinterp ports the main build's resolved IRC.
  - 13 Sep (`78f944e7`): "the channel talks to him": Lume's welcome by name, his one line, Lume pointing him at Rob.
  - S151b (20 Sep, BL L1262): Rob asks before the DM, one live answer (R3-26).
  - S186 (28 Sep, BL L1884): **yes.gif, sent** over DCC, Accept the only live answer, a 1997 image viewer.
  - S190 (28 Sep): the search is how he finds the channel.
  - S226 (10 Oct): Rob's fallback never blocks. S277 / S279 (1 Nov): the chat hands over to the Family Form; it minimises.
  - S407 (21 Nov): the June log line now ends "— the chat is kept in your file." S410 (21 Nov): the IRC blip on Rob's lines only.
- **His words:** "I like the idea of using the mIRC, MSN" (2026-06-10, LA:164). "Said hi, no time to read before Rob appeared.
  Step by step: more channel conversation; Rob a pop-up you accept" (2026-09-17, RR3:55)
- **Earlier images:** [JUNJUL] `2026-06-13_Screenshot-2026-06-13-at-16.17.43-(2).png` — **the first build, 13 Jun**: the channel
  and MentorRob's private message on the CRT, "MENU" and "1997" in the taskbar (crop to the CRT: the rest is his chat app);
  [SEP22] `e1-22-look-irc.png`, `e1-32-look-dm.png`; [P7] `dcc-offer.png`, `dcc-viewer.png`, `yes-poster.png` (29 Sep);
  `out/cx3b-decisions/04-irc-client.png` (25 Oct).
- **Dropped:** free typing ("We cant write inside of the IRC", 7 Jul, LA:1391); the June "flip" to the intake wall after the log;
  the June witness record "CHANNEL LOG: subject not yet online".
- **Before/after pair:** Period: "What does mIRC look like?", https://web.archive.org/web/19970619024605/http://www.mirc.co.uk:80/look.html ·
  Piece: [JUNJUL] the 13 Jun screenshot beside [SEP22] `e1-22-look-irc.png` beside a new still after job 44 (white window). A
  three-step strip: the period, the first build, now.

#### 97-22 · The Family Form (TriedPath Family Companion)
- **First seen:** 3 Jul, Session 4 (R4), "the Origin Story Intake ('97)" provotype (`6d4ffa4c`, `origin_intake_e1.json`). Its real
  model is an anamnestic questionnaire of 1997 (as the Your-file page states, `Claude outputs/your-file-2026-10-27-fixed/your_file_01.png`).
- **Its reference then:** a self-history questionnaire; later "a 1990s ministry print form: letterhead, ad column, clip-out coupon,
  tick boxes" (VCI).
- **How it changed:**
  - S151 (20 Sep): the form is the wizard's fourth step. S184 (28 Sep): its approved source line (speculative; the Love in Action
    Collection).
  - S277 (1 Nov): Rob's chat hands over to the form. S278 (1 Nov): the 1997 form leaves 2003.
  - S343 (9 Nov, T37): "the Family Form in TriedPath's 1997 print look (letterhead, ad column with coupon, numbered questions, tick
    boxes, the envelope), On hold as its own box".
  - S362 (11 Nov): Lamby offers Release Work or the Family Form after the Digger.
- **His words:** "The Family Form still isnt finalized in style, very much barebones still" (2026-09-16, LB:1092). "You can add on
  the lexicon in the end, about the form, about the anamnestic questionnaire" (2026-10-31, LB:3695)
- **Earlier images:** [VC97] `form-frame-canvas.png`, `form-q1-canvas.png`, `form-invite-canvas.png` and the rest of `form-*`;
  [SWEEP] `e1-intake.canvas-os.png`; [S362] `1997/h33-lamby-choice.png`.
- **Dropped:** none found on screen. No June ancestor (the nearest is the packet's fields).
- **Before/after pair:** Period: Love in Action's "The Source" application (Smithsonian NMAH.AC.1428),
  https://americanhistory.si.edu/collections/archival-collection/sova-nmah-ac-1428 · Piece: [VC97] `form-frame-canvas.png`.

#### 97-23 · TriedPath Fellowship — Placement (the letter)
- **First seen:** 13 Jun, `f990f85e`, ERA1_ENDING_SCRIPT v1 (L58–86): "MORNING LIGHT FELLOWSHIP — RESIDENTIAL PLACEMENT… 'First
  Steps' residential · 14 days… partner house, abroad… guardian signature [ already signed ]… Leave behind: music, journals".
  Authored as data on 13 Jun (`e66a219c`, `s1_end.json`).
- **Its reference then:** a parish mail-back enrolment form (the agent's reading of ERA1_ENDING v1).
- **How it changed:**
  - 13 Jun (v2, `5a975e27`): TriedPath and "New Morning".
  - 8 Jul: ported into the reinterp with the diary ending (`363306dc`, `packet.ts`).
  - S227 (10 Oct): "a form has been sent to you" waits for the yes.
  - S272 (31 Oct): the order becomes form → signed letter → DIARY.TXT.
  - S273 (31 Oct): page 2, "Room 3 · Bed B + the rules".
- **His words:** "Maybe Rob sends the image, but the signing of the doucment only comes after you fill out the form" (2026-10-31,
  LB:3507). "the page sells a weekend, and the packet in Daniel's hands says 14 days." — "yes this!" (2026-10-03, LB:2025)
- **Earlier images:** [SEP22] `e1-35-look-packet.png`; [SWEEP] `e1-packet.canvas-os.png`.
- **Dropped:** "Morning Light Fellowship" (13 Jun); "The Turning" (a June rename that went back to New Morning; the double name is
  still flagged in `08_STATUS_REGISTER.md`); the June six-second power-down after the packet.
- **Before/after pair:** Period: the 2002 "Find A Ministry" record, https://web.archive.org/web/20021107172717/http://www.exodusnorthamerica.org/findministry/ministries/a0001123.html
  · Piece: [SEP22] `e1-35-look-packet.png`.

#### 97-24 · DIARY.TXT
- **First seen:** 13 Jun, SU8 §2 and ERA1_ENDING v2 (`5a975e27`): "the diary beat", his line at SU8 L45. Built in the main build
  (BL-main L1281–1311): the line flagged, a two-step deletion freezing at 88 %.
- **Its reference then:** Windows 95 Notepad.
- **How it changed:**
  - 23 Jun (BL-main Round 49): the deletion as a played tug of war.
  - 8 Jul (`363306dc`, Session 22): ported ("Era-1 diary glitch ending").
  - 21 Aug (`6a3639cc`): "give the entry something to defy".
  - S155 (20 Sep): the diary's key, flag and erase sounds.
  - S272 (31 Oct): DIARY.TXT forces the update. S333 (8 Nov): the diary waits for Continue.
  - S362 (11 Nov): the diary's collapse. S398 (16 Nov): one hit area for the diary.
- **His words:** "the diary txt can be the element that makes the transition." (2026-10-31, LB:3507). "oh so it always forces you
  to the Diary. that needs to be added as a point of fixing this, as it should allow you to stop" (2026-10-24, LB:3105)
- **Earlier images:** [SEP22] `e1-36-look-diary.png`, `e1-37-look-diary-written.png`, `e1-38-…`, `e1-39-…`, `e1-40-look-diary-glitch.png`;
  [STILLS] `e1-06-the-diary.png`; [S362] `1997/h36-diary-collapse-t0.png`, `h36-diary-collapse-t3.png`.
- **Dropped:** the June on-screen captions ("you wrote it down…"); the tug of war as a game.
- **Before/after pair:** Period: Toasty Tech Win95 (Notepad) · Piece: [SEP22] `e1-40-look-diary-glitch.png`.

#### 97-25 · ROOTCAUSE.EXE (Root Cause Digger)
- **First seen:** S153 (20 Sep, `7e543788`, BL L1309): "his pick for Lamby's 1997 game (W-L1): Dig Dug → Root Cause Digger, from his
  own design", a second file on the disk "beside `lamby_rig.exe`". The game slot came from S55 (26 Jul): `lamby_rig.exe`, "the
  Era-1 easter egg".
- **Its reference then:** the 1982 dig-and-chase arcade game, shown as "1997 fellowship shareware" (VCI). June ancestors: Sérgio's
  per-era "Games folder" (SU4 L133–139) and the Era-2 worksheet that turns a feeling into a deficit (ERA2_LOGIC, untracked).
- **How it changed:**
  - S215 (4 Oct): v2, leaflets that strengthen the diagnoses; a chapter review where the honest answer scores 0 and is kept.
  - CX3b (24 Oct): the Root Cause add-on migrates with each update.
  - S279 (1 Nov): the icon always on the 1997 desktop.
  - S343 (9 Nov): installed from the start; Lamby offers it before the Family Form; a title screen with the programme's theory;
    deeper earth; its own tune and six sounds.
  - S345 (9 Nov): it opens on the programme's words, each said twice (from the Lexicon).
  - S362 (11 Nov): three levels. S400 (17 Nov): playable on the era sites.
- **His words:** "The Lamby game is Dig Dug → "Root Cause Digger"" (2026-09-20, LB:1221). "I do feel like people should play the
  root cause digger. It is a really cool game that we can improve on it" (2026-11-08, LC:377)
- **Earlier images:** [VC97] `root-intro-canvas.png`, `root-play0-canvas.png`, `root-quiz-canvas.png`, `root-report-canvas.png`; [S362]
  `1997/h34-*.png` (the three levels); [SWEEP] `e1-lamby-rig.canvas-os.png` (the rig lab, its ancestor).
- **Dropped:** none of the game itself found. The other game candidates of 30 Jul ("cut one, keep two") were not traced here.
- **Before/after pair:** Period: Minesweeper's frame (Toasty Tech Win95) for the shareware shell · Piece: [VC97] `root-intro-canvas.png`.
  Needs a still of the shareware nag if one is built.

#### 97-26 · The update (1997 → 2003): System Notice, EULA, install, error cascade
- **First seen:** 10 Jun, SU4 §1.1 (in the scaffold commit, 12 Jun): a balloon notice; "Remind me later works"; a EULA with one "I
  Agree" and a greyed decline; an install with a changelog; restart. ERA1_ENDING v2 (13 Jun): "An update is installing. Do not
  turn off your computer.", the changelog "PHASE/2 95 → PHASE/2 2000 · profile migrated while you were away…". In the
  reinterp: Session 17 (7 Jul, `7dd5b128`), `updates.json` u2 "TriedPath Un-Walk — System Notice".
- **Its reference then:** the Windows update and installer rituals; the June "Error-999 stack" of twelve alerts (BL-main L1216–1231).
- **How it changed:**
  - 22 Aug (`f2ab28b6`): "The error cascade exists: the beat Sérgio remembered losing, built".
  - S229 (11 Oct): the 1997 → 2003 change shows time passing (the calendar turns a page per year).
  - S272 (31 Oct): DIARY.TXT forces the update.
  - S339 (9 Nov, BL L2117): the install in the XP shape and a 2003 restore mark.
  - S346–S348 (9 Nov): the room's era change as a flyover and glob morph, on the computer and in the headset (his final word).
  - S407 (21 Nov): "Update deferred" lives in the taskbar's well after Remind me later.
- **His words:** "I pressed the "remind me later", what happens now? maybe this could be the moment to collect elemnts"
  (2026-07-10, LA:1655). "the update to 2003 should be more in XP styel yes" (2026-11-08, LC:603)
- **Earlier images:** [SEP22] `e1-41-e1-cascade.png`, `e1-42-e1-update-notice.png`, `e1-43-e1-eula.png`, `e1-44-e1-eula-read.png`,
  `e1-45-e1-install.png`; [FIG] `fig03_e1-07-the-cascade.jpg`; [STILLS] `e1-07-the-cascade.png`; [VC03] `u2-notify-canvas.png`,
  `u2-eula-canvas.png`, `u2-install-canvas.png` (after S339); [SWEEP] `e1-update-*.canvas-os.png`.
- **Dropped:** "PHASE/2 2000" in the changelog (now LambyOS); the June power-down; SU8 §7's "cascade guides the player to look
  around" (reversed by his 10 Oct rule: no beat depends on a look).
- **Before/after pair:** Period: InstallShield, https://web.archive.org/web/19971210123744/http://www.installshield.com:80/ · Piece:
  [SEP22] `e1-45-e1-install.png` (22 Sep, Win95 grey) beside [VC03] `u2-install-canvas.png` (9 Nov, XP-shaped). The change of
  shape is itself the story.

#### 97-27 · The 1997 era website (`public/sites/1997/`)
- **First seen:** S283 (1 Nov, `fd38bcc7`, BL L2054): "the four era websites (hub + 1997/2003/2016/2026), About-this window removed".
- **Its reference then:** "a GeoCities-style home page" (`ERA_SITES_2026-11-01.md`). June ancestors: a "minisite colophon" (SU7
  L49) and a "debrief microsite" (CREATIVE_ANALYSIS §8).
- **How it changed:** S291 (2 Nov): the site viewer inside the piece; Truth in Love on 1997's Sources. S316 (7 Nov): his archive
  finds (OUTPOST, Bridges Across). S371 (12 Nov): every sound and film playable. S396 (16 Nov): the references and the floppy draft.
  S400 (17 Nov): the games playable.
- **His words:** "make them into webpages of the time, and the multiple tabs can contain all the information" (2026-11-01,
  `DESIGN_S280_GLOW_SITES_VERA_FADES_2026-11-01.md` L31–33). "make sure all the audios are playable in the close source websites"
  (2026-11-12, `TODO.md` L182)
- **Earlier images:** `research/article-images-2026-11-12/job17-partA-S371/after/pages/page-1997-media.png`;
  `research/article-images-2026-11-16/job28-partB-S396/era-sites/site-1997-references.png`, `site-1997-tape-bar.png`;
  `~/Documents/YUHF-research-archive/worktrees-2026-11-20/agent-a1158173003320940/out/sites-shots/1997-d-*.png` and `1997-m-*.png`
  (desktop and mobile).
- **Dropped:** the in-piece "About this" window (S283).
- **Before/after pair:** Period: Restorativland's GeoCities gallery, https://geocities.restorativland.org/ · Piece: `…/sites-shots/1997-d-story.png`.

### 6.3 2003

*Most of 2003 was first built in June, in the never-committed continuation of the original build (BL-main, Rounds 13–56), and
ported into the reinterp in July. The one June picture of it is [EARLY] `2026-06-17_restorify-daily-realignment-concept.jpg`:
a screenshot of that build (it carries the build's debug pill), with the XP-style taskbar, a green "start" with a cloud,
grassy hills, Restorify's PURITY STREAK and the fluffy Lamby.*

#### 03-01 · Restorify's boot splash ("Chase the Clouds") and the 2003 boot
- **First seen:** June. BL-main (15 Jun): the reboot screen "PHASE/2 2000 … MIGRATING PROFILE / MOUNTING NEW USER" and an XP-style
  log-on "To begin, click your name". `ERA2_AUDIO_DIRECTION` (15 Jun, untracked): a song brief, a "saccharine children's praise
  song from an early-2000s church CD-ROM — theme of a friendly cartoon mascot" ("Lamby Knows What Goes On Inside"). In the reinterp,
  the 30-second jingle "Chase the Clouds" replaced it on 11 Jul (`2d8f7919`, "Lamby jingle swap"; the 60 s cut accepted, `1277c869`).
- **Its reference then:** an early-2000s church CD-ROM; on 4 Sep, his "old disney game cd-rom".
- **How it changed:**
  - 4 Sep (`478a74ec`, `0942a2f8`): "The boot is a CD-ROM splash, not a startup sting" (`bootSplash.ts`).
  - S156 (20 Sep, R3-48): the 2003 boot is black → POST beep and drive → the splash → the crawl → black → "finishing
    installation…" → Lamby.
  - S166 (21 Sep, BL L1601): "The jingle is the programme's, not the machine's": 2003 boots in silence; the song becomes the
    software's, over Lamby's cartoon (asleep, the static in the cloud, the light, the streak).
  - S203a (30 Sep): the lyrics file `s2_jingle_lyrics.json` (the karaoke words).
  - S339 (9 Nov): the 1997 → 2003 install in the XP shape with a 2003 restore mark. S376 (12 Nov): Lamby's cartoon redrawn.
- **His words:** "Would ti make sense for the full 30 sec jingle? we can do some like animation like to old disney game cd-rom?"
  (2026-09-04, LB:341). "Boot music too loud; black screen before the blue house and Lamby's panel; loading bar shorter; no PC
  boot sounds" (2026-09-17, RR3:81)
- **Earlier images:** `out/e2-boot-post.png`, `out/e2-boot-crawl.png`, `out/e2-boot-splash-house.png`, `out/e2-boot-splash-bar.png`,
  `out/e2-boot-splash-end.png` (20 Sep); [SEP22] `e2-02-look-boot-post.png` … `e2-09-look-cartoon-point.png`; [STILLS]
  `e2-02-lamby-asleep.png`, `e2-03-lamby-light.png`; [SWEEP] `e2-splash.canvas-os.png`, `e2-cartoon.canvas-os.png`;
  `research/article-images-2026-11-12/job19-partB-S376/pairs/06-lamby-cartoon.canvas.browser.png` (after S376).
- **Dropped:** the full June song (his 11 Jul swap to the 30 s jingle); the PHASE/2 2000 reboot screen; the XP-style log-on
  "To begin, click your name" (June; not in the reinterp); the startup sting (4 Sep); the jingle as the machine's boot (21 Sep).
- **Before/after pair:** Period: iLumina, https://web.archive.org/web/20020530062805/http://www.ilumina.com:80/ · Piece: `out/e2-boot-splash-house.png`
  (20 Sep) beside [SWEEP] `e2-cartoon.canvas-os.png` (12 Nov).

#### 03-02 · The XP-style desktop, tray balloon and the "lambs" screensaver
- **First seen:** 15 Jun, BL-main Round 13 ("Era-2 XP overhaul"): Luna-style blue, a "Bliss"-like field, glossy blue titles, a
  green start bar whose mark is a cloud puff "NOT the MS flag", a real-time tray clock. 16 Jun (Round 19): icons Restorify,
  Reorientation, Messenger, and dead "SSAmen", "PureMail", "Streak™". In the reinterp: the per-era desktop skins (`dd5e0f1e`,
  8 Jul) and the 2003 arrival (Session 34, 13 Jul).
- **Its reference then:** Windows XP's Luna; M2 option (A) "Y2K/XP optimism curdled" (13 Jun).
- **How it changed:**
  - S208 (1–2 Oct): the 2003 saver, "Restorify's haloed flock with one lamb flying the other way" (his brief).
  - S272 (31 Oct): the 2003 taskbar, "a dark-blue bar, a rounded green start, a teal tray".
  - S286 (1 Nov): 2003's Start menu "in its own year (navy frame, the start button's green along the top, white rows, the banner on
    blue; it was 1997's grey bevel)". S295 (2 Nov): XP windows.
  - S376 (12 Nov, BL L2242): a calmer, darker Restorify wallpaper; every icon label ≥ 4.98:1 with XP's drop shadow; the OEM mark on
    the hill; "journey file migrated" as an 8 s XP tray balloon.
- **His words:** "I like the new bar of inspired by XP, but the start menu, the start bar, is still in the old style." (2026-10-31,
  LB:3719). "I like 2003 new wallpaper, maybe a bit too bright to see well the icons behind them" (2026-11-12, LC:1692)
- **Earlier images:** [EARLY] `2026-06-17_restorify-daily-realignment-concept.jpg` (June); [OCT31] `07_2003-desk-lamby-on-the-monitor_112810.jpg`;
  `out/screensavers/chk_2003_flock.png` (2 Oct); `research/article-images-2026-11-12/job19-partA-S375/mocks/m03-2003-desktop.png`,
  `m03b-2003-desktop-calm.png` (the mock), `job19-partB-S376/pairs/03-2003-desktop.canvas.browser.png` (after); [SWEEP]
  `e2-screensaver-lambs.canvas-os.png`. His references: [REF] `XP.jpg`, `windows XP.webp`, `windows-xp_9aev.1920.webp`.
- **Dropped:** the Bliss-like field (a real wallpaper's look); the dead icons SSAmen and Streak™; the Reorientation app; the June
  log-on (see 03-01).
- **Before/after pair:** Period: [REF] `XP.jpg` · Piece: [EARLY] the June screenshot beside `job19-partB-S376/pairs/03-2003-desktop.canvas.browser.png`.

#### 03-03 · Lamby, the assistant
- **First seen:** 13 Jun, M2 L122–124: "Assistant debuts here as a play on Clippy". 14 Jun, ERA2_LOGIC (untracked): Lamby, the
  "lamb-of-God Clippy-clone". In the reinterp: the rig prototype (3 Jul, `d66ac3e5`, `?lambyrig=1`) and Lamby's debut (Session 34,
  13 Jul).
- **Its reference then:** the Office Assistant ("the lineage quotation", `lambyChar.ts`). Full history in 6.5.
- **His words:** "different vatiantions of Lamby serve as narrative conductors here they help mantain the flow." (2026-07-10,
  LA:1604). "We can play a sad animation like sad Clippy and in this case a Sad Lamby, to educe the shame." (2026-07-24, LA:2263)
- **Earlier images:** [SEP22] `e2-10-look-lamby-hello.png`, `e2-11-look-lamby-begun.png`; `out/login2003/login_2003_song_open.png`
  (20 Oct: "Hello, Daniel. I'm Lamby. I came with the update."); [FIG] `fig18_e2-lamby.jpg`; [SWEEP] `e2-lamby-intro.canvas-os.png`.
- **Before/after pair:** Period: the Office Assistant's retirement page, https://web.archive.org/web/20010505210342/http://www.microsoft.com:80/office/clippy/
  · Piece: [SWEEP] `e2-lamby-intro.canvas-os.png`.

#### 03-04 · Restorify — "Today", the daily check-in and the streak
- **First seen:** 10 Jun, PS2 3.1: a wellness app with a ring "60% WHOLE" and a streak "17 days of integrity". 14 Jun, ERA2_LOGIC:
  the name locked ("-ify" turns repair of identity into a subscription product), the "Daily Realignment", a PURITY STREAK of 412
  "days clean", "How is your walk today?". Built in June (`restorify.ts`, untracked); ported as `restorify.ts` in Session 34 (13 Jul).
- **Its reference then:** "desktop accountability software" (M2, 13 Jun, "Covenant-Eyes-style"); the "sobriety = straightness"
  frame of twelve-step groups; "Every Man's Battle", "bounce your eyes" (ERA2_RESEARCH, untracked).
- **How it changed:**
  - S157 (20 Sep, R3-50): every 2003 program starts with a loading box, "Loading, please wait…".
  - S183f (27 Sep): 2003's plan on its own beats (rules signed → companion → check-in → media → contacts watched).
  - S229 (11 Oct): a "what you can do here" card (`startPanel.ts`: "Today in Restorify", "Next task").
  - CX3c (25 Oct): Restorify's guide answers can be personalised; S272 (31 Oct): personalise by the streak.
  - S284 (1 Nov): the check-in first. S287 (1 Nov): the pocket pet returns to Restorify. S297 (2 Nov): the evening check-in.
  - S339 (9 Nov): "Today" sooner, one-button Next task, Restorify's own loop (a bossa).
  - S357bx (13 Nov): his ruling, keep Agree greyed on page 1 of Restorify's terms.
- **His words:** "The check in also gives a way to see the passage of time, how long he was at the "conversion camp""
  (2026-07-24, LA:2223). "Daily Realignment should have a loading box, like old Windows" (2026-09-17, RR3:87)
- **Earlier images:** [EARLY] `2026-06-17_restorify-daily-realignment-concept.jpg` (June); [SEP22] `e2-12-look-checkin.png`,
  `e2-13-look-checkin-done.png`; `out/phase7/f-e2Restorify.png` (1 Oct); `out/cx3b-decisions/06-restorify-today.png` (25 Oct);
  [FIG] `fig06_e2-04b-close-restorify.jpg`; [VC03] `desk-today-restorify-canvas.png`; [SWEEP] `e2-restorify.canvas-os.png`.
- **Dropped (June, recorded in BL-main and `ERA1_2_ADDITIONS`):** the "60% WHOLE" ring; the Thought Audit orbs, replaced by the
  iceberg worksheet at his Round 13 note; the worksheet itself; "Lamby's Ascent"; the webcam check "straightest smile → FAILED TO
  COMPLY"; the "PhotoRestore … 98% MORE NATURAL" seed; the Reorientation method cards; the Purity Tamagotchi (it came back as the
  pocket pet, S274, 31 Oct). `restorify.ts` notes "No Thought Audit, no webcam"; no later reason found.
- **Before/after pair:** Period: Weight Watchers, https://web.archive.org/web/20030122180103/http://www3.weightwatchers.com:80/ (the
  streak's grammar) · Piece: [EARLY] the June screenshot beside [SWEEP] `e2-restorify.canvas-os.png`. A good three-step strip.

#### 03-05 · Harbor Forums in WebView 6
- **First seen:** planned 10 Jun, PS2 2.1: "phpBB-style forum, 'Walking it out together'", a two-day approval wait, a weekly
  call, "Submit to your mentor". M2 (13 Jun): "the mIRC channel's grown-up successor". Not built in June. Built S191 (28 Sep,
  `42fa9098`, BL L1889): "the Harbor Forums icon (unread) opens the programme's board in WebView 6 … its RULES page — five rules
  ticked, 'Accountability is an act of love', I Do Not Agree drawn dead, I Agree live".
- **Its reference then:** phpBB (June); Evergreen International's 2004 capture and UBB's Topic / Author / Replies / Views grid,
  from his visual archive (29 Sep). Paper twin first: S182 (27 Sep), 2003's rules sheet and application packet on the wall.
- **How it changed:**
  - S196 (28–29 Sep, BL L1893): Harbor becomes a place: index, rooms, Resources, "Find a group near you", "Conference 2003".
  - S198–S200 (29 Sep, BL L1895): Evergreen's 2004 layout, audience tabs, the UBB forum summary, the bookstore, "The Way Out",
    and THE APPLICATION pre-filled from Daniel's 1997 file (the documented form of The Source application, invented name).
  - S339 (9 Nov): Harbor's table. S342 (9 Nov): Harbor's Post posts his testimony; WebView's chrome becomes one shared
    function, with a status bar. S345 (9 Nov): Lamby sends him to Harbor.
- **His words:** "Your file, Harbor... and Route sheet (and is not lined) doesn't have a icon (2003)" (2026-09-29, LB:1732).
  "promote the video inside of the Arbor, like the message board" (2026-11-08, LC:461; "Arbor" is his voice for Harbor)
- **Earlier images:** [P7] `forum-icon.png`, `forum-rules.png`, `forum-index.png`, `forum-index2.png`, `forum-thread.png`, `forum-wound.png`,
  `forum-apply.png`, `forum-applied.png`, `forum-books.png`, `forum-posted.png` (29 Sep); [VC03] `harbor-rules-canvas.png`,
  `harbor-index-canvas.png`, `harbor-thread-canvas.png`, `b-harbor-*.png` (9 Nov). Period, already shot: [REFSHOTS]
  `61_cap_evergreen_200410.png`, `53_cap_exodus-international_200307.png`, `60_cap_regeneration_200306.png`. He also kept a 2004
  ministry page he screenshotted on 13 Jun: [JUNJUL] `2026-06-13_Screenshot-2026-06-13-at-18.19.36.png` (tiled mosaic frame,
  "Start Here", audience links; it carries a real organisation's mark, so reference only).
- **Dropped (planned in June, never built):** the two-day approval wait shown by "two boots pass"; the weekly call; the "WEEK 37"
  loop; the retreat roster and the printer's boarding pass ("a quiet week away. Bring your passport.", PS2 2.3).
- **Before/after pair:** Period: [REFSHOTS] `61_cap_evergreen_200410.png` · Piece: [P7] `forum-index.png` (29 Sep) beside [VC03]
  `harbor-index-canvas.png` (9 Nov).

#### 03-06 · Restorify Media — Your Story (preparation, release, tapes, Story Editor)
- **First seen:** S205 (1 Oct, `04733a06`, BL L1900): STORY PREPARATION (six topics, each with a line from his 1997 file), MEDIA
  PARTICIPATION & RELEASE ("DISTRIBUTION: APPROVED"), TAPE_04_CAPTURE (the tape running on after cut; Caleb walking in), the Story
  Editor (CONFUSION → SURRENDER → CHANGE → HOPE), Export to DVD-R. June ancestors: "a public testimony to record" (ERA2_LOGIC
  S2.7, never built) and the VHS testimony tape "glossy, stalling, rewinding" (PS2 1.3).
- **Its reference then:** his 30 Sep idea and the 2004 testimony film he named; the documented testimony practice
  (`SOURCES_TESTIMONY_*`, VCI).
- **How it changed:**
  - S207 (1 Oct): the editor's cells become BEFORE · THE PROGRAM · AFTER · CALL NOW.
  - Codex F1 (15 Oct): the helper quiet over the videos; Caleb's webcam tape; the B-roll cut.
  - S302 (2 Nov): Your Story without the "Your file says" lines.
  - S339 (9 Nov): the story saved to the 1997 folder and uploaded from there.
  - S362 (11 Nov): Restorify Media's own look; the release form as an XP setup screen.
  - S403b (17 Nov, his idea): "Send to the network" → "Sent. Shared with 38 ministries in 9 countries."
- **His words:** "Maybe Daniel is request to come and film his testimony to comply with is evengelization needs?"
  (2026-09-30, LB:1765). "this needs a redesign for the XP era" (2026-11-10, LC:1106)
- **Earlier images:** `Claude outputs/your-file-2026-10-27-fixed/release.png` (27 Oct: the release in a Win95-grey window, Decline
  greyed) and `caleb_take.png`; [S362] `2003/h37-release-form-xp.png`, `h37-restorify-media-prep.png`, `h37-cut-editor-preview-with-bed.png`,
  `h37-daniels-story-playing.png` (11 Nov).
- **Dropped:** the editor's CONFUSION → HOPE labels (1 Oct); the "Your file says" lines (2 Nov).
- **Before/after pair:** Period: Toasty Tech's Windows XP page (XP Setup's step panel), http://toastytech.com/guis/wxp.html · Piece:
  `Claude outputs/your-file-2026-10-27-fixed/release.png` (27 Oct) beside [S362] `h37-release-form-xp.png` (11 Nov). The shift from
  1997 grey to XP is visible in one step.

#### 03-07 · The "1997" folder and Your file (read only)
- **First seen:** S274–S275 (31 Oct, `9d6a9a5a`, BL L2046), from `DESIGN_MISSING_YEARS_2026-10-31.md`: the unsent postcard, a
  27-exposure roll and frame 27 (a door ajar, two beds' ends, no one), the certificate ("Don't let them keep all of it. C. Room 3,
  Bed B"), the tape's card, the room in 1999; "trees redrawn as pines (they read as crosses)"; THE CONDUCT RECORD as Your file's
  second page. Ancestors: "profile migrated while you were away" (ERA1_ENDING v2, 13 Jun); THE RECORD and the Dossier's "Your
  file" view (15 Sep, `3aecf08b`).
- **Its reference then:** "a file-manager folder with thumbnails and a .wmv" (VCI).
- **How it changed:** S285 / S291 (1 Nov): frame 27 redrawn after his generated reference (one-point perspective, brick wall, two
  beds) and circled. S339 (9 Nov): folder × 3 art, X back to the list; Daniel_1997.wmv is saved there.
- **His words:** "I really like the folders of the 1997 folder. We should have more content like this." (2026-10-31, LB:3759).
  "This is really difficult to read. It needs to be worked over, or it's just because of the serrated lines." (2026-11-08, LC:457)
- **Earlier images:** `Claude outputs/your-file-2026-10-27/your_file_01.png` … `_11.png` (27 Oct, Your file as a text page, before
  the folder); [OCT31] `08_2003-the-1997-folder-roll_231529.jpg` (31 Oct); [VC03] `f-list-canvas.png`, `f-card-canvas.png`,
  `f-cert-back-canvas.png`, `f-story-canvas.png`, `f-uploading-canvas.png` (9 Nov). His reference for frame 27: [REF]
  `Gemini_Generated_Image_23fkg423fkg423fk.jpeg` (a generated picture, not a period one).
- **Dropped:** none found.
- **Before/after pair:** Period: Toasty Tech XP (Explorer's Filmstrip view) · Piece: [OCT31] `08_2003-the-1997-folder-roll_231529.jpg`.

#### 03-08 · Stories of Hope · New Morning apply online · Discover the New You (DVDs)
- **First seen:** S205 (1 Oct): "Stories of Hope (the page, the .wmv buffering on dial-up, 'Start here', the week's count)".
  "New Morning" is a June name (ERA1_ENDING v2, 13 Jun). "Discover the New You" enters git on 25 Jul (`a9477ff8`, the New You
  video).
- **Its reference then:** "an early-2000s ministry media shop: DVD set ($19.99), 'watch' with dial-up buffering, share links" (VCI).
- **How it changed:** S339 (9 Nov): the order "his page → the parents' form (explained) → the DVD collection with Caleb's teaser"
  ("The people. Like my roommate, Daniel—"). UiB job 2 (9 Nov, `f4369cca`): the DVD page inside the 2003 browser. S342 (9 Nov):
  Restorify Media's pages open in WebView; the teaser plays in MediaPlay 9 with Caleb in frame.
- **His words:** "jump into the website where you can see Caleb's testimony, you can see Daniel's story as part of a collection of
  DVDs" (2026-11-08, LC:445). "Stories of hope. Yes. This needs a song." (2026-11-10, LC:1110)
- **Earlier images:** [VC03] `b-site-page-canvas.png`, `b-site-buffer-canvas.png`, `b-site-apply-canvas.png`, `b-site-dvd-canvas.png`,
  `t-dvd-canvas.png`, `t-teaser-a-canvas.png`. Period, already shot: [REFSHOTS] `56_cap_loveinaction_200307.png`, `42_cwfa-truthinlove-2001.png`.
- **Dropped:** June's "mailed VCD/CD object" (`ERA1_2_ADDITIONS` L38), ruled an interruption instead.
- **Before/after pair:** Period: [REFSHOTS] `56_cap_loveinaction_200307.png` · Piece: [VC03] `b-site-dvd-canvas.png`.

#### 03-09 · NetVision Player — "The New You Program"
- **First seen:** 30 Jun, `ERA1_2_ADDITIONS` §2 and the evangelist commercial script; built in June (`s2_media.json`, untracked, 1 Jul):
  "NetVision Player", THE NEW YOU, "a ministry of Restorify™", PASTOR DALE / MARCUS / ANNOUNCER / CROWD, "1-800-NEW-YOU8", "3
  easy payments of yourself", "▶ SP 11·14·2003". Ported 11 Jul; built in the reinterp in Session 35 (14 Jul, `fb87b810`).
- **Its reference then:** a faux-VHS infomercial (scanlines, RGB split, tracking), the karaoke bouncing ball, the 1998 "Truth in
  Love" ads, toll-free-number grammar; his 30 Jun pixel-art reference.
- **How it changed:** S51 (25 Jul): "the New You video IS the song now — real track, real timings, real karaoke". 28 Jul: an offline
  renderer; "the infomercial gets a cast — the woman's voice is the one making the demands". S358 (10 Nov): the frame re-registered.
  S408 (21 Nov): the film's ±1 px bob (his "like scan lines"). Its place moved from June's interruption after the first
  realignment to Lamby's recommendation after the relapse.
- **His words:** "I am amazed by the Generative Pixel Art … this should definitely be the styling for the TvEvangelist"
  (2026-06-30, LA:356). "they need more floureshing because it doesnt give much of a Come to us creepy vibe." (2026-07-28, LA:2881)
- **Earlier images:** [SEP22] `e2-21-look-netvision.png`; `out/phase7/f-netvision.png`, `f-netvisionOffer.png`; [VC03]
  `player-opening-canvas.png`, `player-playing-canvas.png`; [SWEEP] `e2-netvision.canvas-os.png`; films: `out/new_you_ORIGINAL.mp4`,
  `out/new_you_infomercial.mp4`, `out/new_you_FEATURING_DANIEL.mp4`.
- **Dropped:** the infomercial as cassette "Tape B" (R28 era mining, 11 Jul).
- **Before/after pair:** Period: RealNetworks, https://web.archive.org/web/20021223144541/http://www.real.com:80/? · Piece: [SEP22] `e2-21-look-netvision.png`.

#### 03-10 · HopeRestored Messenger, the attachment and the Media Player
- **First seen:** "HopeRestored" is first a ministry mark on the neighbour's letter (PS2 L192, 10 Jun). 16 Jun, BL-main Round 19:
  a HopeRestored Messenger icon, "period-true to the 2000s", from his own MSN mock (`ChatGPT_MSN.png`, not found on disk). Round 22
  (16 Jun): "Era-2 MSN romance opening" with Caleb. In the reinterp: S45 (25 Jul, `a7112c45`), `caleb.ts`.
- **Its reference then:** MSN Messenger, named by him on 10 Jun.
- **How it changed:**
  - 24 Jul: the Caleb script drafted and revised with his pass. S48 (25 Jul): re-timed for a reader.
  - 14 Sep: Caleb's song under the thread (`0486a326`).
  - S157 (20 Sep, R3-51/52): "the 2003 IM look — the mark, the contact strip, a dead Nudge · Wink · Font toolbar, a contact list
    down the right"; the rip as an attachment that opens a Media Player.
  - 25 Oct: Caleb's shared-room line approved by him. S273 (31 Oct): his status is half the pledge.
  - S300 (2 Nov): the messenger pings when it lands.
  - S339 (9 Nov): "MSN Messenger (bubbles, scroll), the song's Wait/Go on, the player's Loop". S342: Caleb's last line for every player.
  - S362 (11 Nov): the first chips; the cascade slower.
- **His words:** "Love that Caleb messages are popping up as the glitches happen. like in a style of msn side message?"
  (2026-07-24, LA:2268). "it should be closer to MSN. So like the bubbles, you should be more able to see them" (2026-11-08, LC:465)
- **Earlier images:** [SEP22] `e2-14-look-message-toast.png`, `e2-15-look-message.png`, `e2-16-look-chip-its-me.png` …
  `e2-19-look-chip-want-you-too.png`; `out/phase7/f-calebChat.png`; [OCT31] `10_2003-caleb-messenger-last-night_232619.jpg`;
  [FIG] `fig07_e2-06-close-messenger.jpg`; [VC03] `chat-canvas.png`, `song-hold-canvas.png`; [S362] `2003/h32-messenger-first-chips.png`.
- **Dropped:** "Mira" (June's scandal messenger, swapped to Caleb, BL-main Round 22). The 2005 Nudge and Wink are still drawn (see
  §3 03-10; job 44 Part A 2).
- **Before/after pair:** Period: MSN Messenger, https://web.archive.org/web/20030130051624/http://messenger.msn.com:80/ · Piece: [SEP22]
  `e2-15-look-message.png` (22 Sep, before the bubbles) beside [S362] `h32-messenger-first-chips.png` (11 Nov).

#### 03-11 · Restorify — Accountability (the alert) and the accountability network
- **First seen:** 16 Jun, BL-main Round 22: "ACCOUNTABILITY ALERT", the chat redacted "Content Blocked Until Further Evaluation",
  "interaction classified: HOMOSEXUAL CONDUCT", "SOBRIETY BROKEN 412 → 0 · for no one special". 15 Jun (Round 17b): the Witness
  Compliance Dashboard, "PHASE/2 — PARTNER VIEW". In the reinterp: S45 (25 Jul, `accountability.ts`).
- **Its reference then:** Covenant Eyes-style accountability software and its partner report (M2; ERA2_RESEARCH).
- **How it changed:** S157 (20 Sep, R3-58/59): "the network is SEEN failing … the partner (no answer), the mentor line (number not in
  service), the care server (not responding), the regional office (closed) — 'Network status: none reachable. Escalation failed.'".
  S228 (11 Oct): a press hurries the current step. S342 (9 Nov): the alert waits for Next (or 20 s, no countdown). S345 (9 Nov): its
  silent steps.
- **His words:** "it flags your homosexual conduct because we "want" Caleb, which validates our homosexual intentions."
  (2026-07-24, LA:2261). "the text inside of the Restorify-Accountability; it needs to take more time to be readable."
  (2026-07-25, LA:2359)
- **Earlier images:** [SEP22] `e2-20-look-alert.png`, `e2-22-look-network-failing.png`; `out/phase7/f-calebAlert.png`, `f-calebCaught.png`;
  [VC03] `b-alert-stop-canvas.png`, `net-failing-canvas.png`, `err-404-canvas.png`; [SWEEP] `e2-caleb-alert.canvas-os.png`.
- **Dropped:** the partner-view dashboard (the back wall's 2003 face, retired with the back wall, S401, 17 Nov); June's "● REC — the
  accountability panel saw all of it" (Round 27); June's clip-on webcam (Round 34).
- **Before/after pair:** Period: ZoneAlarm, https://web.archive.org/web/20021201045604/http://zonealarm.com:80/ · Piece: [SEP22] `e2-20-look-alert.png`.

#### 03-12 · PureMail
- **First seen:** 16 Jun, BL-main Round 19: a dead envelope icon named PureMail; the June collapse lines "A message from the Restorify
  team. / We have to stop. / For years we asked you to call yourself broken…" (`s2.json`, untracked). So "We have to stop." is a June
  line. In the reinterp: the E2 homecoming script (12 Jul, `61684da6`).
- **Its reference then:** a composite of documented public apologies by former leaders (ERA2_RESEARCH); "cleaner" filtered
  services that ran their own mail (§3 03-12).
- **How it changed:** S46 (25 Jul): build-time speech, Lamby reads the apology. S157 (20 Sep): the envelope tears in on the network's
  failure. S333 (8 Nov): "PureMail text only". S339 (9 Nov): the order contacting → Error 404 → PureMail → the Messenger. S362
  (11 Nov): PureMail says the rest is in the email. [Not checked whether the spoken apology still plays.]
- **His words:** "S2R.5 yes love the PureMail here, we can even use the TTS to read out-loud" (2026-07-24, LA:2223). "the 'PureMail –
  Inbox' coming from the glitch is great but it should NOT come before the interaction with the new message from Caleb."
  (2026-08-21, WT:109)
- **Earlier images:** [SEP22] `e2-23-look-mail.png`; `out/phase7/f-calebMail.png`; [S362] `2003/h27-puremail-envelope-open-ready.png`,
  `h27-puremail-envelope-line-open-held.png`; [SWEEP] `e2-puremail.canvas-os.png`.
- **Dropped:** none found.
- **Before/after pair:** Period: Outlook Express, https://web.archive.org/web/20020124023954/http://www.microsoft.com:80/windows/oe/ · Piece:
  [S362] `h27-puremail-envelope-open-ready.png`.

#### 03-13 · Restorify — Service Transition (the u3 notice)
- **First seen:** Session 17 (7 Jul, `7dd5b128`), `updates.json` u3, "Restorify — Service Transition", with Restorify's terms of
  continued care. June ancestor: `s2.json` `collapse.close`, "Restorify is gone… The machine restarts… YOUR UPDATE HAS FAILED.", and
  XP-style errors ("RESTORIFY.EXE has stopped responding", "watcher.dll failed to load"; not checked whether they survive).
- **Its reference then:** the update ritual (SU4); the documented collapse of the ex-gay umbrella (SU7 §9).
- **How it changed:** Session 33 (12 Jul): "Lamby never leaves; u3 uninstall report". S157 (20 Sep, R3-62): the 2003 → 2016 notice
  and its terms arrive on 2016's glass. S164 / S165 (21 Sep): the notice rises out of Caleb's residue; the monitor stays black after.
  S339 (9 Nov): Daniel's line to Caleb arms u3 in about a second; Remind me later returns to Caleb's one reply.
- **His words:** "Really like the restorify terms of continued care!! The new update sequence." (2026-07-07, LA:1429).
  "'Restorify – Service Transition' needs to come earlier, or 'It was never me' can't be like that, because it's not clear if it's a
  glitch or not." (2026-08-21, WT:112)
- **Earlier images:** [SEP22] `e2-29-e2-update-notice.png`, `e2-30-e2-eula.png`, `e2-31-e2-eula-read.png`, `e2-32-e2-install.png`,
  `e2-33-e2-leaving.png`; [OCT31] `11_2003-to-2016-update-screen_233029.jpg`; [VC03] `update-notice-canvas.png`, `reminded-canvas.png`;
  [SWEEP] `e2-update-notice.canvas-os.png`, `e2-update-dispersal.canvas-os.png`.
- **Dropped:** none confirmed.
- **Before/after pair:** Period: Windows Update, https://web.archive.org/web/20030405181231/http://v4.windowsupdate.microsoft.com:80/ · Piece:
  [SWEEP] `e2-update-notice.canvas-os.png`.

#### 03-14 · The 2003 era website (`public/sites/2003/`)
- **First seen:** S283 (1 Nov, `fd38bcc7`): "a portal with tabs and a left nav" (navy banner, rounded tabs, "Around the four years",
  "tip of the day", "This year at a glance").
- **Its reference then:** an early-2000s web portal (`ERA_SITES_2026-11-01.md`).
- **How it changed:** S291 (2 Nov): the site viewer. S316 (7 Nov): his archive finds on the 2003 site (Bridges Across, the workbook
  software). S371 (12 Nov): every sound and film playable. S400 (17 Nov): the games.
- **His words:** "make them into webpages of the time" (2026-11-01, `DESIGN_S280_…` L31–33). "Oh you mean the website with the
  content for each era? yes add the AI chatbots and so yes." (2026-11-14, LC:1896)
- **Earlier images:** `research/article-images-2026-11-12/job17-partA-S371/after/pages/page-2003-media.png`;
  `~/Documents/YUHF-research-archive/worktrees-2026-11-20/agent-a1158173003320940/out/sites-shots/2003-d-*.png`, `2003-m-*.png`.
- **Dropped:** the in-piece "About this" window (S283).
- **Before/after pair:** Period: Yahoo, https://web.archive.org/web/20030127104212/http://www.yahoo.com:80/ · Piece: `…/sites-shots/2003-d-story.png`.

### 6.4 The era rooms

#### Daniel's 1997 room
- **First seen:** 12 Jun (`6d0fd336`, BL L95–113): `data/room/era1.json`, "70+ props, 5 lights", flat-shaded boxes; "witness side =
  oversized sharp repository wall … in the dark back-of-house". M1 (12 Jun): "a teenage bedroom at dusk"; the lamp and the CRT's
  teal the only strong lights; hero = desk, CRT, the kit's floppy. 13 Jun (Round 9): the room enlarged to about 4.3 × 4.4 m.
- **Its reference then:** M1's links: the VOGONS forum thread "What did your home PC space/room look like in the mid 90s?"
  (https://www.vogons.org/viewtopic.php?t=101256), A Short Hike, isometric low-poly rooms.
- **How it changed:**
  - Session 7 (4 Jul): the style pass, "system (tower/keyboard/mouse/modem) color-true; personal (bed/posters/tape deck/books/rug/
    curtains) muted". Session 15 (6 Jul): three intimate rooms that age, Kenney CC0 models. Session 24 (10 Jul): Room 1 fully modelled.
  - S89–S91 (15–17 Aug): the duck, the teddy, the racket and the monkey placed so they read from the seat.
  - S177 (26 Sep): pixel-art calendar pages (July 1997, "camp" in his mother's pen). S180 (27 Sep): "every era a different hour of the
    same private evening"; the walls' prints "in the SOGICE culture of each time" (`printArt.ts`).
  - S183 (27 Sep): the institution's corner. S187–S188 (28 Sep): the Game Boy-like handheld on the bed.
  - S203b (30 Sep): the racket on the wall by the bed, his ruling, with the Release Work sheet.
  - S343 (9 Nov): the red box (soda can) off the desk. S377 (12 Nov): the room redrawn. S398 (16 Nov): the story posters placed.
  - S401 (17 Nov): the back wall and the institution's corner retired.
- **His words:** "I want the posters to reflect the culture of SOGICE (Like movie posters for SOGICE movies, religous elements,
  secular marches, etc stuff that helps set the tone of the time)" (2026-09-27, LB:1537). "I would put it on the wall side to the bed,
  that way it is visible" (the racket; 2026-09-30, LB:1741)
- **Earlier images:** `docs/MOODBOARD_ERA1_ROOM.png` (12 Jun; also [EARLY] `2026-06-12_moodboard-era1-room.png`); [JUNJUL] the 13 Jun
  first-build screenshot (the room around the CRT) and the 5–7 Jul screenshots of the low-poly bedroom (see that folder's README);
  [SEP22] `e1-01-room.png`, `e1-27-seat-desk.png`; [P7] `bed1997.png`; [OCT31] `04_1997-room-bed-and-racket_230439.jpg`; [STILLS]
  `e1-01-room-1997.png`; [VC97] `desk-seat.png`, `desk-above.png`; [SWEEP] `e1-room-front.png`, `-back`, `-left`, `-right`.
- **Dropped:** the June witness side (dark back-of-house, filing furniture; then the back wall; gone 17 Nov); the **poster
  conversion** (E1L §6.5, 13 Jun: the queer pop poster swapped for religious imagery mid-era) — canon, never built; the June
  colour-block posters (pink, mint), replaced by period prints (S180); the soda can (S343).
- **Before/after pair:** Period: the VOGONS thread (people's own mid-90s PC corners; link only, never a person's photo) · Piece:
  [JUNJUL] 13 Jun → [SEP22] `e1-01-room.png` → [SWEEP] `e1-room-front.png`: one room, three states.

#### The 2003 room
- **First seen:** 13 Jun, M2: an adult man's room, tidier, "a little airless", daylight not dusk, magnolia "accountability beige"
  walls, a silver/beige PC with XP-blue accents, an accountability calendar instead of posters. The June morph swapped posters →
  a wall cross, boombox / mixtape / CDs → worship CDs, homework → a binder, soda → a mug, and added a red-ribbon Bible. BL-main
  Round 34 (20 Jun): a clip-on webcam with an LED, a flip phone, a framed family photo, recovery paperbacks.
- **Its reference then:** M2's links: PetaPixel's early-2000s home computer photo; AOL's "17 Y2K desktop setups".
- **How it changed:**
  - Session 11 (5 Jul): the June morph ported. Session 34 (13 Jul): "2003 daylight", the strongest time cue.
  - S157 (20 Sep, R3-44): the 2003 dressing pass (navy posters, grey-blue curtains, a white lamp shade, a CD spindle, the flip phone).
  - S174 (22 Sep): the desks. S180 (27 Sep): 2003 at dusk, "never daylight". S187 (28 Sep): a DS-like handheld on the bed.
  - S221 (8 Oct): CLEAR on the flip phone. S229 (11 Oct): the calendar turns a page per year in the morph.
  - S274 (31 Oct): the pocket pet keychain. S301 (2 Nov): the modem dark charcoal. A suitcase and moving boxes (VCI).
- **His words:** "Era 2's bedroom doesn't change enough to be memorable; still errors" (2026-09-17, RR3:77). "that modem should be
  probably in a different color" (2026-11-02, headset, quoted in BL L2071)
- **Earlier images:** [SEP22] `e2-01-room.png`, `e2-28-seat-after.png`; [P7] `bed2003.png`; [STILLS] `e2-01-room-2003.png`; [FIG]
  `fig05_e2-00-entrance-2003.jpg`, `fig22_e2-mouse.jpg`, `fig23_e2-flipphone-shut.jpg`; [SWEEP] `e2-room-front.png` etc.
- **Dropped:** daylight (S180); June's clip-on webcam (no webcam among the reinterp's 2003 props in `reinterp_deltas.json`); the
  wall cross and the family photo (June; not traced further).
- **Before/after pair:** Period: AOL's Y2K desk set-ups (M2 L101) · Piece: [SEP22] `e2-01-room.png` beside [SWEEP] `e2-room-front.png`.

### 6.5 Lamby's 1997 and 2003 skins
- **The lineage.** 10 Jun, PS3 / CREATIVE_ANALYSIS §4: **Helpy.EXE**, an origami bird, "paperclip-adjacent" ("Hi! I'm Helpy! It
  looks like you're new here"), absent in stages 0–1, then Aski, Sol, Ami™; it drew on the ArenaAI trial's `clippy.js` (CA L47).
  13 Jun, M2: "a play on Clippy". 14 Jun, ERA2_LOGIC: **Lamby**, "lamb-of-God Clippy-clone". June build: a fluffy sheep with three
  moods, a baked sprite (Round 19), degendered (Round 26, 17 Jun). 3 Jul: the procedural rig (`?lambyrig=1`).
- **1997 skin.**
  - 10 Jul (R28-d, `15819ee8`): "no Lamby character in E1"; 1997 keeps the system's impersonal side-messages (his: "We dont have a
    "lamby" on era-1 we have the side messages of the system", 2026-07-10, LA:1662).
  - S55 (26 Jul): `lamby_rig.exe` on the 1997 disk, an easter egg (the rig lab "found before the puppet").
  - 29–30 Sep: he wavers ("a Clippy … here already to help", LB:1732; "Maybe it isnt needed", LB:1741).
  - 13 Oct: Lamblippy in the setup (97-01). 15 Oct (his G2 ruling, CLAUDE.md amendment 2): one guide with four era skins, from 1997.
    16 Oct (Codex G1–G4, `lambyGuideDraw.ts`): the 1997 balloon in tooltip yellow (`ERA1.tooltip`), 1 px border, a stepped tail
    ("extracted from Lamblippy's tooltip"); Yes/No, a pointer, "take me there".
  - S271 (31 Oct): the arm points the right way. 9 Nov: up to eight unsolicited balloons per era.
- **2003 skin.**
  - Session 34 (13 Jul): Lamby's debut in Restorify. S43 (24 Jul): the sad mood and the paper-clip motion vocabulary. S48 (25 Jul):
    "he reads as a sheep"; "The Clippy paperclip stays too: it is the lineage quotation" (`lambyChar.ts`).
  - S166 (21 Sep): the cartoon over the jingle. G2 (16 Oct): the 2003 balloon on paper ground (`ERA1.paper`).
  - S285 / S286 (1 Nov): taller eyes, catchlights (his "it looks just dead"). S376 (12 Nov): the cartoon redrawn. 12 Nov, his:
    "Lamby can be as loud visually as it can" (LC:1692).
- **His words:** "Lamby , here as Clippy is already installed and in its clippy version (it needs to be similar to the stylling, so
  image animations need to be done" (2026-07-03, LA:673). "I think we need to include Lamby right in 1997, and serve as Clippy that
  gives you notes on what to do, gives you hints if you dont moves" (2026-10-15, LB:2873)
- **Earlier images:** [EARLY] `2026-06-17_restorify-daily-realignment-concept.jpg` (the June sheep); [SEP22] `e1-26-helper-e1.png` (1997's
  impersonal side-message, before Lamby joined 1997), `e2-05-look-cartoon-asleep.png` … `e2-10-look-lamby-hello.png`; [FIG]
  `fig17_e1-lamby.jpg`, `fig18_e2-lamby.jpg`; `out/stills-lamby/`; `out/login2003/login_2003_song_open.png`;
  `job19-partB-S376/pairs/06-lamby-cartoon.canvas.browser.png`, `06-lamby-cartoon-late.canvas.browser.png`; [SWEEP] `e1-lamby-rig.canvas-os.png`.
- **Dropped:** Helpy, Aski and Sol (never built); the sheared Lamby, the 2ch ASCII-art lamb, Lamby's Ascent (June); ERA2_LOGIC's
  "cannot be fully dismissed" (the law says dismissal always works); the "no Lamby in 1997" law (reversed 15 Oct).
- **Before/after pair:** Period: Microsoft Agent, https://web.archive.org/web/20001205112800/http://www.microsoft.com:80/msagent · Piece:
  [FIG] `fig17_e1-lamby.jpg` beside `fig18_e2-lamby.jpg` (the two skins).

---

## 7. Found while tracing: things the piece could build

*Proposals only. Each one is his call; ethics and wording stay his. Invented marks only, era palettes only, no real logo or
person, no timers, no camera or file input, no beat that depends on a look. Already planned and not repeated here:
`UIB_JOB_44_2026-11-28.md` Part A (faces by surface; Seekr in Yahoo's 1997 grammar; mIRC's defaults; Harbor as IE6 + a
bulletin board; the messenger's window parts and no 2005 Nudge / Wink; the period rainbow bar on the pages whose models used
one).*

### 7.1 Things the piece once had or planned, and lost

1. **97-02 · A period start-up screen before "LambyOS — starting up".** The June BIOS text still sits unused in
   `data/strings/slice.json` (`boot.lines`): "640K BASE MEMORY … OK / MODEM … DETECTED / PROFILE SERVICES … STANDBY /
   CLASSIFICATION … STANDBY". Rename PHASE/2 to the LambyOS maker, keep the two apparatus lines, show it for a few seconds before
   the splash. *Why:* a 1997 start was text → splash → log-on (§2 97-02), and he missed the start ("we only see the registry",
   20 Sep, LB:1259). The two lines say the machine is filing before anyone types, in its own dry voice. *Source:* `e4fac5e0`
   (12 Jun); BL L93.
2. **03-01 · The XP-style Welcome screen.** June had a log-on, "To begin, click your name", with Daniel's tile and "· accountability
   on ·" under it (BL-main Round 15). Put it between the 2003 boot and Lamby's cartoon: one tile, one press. *Why:* it is the most
   recognisable screen of 2003, and the line under the name makes the surveillance part of the furniture before Restorify speaks.
   *Source:* BL-main Round 15 (15 Jun); Toasty Tech XP, http://toastytech.com/guis/wxp.html.
3. **2003 room / 03-11 · The clip-on webcam with an LED.** June's 2003 desk had one (BL-main Round 34, 20 Jun), and June's alert ended
   "● REC — the accountability panel saw all of it" (Round 27). The reinterp's 2003 props have no webcam. A prop only: its LED lights
   during the accountability alert and goes dark after. *Why:* the 2003 surveillance object people remember; it makes the alert
   physical in the room. *Ethics:* a drawn LED, never camera access (CLAUDE.md: never request permissions). *Source:* BL-main Rounds
   27 and 34; `data/room/reinterp_deltas.json` (no webcam).
4. **03-11 / 03-12 · The partner's weekly report, as an e-mail.** June's "PARTNER VIEW" dashboard (BL-main Round 17b) left with the
   back wall (S401, 17 Nov). The period form of the same thing is a report e-mailed to the accountability partner. Add one row to
   PureMail's list after the alert: "Weekly Accountability Report — Daniel" (to: the partner; cc: Daniel), unopened, bold. *Why:*
   it restores what the back wall said (someone else reads this) inside the 2003 screen, in a documented form. *Source:* BL-main
   Round 17b; the accountability product's own 2002 words, "partner, report" (§3 03-04 and 03-11, read).
5. **97-09 / 97-13 · Make the MIDI visible.** The June kit drew "♪ hymn.mid — now playing" (`ce7d227c`, 13 Jun); the portal got its
   sound on 9 Nov (S343) but no visible period object. Add the line "♫ now playing: walkingout.mid" and a tiny grey embedded-player
   bar (► ■) on the portal and the testimony page. *Why:* background MIDI with a player bar was the sound of a 1997 ministry page;
   his "we need some sort of MIDI song for the fellowship network" (8 Nov, LC:349). *Source:* `ce7d227c` `s1_kit.json`; §2 97-13
   point 3.
6. **1997 room · The poster conversion.** Planned 13 Jun (E1L §6.5): mid-era, a personal poster is replaced by a programme print.
   Canon, never built. Apply it while his back is turned, after the kit is used (the room changes in the story's order); seen or not,
   nothing waits on it. *Why:* the room itself converted, the 1997 twin of the 2003 morph's posters → cross. *Source:* E1L §6.5;
   `printArt.ts` already has the 1997 programme prints.
7. **03-05 · Harbor's registration "awaiting approval".** June planned a two-day approval wait (PS2 2.1, "two boots pass"); the
   documented 2003 forum said "a person will verify" (§3 03-05, read). After I Agree: "Your registration is awaiting approval by a
   moderator", then approval arrives with the next morning's check-in. No timer: the next press continues. *Why:* period forums were
   gated; the gate is the community's first act of control. *Source:* PS2 2.1 (10 Jun); Bridges Across 2003 capture.
8. **03-05 · "Print this page for your records."** June planned a printer that prints a boarding pass ("a quiet week away. Bring
   your passport.", PS2 2.3). In 2003 the Anchor Program application can end on a printable confirmation, the Print dialog, and a
   printer icon in the tray ("1 document pending"). *Why:* the placement becomes paper again, as in 1997. *Source:* PS2 2.3.
9. **97-18 · The parents' market.** Proposed 27 Sep, not built: a period tape-and-book set for parents (`SOURCES_1997_WEB` §4.4,
   a documented $99 CD set of 2000–04). One invented ad, "8 tapes + workbook for parents", in the Family Form's ad column or under
   A Letter to Parents. *Why:* the family as a market, the documented one. *Source:* `SOURCES_1997_WEB_2026-09-27.md` §4.4.
10. **97-21 · Rob pastes the address.** Proposed 28 Sep (`SOURCES_1997_WEB` §4.2), not built: Rob pastes "our page" into the private
    message. Pasting a URL was ordinary IRC; it ties the chat back to the web the other way. Low priority.
11. **97-14 · The anonymous mailer as a filing.** Proposed 27 Sep (`SOURCES_1997_WEB` §3.3): "the first contact is the one where the
    person thinks they are not yet filed". The mailer is on the page (`s1_browser.json`); whether a press on it is filed was not
    checked. If it is not, file it ("anonymous enquiry — address kept"). *Source:* the documented faculty page's 1996 change log.

### 7.2 Good references not yet used

12. **97-09 · A commercial as a download.** OUTPOST Inc.'s site (January 1998) offered its "HOPE for CHANGE" TV commercial as a
    QuickTime file (`data/dossier/era_links.json`, his 7 Nov find, S316). On the portal: "Watch our TV commercial (QuickTime, 2.1 MB)"
    → a small player window that plays the 1997 radio spot's jingle or the opening film. *Why:* in 1997–98 video on the web was a
    named download with a size; it links 1997's radio spot to 2003's NetVision. *Source:*
    https://web.archive.org/web/19980111045714/http://outpost-inc.com/video/outpost.mov. Listed, not read.
13. **97-12 · A 1998 links page as a second model.** OUTPOST Inc.'s own links page (January 1998) is earlier than the 2001 GeoCities
    directory the page now follows. *Source:* https://web.archive.org/web/19980111045832/http://outpost-inc.com/links.html. Listed, not read.
14. **03-08 / 03-05 · The Flash intro.** The 2003 web's signature, absent from the piece: an animated title, "Loading… 42%", and a
    "Skip Intro" link that is always live. For Stories of Hope's front page. *Source:* the "Interview With Jesus" Flash movie site,
    June 2004 (`era_links.json`, 2003): https://web.archive.org/web/20040607072651/http://www.interviewwithgod.com/theoriginal.htm. Listed, not read.
15. **03-08 · Stories of Hope needs a song (his 10 Nov, LC:1110).** The period form: a song page with an embedded player and the lyrics
    beside it. *Source:* "A Father's Love", becomingreal.org, April 2004 (`era_links.json`):
    https://web.archive.org/web/20040413152750/http://becomingreal.org/jesus/fathers_love.htm. Listed, not read.
16. **03-04 · Workbook software and a CD curriculum as models for Restorify.** "Christians in Recovery" workbook software (2008 capture)
    and "The Map", a twenty-lesson change curriculum on CD (2007), both in `era_links.json` (S316). Later than 2003, so use for layout
    only: a "Lesson 7 of 20" strip under the streak. *Source:* https://web.archive.org/web/20080430202223/http://self-helpsoftware.com/Workbook ·
    https://web.archive.org/web/20070811234619/http://www.reachtruth.com/journey.html. Listed, not read.
17. **03-05 / 03-08 · A ministry front page he kept on 13 Jun.** [JUNJUL] `2026-06-13_Screenshot-2026-06-13-at-18.19.36.png`: a 2004
    ministry sub-site (a mosaic frame of tiles, "Start Here", audience links). Design only; it carries a real mark. A good model for
    Stories of Hope's front page, and an early sign that the period web was on his mind from the second day.
18. **03-05 · A page-view counter in 2002.** The International Healing Foundation's 2002 home page shows a page-view counter
    (`era_links.json`). Counters did not end in 1997; one on Harbor's front page keeps 2003 honest. *Source:*
    https://web.archive.org/web/20021012123343/http://www.gaytostraight.org/. Listed, not read.

### 7.3 For the before/after compositions themselves

19. **Rebuild lost "before" states from git.** Several early states have no picture: the June PHASE/2 boot and the FIRSTSTEP booklet
    (`main`, `ce7d227c` / `e66a219c`, 13 Jun), the first Seekr results page (`6f72a35c`, 28 Sep), the 468 × 60 FIT IN banner era (CX3b,
    24 Oct; one frame exists). Check each out in its own detached worktree on its own port and photograph it (the project's own
    method: "walk in its own worktree"; `tools/stills.mjs`). Nothing in the piece changes.
20. **Shoot the period halves now.** `output/reference-shots-2026-10-31/` already holds twelve ministry captures (NARTH 1997, Love in
    Action 1998, PFOX 1998, Exodus 1999 and 2003, Evergreen 2004…). Shoot the rest of §2–§3's links with `out/probes/refshots.mjs`
    into `output/moodboards/<year>/<id>/` (§0), then pair each with the [SWEEP] `*.canvas-os.png` of the same screen. His own
    references in `~/Pc_Simulation/References images/` (16 Sep) make three ready pairs: `to enter online.png` and `for IRC
    connection.png` with 97-07, `for the Era-1 programs.png` with 97-04.

### 7.4 For the record (not the piece)

21. **Back up the June build of 2003.** The original build's Rounds 12–56 (13 Jun–1 Jul) exist only as uncommitted or untracked
    files in `~/update-available`: `BUILD_LOG.md` (uncommitted changes), and untracked `docs/ERA2_*.md`, `ERA1_2_ADDITIONS_2026-06-30.md`,
    `THREE_ERA_ROADMAP_2026-06-21.md`, `data/dialog/s2.json`, `s2_media.json`, `src/desktop/apps/restorify.ts`, `reorientation.ts`,
    `commercial.ts`. They are the only record of how 2003
    began (XP, Restorify, Lamby, the MSN-style messenger, NetVision). Copy them into `~/Documents/YUHF-research-archive/` beside the
    13 June backup, as the 15 Nov archive did for the worktrees. Asking him first, as with any copy of his folders.

---

## 8. Corrections from the image capture (29 Nov)

All archived references in this file and its 2016/2026 twin were photographed on 28–29 Nov (252 of 259 pages; 678 period
images; `research/moodboards-2026-11-28/MANIFEST.md`, reference only, not for publication without a rights check). Comparing
each page's own title with the label given here found three addresses that served **another site** on that date. Do not use
them as references:
- **97-02 · `icq.com`, 8 Apr 1997** is "Instrumentation et Contrôle Québec", not ICQ (ICQ's own site was then elsewhere).
- **03-01 · `quickverse.com`, 24 Jan 2002** is "Parsons Church - Home", not the QuickVerse software.
- **03-12 · `outlookexpress.com`, 26 Mar 2002** is "BuyWebpages.com", not Outlook Express.

Also: 03-09's `tbn.org` (Jan 2003) is only a Flash-detect splash; 03-11's Windows Update (Apr 2003) is a near-empty page;
97-01's Microsoft Agent page was served from a 13 Apr 2001 capture. Many 1997–98 pages have empty picture frames because the
archive never kept their images. When a date was not captured, the archive served the nearest one: the manifest gives the
date actually served. Not captured: zonelabs.com 2003 (refused), a login wall (2001 webmail), and blank pages (listed in the
manifest).

---

## 9. His three ex-gay web rings (5 Dec)

His words of 5 Dec, relayed by the orchestrator: "I also want to include these links … As they are real Ex-gay webrings". The orchestrator opened all three in the Internet Archive on 5 Dec and found each is what he says (UIB_JOB_43 Part F4 4). Built in S457 on 1997's "Pages of the time" (data/dossier/era_links.json), each with "In the piece: the Walking-Out Ring". The captures are later than 1997, and their dates say so. Rules kept: no forum post quoted, no private owner named; described, not reproduced. Not reopened by the builder (its tools cannot reach web.archive.org).

- https://web.archive.org/web/20011223075810/http://pub44.bravenet.com/sitering/nav.php?usernum=3709574186&action=list&siteid=35581
  — "The GayChange SiteRing", its member list, 23 Dec 2001: a site ring on Bravenet's free service; ex-gay ministries (UK, Australia, Venezuela, US) and personal "change" stories, each with the visitors it sent and received.
- https://web.archive.org/web/20030228134348/http://freejesus.net/index.php?cat=4
  — "Ex-Gay Web-Rings", a category of a Christian link directory, 28 Feb 2003: three ex-gay rings, with a public forum and anti-gay news headlines beside it.
- https://web.archive.org/web/20060209192557/http://geocities.com/exgaylinks/
  — "WWW Ex-Gay Links", 9 Feb 2006 (page dated Aug 2005): a GeoCities page in the "Zero Defects! Ex-gay Webring", run by an ex-gay internet ministry and hosted by WebRing (its bar: Join, Hub, Random, Prev, Next), with a visitor counter "since June 1999". 2003's list already has this site's links page (captured 2008); this is its front page.

## 10. yes.gif's original (7 Dec)

His words of 7 Dec, relayed by the orchestrator: "https://web.archive.org/web/20010205053900/http://outpost-inc.com/links.html
also add this link to the MentorRob image and add rhe original btw." The orchestrator opened the page in the Internet Archive on
7 Dec and found that its only picture is exod.gif (376 × 670, alt "Exodus International"), pixel-identical to the Exodus poster
"Can homosexuals change? YES!" (© 1996) that he sent, the model for yes.gif (S186; 97-13 and 97-21 above). It shows real people,
so the 1997 era site links to it and never shows it. A private copy is kept in the reinterp folder's
research/moodboards-2026-11-28/1997/ as reference only, never for the piece. On the 1997 era site's "What the screens were
modelled on" since S487 (job 44 Part F's carry):

- https://web.archive.org/web/20010205053900/http://outpost-inc.com/links.html
  — OUTPOST Inc., its links page, 5 Feb 2001: an Exodus branch in Minnesota lists its sister ministries under one picture, the
  poster (a crowd with raised arms before a waterfall).
- https://web.archive.org/web/20010205053900im_/http://outpost-inc.com/images/exod.gif
  — the poster itself, as that page's picture (376 × 670), the same capture.
