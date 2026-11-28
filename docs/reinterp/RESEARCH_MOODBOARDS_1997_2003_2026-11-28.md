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
