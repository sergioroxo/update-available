STATUS: live

# Research: showing the controllers in the headset (28 Nov 2026)

*A research note, not built. Written for his 28 Nov run (`HEADSET_RUN_2026-11-28.md` points 2, 3, 20 and 27). His words:
"a way of showcasing the controller so we can also pinpoint the buttons that may need interaction … show the controller and
the area of the trigger illuminated"; "add to the list of controls that you can scroll with the joystick and make sure that
all of the scrolling actions can be used [with] the joystick"; "some sort of [diagram] on the controllers so we can see where
the buttons are, maybe for people who are not aware how to manage headsets". He also learned during the run that
double-tapping the controllers switches the Quest to hand tracking (point 20). UIB_JOB_41 holds his controller idea back for
this research ("Not in this job: … his idea of showing a controller with the buttons lit (research first)"). Web claims carry
their URL in §1. Code claims come from reading the source on 28 Nov at c399e193. None of it was walked or tried in a headset.
Claude's words; his edit wins.*

---

## 0. What the piece does today (from the code and the run)

- **Input in the headset** (`src/frame/xrInput.ts`): you point and pull the trigger (the select fires on release, at the
  aim where the pull began, S345). You can also touch a surface with a fingertip, or pinch when no controller is held. The
  grip carries a handheld; away from a device it opens the menu. The left wrist carries a Menu tab. B/Y closes the website
  window (`app.ts` ~1568). A long press of the Meta button recentres, and that belongs to the headset, not to the page.
- **Where the thumbstick scrolls now** (`app.ts` ~1595 `onStick`), routed by era, not by where the ray points:
  the site window (when it is open) → 2026's browser (Kettle's thread, the mail's reading pane, L's chat during the acts) →
  2016's phone thread. Each one has its own dead zone and rate (table in §3.6).
- **The words** (`data/strings/gameMenu.json`): `xrHow` sits under the menu's rows and `controlsHeadsetLines` is the
  Controls view (8 lines). Neither mentions the thumbstick, B/Y or hand switching. The Controls view is a 1024 × 768 canvas
  on a plane 0.62 m away (`xrFrame.ts` `PLANE_DIST`).
- **There is already a precedent for a button picture**: the S359 grip icon (`xrFrame.ts` ~293). It is a 24-cell glyph of
  a hand closing on a handle, in the 1997 tooltip style (`ERA1.tooltip` with a black line). It is drawn once, takes one
  plane and one draw call, and shows only while the ray is on something that can be picked up. The controller picture in §3
  can reuse its grammar.
- **What the Quest Browser actually reports, measured on his Quest 3** (`out/trial-2026-11-28/pads-*.jsonl`, 777 reads per
  controller across the three files). The left controller exposes **13** gamepad buttons and the right **12**. The registry
  lists 8 and 7. Index 7 reads `touched` in every read on both controllers. On `pads-table.jsonl` (718 reads): left 8/9/10
  touched in 472/497/188 reads, right in 335/342/343; index 11 in about 1 %. Indices 0, 3, 4 and 6 read `touched` when a
  finger or thumb rests on them (0: 165/156; 3: 99 left; 4: 128/228; 6: 67 right). `pressed` appeared only on 0 (trigger)
  and once on 1 (grip).

## 1. Sources

| # | Source | URL | What it supports here |
|---|---|---|---|
| 1 | Meta, *Controllers* (design) | https://developers.meta.com/horizon/design/controllers/ | Default mappings: trigger = select/accept, grip = grab, thumbstick = menu navigation, locomotion and UI scrolling, X/A = accept, Y/B = back/cancel. The Meta button is OS-level. The menu (≡) button opens a pause menu. Keep mappings conventional. Mark which controller is which hand. Support either hand and one controller. Confirm actions with haptics |
| 2 | Meta, *Controllers best practices* | https://developers.meta.com/horizon/design/controllers-best-practices/ | Use ≡ for menus ("strongly recommended"). Controllers must be seen by the cameras. A lighting note at launch. "Should not be the only modality for interaction" |
| 3 | Meta, *Input mappings* | https://developers.meta.com/horizon/design/interactions-input-mappings/ | Scroll = "Thumbstick, or trigger grab and drag". Hands: swipe, or pinch and drag |
| 4 | Meta, *Hands UI best practices* | https://developers.meta.com/horizon/design/hands-ui-best-practices/ | No scroll bar that must be targeted. Scroll "while targeting anywhere on the panel". Content "visibly cut off" is the sign that something scrolls. Put touch UI at 42–46 cm and ray UI at 1 m or more |
| 5 | Meta, *Ray casting best practices* | https://developers.meta.com/horizon/design/raycasting_bp/ | Large, well-spaced targets. Confirm each state with visuals, sound and haptics |
| 6 | Meta, *Hands onboarding best practices* | https://developers.meta.com/horizon/design/hands-onboarding-best-practices/ | Teach one or two gestures at a time, in context. Show, don't tell. Keep a prompt until the action is done. Escalate help. Keep reference material in the game. Tell players to put the controllers away for hands |
| 7 | Meta blog, *Hands Onboarding 101* | https://developers.meta.com/vr/blog/hands-onboarding-101-how-to-teach-hand-interations/ | Instructions follow the input in use. Demonstrate beside the object. Keep critical prompts until they succeed (Vacation Simulator) |
| 8 | Meta blog, *Growth Insights: Building Competency in New User Onboarding* | https://developers.meta.com/horizon/blog/growth-insights-series-building-competency-new-user-onboarding/ | "Including controller diagrams alongside button prompts" (Resident Evil 4). Tutorials appear only when relevant. Lessons can be replayed from the menu. Steps can be skipped. Text goes in focus, never in the periphery |
| 9 | Meta blog, *Growth Insights: recall and progression* | https://developers.meta.com/horizon/blog/growth-insights-series-best-practices-user-onboarding-recall-progression/ | "Contextual hints that appear only after brief periods of inactivity at key interaction points". A codex or help menu to come back to. About three repetitions before an action sticks |
| 10 | Meta, *Seven design decisions* | https://developers.meta.com/horizon/resources/seven-design-decisions/ | "Help the player locate buttons on the controller": players "can't glance down at their controllers"; use "a virtual controller, a diagram showing the entire controller (not just the button), or enable passthrough" |
| 11 | Meta, *Horizon OS input* | https://developers.meta.com/vr/essentials/horizon-os-input/ | Support controllers and hands from the start. "Users switch between them freely". Keep the core interaction input-agnostic |
| 12 | Meta, *VRC.Quest.Input.7* | https://developers.meta.com/horizon/resources/vrc-quest-input-7/ | Apps "must properly respect when input is switched between controllers and hands". The test uses Settings > Device > "Auto Enable Hands or Controllers" |
| 13 | Meta, *Unity multimodal* | https://developers.meta.com/horizon/documentation/unity/unity-multimodal/ | The system's own switches exist: "auto transitions and double tap" |
| 14 | Android Central, 4 Mar 2026 | https://www.androidcentral.com/gaming/virtual-reality/give-your-meta-quest-a-hand-tracking-upgrade-with-this-hidden-setting | The setting "double tap controllers for hand tracking", under Settings > Movement Tracking |
| 15 | MIXED, 3 Apr 2023 | https://mixed-news.com/en/meta-quest-2-hand-tracking-shortcut/ | Tap the controllers "gently together" twice. Picking them up switches back |
| 16 | Meta, *WebXR hands* (Quest Browser) | https://developers.meta.com/horizon/documentation/web/webxr-hands/ | The palm pinch on both hands is reserved for the system. A left palm pinch "is equivalent to pressing the menu button on your left controllers". Hands appear as input sources alongside controllers. A pinch is a gamepad button press |
| 17 | Meta, *WebXR Touch Pro controller* | https://developers.meta.com/horizon/documentation/web/webxr-pro-controller/ | The Quest Browser exposes 12 buttons on Touch Pro: 6 thumbrest, 7 stylus pressure, 8 trigger finger curl, 9 trigger finger slide, 10 trigger finger proximity (0 = close, 1 = far), 11 thumb proximity (0 = close, 1 = far) |
| 18 | W3C, *WebXR Gamepads Module* | https://www.w3.org/TR/webxr-gamepads-module-1/ | `xr-standard`: buttons 0 trigger, 1 squeeze, 2 touchpad, 3 thumbstick; axes 2/3 the thumbstick. Extra inputs go after these, in decreasing importance. The UA should reserve a button such as "menu" for trusted UI, and reserved buttons never appear on the Gamepad. `gamepad.id` is empty |
| 19 | MDN, *Inputs and input sources* | https://developer.mozilla.org/en-US/docs/Web/API/WebXR_Device_API/Inputs | `profiles` runs from most to least specific and is used to choose a model and layout. `handedness`. `inputsourceschange` when sources come and go |
| 20 | WebXR Input Profiles (repo) | https://github.com/immersive-web/webxr-input-profiles | Four packages: registry (button layouts), assets (models), motion-controllers (library), viewer |
| 21 | Registry: `meta-quest-touch-plus` | https://github.com/immersive-web/webxr-input-profiles/blob/main/packages/registry/profiles/meta/meta-quest-touch-plus.json | Left 0 trigger, 1 squeeze, 2 null, 3 thumbstick, 4 X, 5 Y, 6 thumbrest, 7 menu. Right the same without the menu (A/B). Falls back to `oculus-touch-v3`, `oculus-touch`, `generic-trigger-squeeze-thumbstick` |
| 22 | Assets README | https://github.com/immersive-web/webxr-input-profiles/blob/main/packages/assets/README.md | MIT, glTF/glb. "The license _does not_ grant permission to use these trademarks in derivative works". Layout `profiles/<id>/` with left/right glb. Visual-response node names |
| 23 | Assets LICENSE | https://github.com/immersive-web/webxr-input-profiles/blob/main/packages/assets/LICENSE.md | MIT License, "Copyright (c) 2019 Amazon". The notice must travel with copies |
| 24 | Assets 1.0.20 on jsDelivr and npm | https://cdn.jsdelivr.net/npm/@webxr-input-profiles/assets@1.0.20/dist/profiles/meta-quest-touch-plus/ · https://registry.npmjs.org/@webxr-input-profiles/assets/latest | Touch Plus: `left.glb` 212.88 KB, `right.glb` 208.86 KB, `profile.json` 11.16 KB. The list also has `meta-quest-touch-plus-v2` and `meta-quest-touch-pro`. The whole package is ~101.7 MB unpacked, so never ship all of it |
| 25 | motion-controllers README | https://github.com/immersive-web/webxr-input-profiles/blob/main/packages/motion-controllers/README.md | `fetchProfile(xrInputSource, basePath)` fetches `profilesList.json` and then the profile. That is a network call. `MotionController`, component states `default/touched/pressed`, `updateFromGamepad()` every frame, `visualResponses` |
| 26 | PlayCanvas `xr-controllers.mjs` (2.21.1) | https://app.unpkg.com/playcanvas@2.21.1/files/scripts/esm/xr/xr-controllers.mjs | The engine's own script loads models from the jsDelivr CDN by default (`basePath`) through `app.assets.loadFromUrl`. It does not animate buttons |
| 27 | Meta, *IWSDK input visuals* | https://developers.meta.com/horizon/documentation/web/iwsdk-concept-xr-input-visuals/ | Meta's own WebXR SDK takes GLBs from a CDN by default, but generates the profile JSON at build time "without network requests". A custom loader is allowed |
| 28 | three.js `XRControllerModelFactory` (search summary only) | https://threejs.org/docs/pages/XRControllerModelFactory.html | Also defaults to the CDN; `setPath` overrides it |
| 29 | Babylon.js forum, 26 Oct 2020 | https://forum.babylonjs.com/t/xr-controller-issue/15186 | "Menu buttons are not supported in WebXR and are not being triggered inside WebXR" (a framework maintainer's account, not a spec) |
| 30 | Meta, *Accessibility* (design) | https://developers.meta.com/horizon/design/accessibility/ | "Keep the controller scheme simple". "Reduce required button presses". No simultaneous presses. Remapping for either hand and one controller. Seated use. All UI reachable by controller navigation |
| 31 | W3C, *XR Accessibility User Requirements* | https://www.w3.org/TR/xaur/ | REQ 2a/2c device-independent actions and several inputs at once. REQ 1b remapping and sensitivity. REQ 4a no fine motor control needed. REQ 15c help for cognitive or learning disability |
| 32 | Game Accessibility Guidelines | https://gameaccessibilityguidelines.com/full-list/ | "Include interactive tutorials". "Indicate / allow reminder of controls during gameplay". "Allow all narrative and instructions to be replayed". "Include a means of practicing without failure". Digital alternatives to analogue input. Adjustable sensitivity |
| 33 | Game Developer, *Doing thumbstick dead zones right* | https://www.gamedeveloper.com/disciplines/doing-thumbstick-dead-zones-right | Axial vs radial vs scaled radial: scaled radial ramps smoothly from zero and has no jump at the edge |
| 34 | Equal Entry, 16 Feb 2023 | https://equalentry.com/virtual-reality-user-study-with-children-and-seniors/ | First-time users in a headset could not see the X/Y labels. The controller's shape confused older users. Explain the controllers at the start and let people skip it. One action button is easiest |

## 2. The conventions, in plain words

**What each button does.** In Quest apps the trigger presses, the grip grabs and the thumbstick scrolls or moves you
around (1, 3). A/X confirms and B/Y goes back (1). The Meta button belongs to the headset (1). The ≡ button is
"strongly recommended" for an app's own menu (2), but in the Quest Browser a WebXR page cannot use it. Meta says a left palm
pinch "is equivalent to pressing the menu button" and reserves it for the system (16). The spec tells browsers to reserve
such a button for trusted UI and to keep it off the Gamepad (18). A framework maintainer reports it never reaches the page
(29). **So the piece's grip-away-from-a-device for the menu is a workaround the platform forces, not a deviation to undo.**
The piece has no locomotion, so the thumbstick is free for scrolling and nothing competes with it.

**How people are taught.** In a headset you cannot look down at your hands, so the app has to help you find the button:
"a virtual controller, a diagram showing the entire controller (not just the button), or enable passthrough" (10). Show a
diagram next to the prompt (8). Teach one thing at a time and only when it is needed (6, 8). Give hints after a short
inactivity at the point where something must be pressed (9). Keep a prompt up until the action is done (6, 7). Let people
skip, and let them find it again in a menu (8, 9, 32). Confirm success, with a buzz where there is one (1, 5, 8). For
first-time and older users the advice is one button, explained at the start, skippable (34).

**Controllers and hands.** People switch freely and the app must follow (11, 12). The Quest switches by itself: put the
controllers down (with "Auto Enable Hands or Controllers" on) and the hands take over; pick one up and the controllers are
back (12, 15). With "double tap controllers for hand tracking" on (Settings > Movement Tracking), tapping the two
controllers together twice switches to hands (14, 15). Instructions should show the input in use: a controller picture
while controllers are held, a pinch while hands are (7).

**Scrolling.** The thumbstick scrolls, and so does dragging with the trigger held (3). You should be able to scroll while
pointing anywhere on the panel, without hitting a scroll bar. Content cut off at the edge is the sign that the panel
scrolls (4). Use a scaled radial dead zone: the stick does nothing near its centre, then the speed ramps smoothly from
zero (33). Keep a digital alternative (▲ ▼ presses) for people who cannot use an analogue stick (32).

**Accessibility.** Keep it simple, with few presses and never two at once. Work with either hand and with one controller.
Allow seated use (30, 31). Let people be reminded of the controls during play, and replay instructions (32). Practise
without failing (32).

**WebXR.** `XRInputSource.profiles` names the controller, most specific first (19). On a Quest 3 the registry's first
match is `meta-quest-touch-plus` (21). The `xr-standard` indices 0–3 are fixed by the spec and anything after them belongs
to the vendor (18). There is a free model set: MIT, Touch Plus left and right glb about 210 KB each, with node names for
each button (22–24). The ready-made loaders all reach for a CDN at runtime: PlayCanvas's own script (26), three.js (28)
and the motion-controllers library (25). Meta's own SDK shows the offline route, with the profile JSON generated at build
time (27).

## 3. Design brief for the piece

### 3.1 The picture

- **Drawn by the piece, not a downloaded model.** It is a flat diagram on a canvas in the frame's existing idiom: the
  S359 grip icon's 24-cell grammar and the menu's Win95 palette (`DIALOG` in `src/desktop/theme/chrome.ts`). No new
  colours. It shows the whole controller (source 10), as two ringless silhouettes, left and right, seen from the side the
  thumb sees, with the trigger drawn where the index finger lies. One silhouette serves Quest 2, 3, 3S and Pro.
- **The button to press is lit.** Lit = filled with `DIALOG.titleBar` (the Win95 selection navy) with `DIALOG.titleInk`
  type. A finger resting on it (`touched`, read only for indices 0–6) = navy outline. Pressed = filled for the moment of the
  press. That answers his "the area of the trigger illuminated" literally, and the picture answers the visitor's own hand.
- **What it labels.** Only what the piece uses. The trigger presses. The grip carries, and away from a device opens the
  menu. The thumbstick scrolls. B / Y closes a website. The Meta button, held, recentres (marked as the headset's own). The
  ≡ button is marked as the headset's own. The Meta button is drawn as a plain dot, never a logo (the no-logos law).
- **Drawn once, uploaded only when a state changes**, never every frame (the Quest budget's "uploads on dirty only").
  Inside the menu it costs no draw call, because it is drawn on the plane that is already there. Elsewhere it costs one
  plane, shown only while it is needed.

### 3.2 Where it appears, when, and how it leaves

| When | Where | What lights | How it leaves |
|---|---|---|---|
| **On demand, always** | The menu's Controls view: it opens on the picture, and the text list follows below or on a second page (the 1024 × 768 canvas cannot hold the picture and all 8 lines, so check for overflow and windows over windows) | Whatever the visitor presses, live, so they can find each button by trying it | Back (as now) |
| **First time in the headset, before the story** | The setup's How to look window in the stars (headset captions only), beside "In a headset, turn your head." | The trigger | Pulling the trigger to press the window's own button. Practising is the dismissal, as with S432's hands line: "I pressed it and it got away" (run 20) |
| **First need for each control** | Beside the target, in the tooltip style, as the grip icon is now (it is shown while the controller's ray rests on the target, never on a look) | Trigger: the first pressable thing the ray rests on before any press in VR. Grip: the S359 icon gets the lit grip. Thumbstick: the first scrollable surface with more to read | Using that control once. It is never shown unasked again |
| **When the visitor stalls** | Through Lamby (amendment 2): the existing stall balloon adds a choice to show the button, and the picture appears with Lamby's pointer on the target | The control the stalled step needs | Doing it, No, or B/Y. Counts toward the ≤8 unsolicited balloons per era. Never during `felt`/`respite`. One voice at a time. Lamby's dismissal is logged to the ledger, in memory only |
| **Hands instead of controllers** | The same places | A pinch picture (thumb and index lit) in place of the controller, whenever no controller is held (`controllerIn()` false) | The same rules |

The headset rules hold throughout. Nothing depends on looking: each picture is hung in view (`hang()`) or beside where the
ray already is. Nothing fades. Plain type, sized for the headset (run P13: text there is already "serrated").

### 3.3 Frame voice (drafts; Claude's words, his edit wins)

The words are functional and undecorated: no praise, no ticks, no "well done", no score, and no sound (Lamby's rule, and the
frame never plays). An optional single short haptic pulse when the lit button is pressed follows Meta's advice (1, 5). That
is his call, because nothing in the laws covers haptics.

- Controls view title over the picture: "Your controllers"
- Labels: "Trigger: press" · "Grip: carry; away from a device, this menu" · "Thumbstick: scroll" · "B or Y: close a
  website" · "Meta button, held: recentre (the headset's)" · "≡: the headset's"
- Setup caption (headset): "Point, and pull the trigger under your index finger to press."
- New `controlsHeadsetLines`: "Push a thumbstick up or down to scroll what is open in front of you." and "Hands showing
  instead of controllers? Pick a controller up. Tapping the two together twice switches to hands."

### 3.4 Without the network

- **Ship nothing from the CDN, and never use `fetchProfile`, PlayCanvas's `xr-controllers.mjs` or a `basePath`** (25,
  26). They fetch at runtime and break the first hard invariant. `tools/check-invariants.mjs` looks for `fetch(` and
  `XMLHttpRequest`.
- The picture in §3.1 needs no file at all. The indices come from the spec (18) and `handedness` (19). `profiles[0]` only
  chooses the labels (A/B against X/Y), with the generic picture as fallback.
- **If a 3D model is ever wanted**, the Touch Plus `left.glb`/`right.glb` (MIT, ~210 KB each, source 24) can be copied
  into `assets/`, loaded with the other assets, and given a row in `docs/reinterp/ATTRIBUTIONS.md`. `npm test`'s
  `check-licences.mjs` fails an unclaimed file. The profile JSON would be imported at build time, as IWSDK does (27). First
  measure the mesh: check the GLB for a modelled Meta logo and for its node positions. The realistic look also argues
  against it (§4).
- **A middle path costs no draw call:** a small lit block at the trigger's place, added to the wand mesh `xrInput.ts`
  already draws for each source (one mesh with vertex colours, S422). It shows only while a press is awaited and the
  visitor stalls. That puts "the trigger illuminated" on the visitor's own hand. The trigger's offset from the grip can be
  read once, at design time, from the Touch Plus profile's node positions.

### 3.5 One line about hand tracking

In the Controls list (draft in §3.3). His ruling of 26 Nov stands: controllers are the way to play and hands are the
backup. The line therefore tells people how to get back to the controllers first, and names the double tap only as what
switches to hands.

### 3.6 The thumbstick scrolls everything that scrolls (run 27; UIB_JOB_41 item 18)

What scrolls today and what the stick does there (from reading, not walked):

| Surface | Era | Wheel / drag | Stick now | Dead zone · rate |
|---|---|---|---|---|
| Site window: Close panels' sites, Lexicon, Sources hub (`siteViewer/xrMount.ts`) | all, Close | yes; thumb drag S383 | yes | 0.18 · 900 px/s, time-based |
| Kettle's threads, mail reading pane, L's chat in the acts (`browser.ts scrollAt`) | 2026 | yes | yes (`app.ts` ~1595) | 0.2 · `y*4` px **per frame** (speed changes with fps), no ramp |
| Her phone thread (`phoneE3.ts`) | 2016 | yes (S429) | yes | 0.35 · 3–7 lines/s, scaled |
| Caleb's MSN transcript (`caleb.ts`) | 2003 | ▲ ▼ presses only | **no** | none |
| The EULA (`update.ts`) | transitions | pages by Read (by design) | no | his call: one page per push? |
| Anything else that clips text | check | check | check | a walker census should list them |

The rules for the build:
1. **One law for every surface.** A scaled radial dead zone of about 0.2 (33), time-based speed in proportion to the
   deflection beyond it, either controller's stick, and push up = earlier, as the wheel does. Check that the sign is the
   same on every surface.
2. **Which surface** is the one under the ray (source 4: scroll from anywhere on the panel). If the ray is on nothing
   scrollable, it falls back to the one open in front, as today.
3. **▲ ▼ stay** as the digital alternative (32), and a pinch-drag where it exists (3).
4. **A stick that is scrolling is not also a d-pad:** see the bug in §4.
5. The menu never scrolls (it has nothing to scroll), and the stick's x never turns the view (the turn is the body's).
6. **Prove it** by walking each surface in the emulated session with an axis held, and in the headset with his stick.

## 4. Risks

- **Permissions: none needed.** Gamepad state, `profiles` and haptics come with the session, without a prompt. PlayCanvas
  already adds `hand-tracking` to the optional features (`node_modules/playcanvas/…/xr-manager.js` ~157), so the picture
  asks for nothing new. Never add camera or passthrough to "show the real controller", even though source 10 offers it.
- **Licences and trademarks.** The assets are MIT, "Copyright (c) 2019 Amazon" (23), but the README says the licence "does
  _not_ grant permission to use these trademarks" (22). Together with the no-logos law, that favours the piece's own
  drawing. The motion-controllers library has its own LICENSE.md, which was not read, so it is not recommended anyway.
- **Quest Browser quirks.**
  - It exposes more buttons than the registry: 13 left and 12 right against 8 and 7. Index 7 is always `touched` on both,
    and 8–10 often are. The closest published map is Touch Pro's (17), where 10–11 are proximities with 1 = **far**. If
    the Quest Browser reuses that layout for Touch Plus, "touched" there may mean "away". That is a hypothesis and
    undocumented for Touch Plus. **Read `touched` and `pressed` only on indices 0–6.**
  - ≡ never reaches the page, and the palm pinch is the system's (16, 29).
  - The system switches to hands when a controller is put down (run Q3) or on a double tap. The picture must follow
    `inputsourceschange` (12, 19).
  - His Quest's hand-tracking switch was changed for the test (run Q3). Turn it back on before the next run. The piece
    must work with the setting either way.
- **A bug seen while reading (not tested).** `xrInput.ts` 515/522–523: the stick's direction edges are kept in
  `state.buttons[8..11]`. Line 515 overwrites those same slots every frame with the real buttons 8–11, which the Quest now
  exposes. The edge resets each frame, so **a held stick direction fires `onKey` every frame** (72–90 a second) instead of
  once, into `devices.key` (the handheld games). Also, any pressed index ≥ 5 is sent as `'b'`, which is back. Keep the
  direction state in its own array and map keys by component, not `i >= 4`. Check this before any new stick work.
- **Budget.** Peak 76 draws against 75 (run, part 1). The picture inside the menu is free, a tooltip plate is +1 only
  while shown, and a 3D model at each grip would be +2 or more all the time, so don't make it permanent. Draw once and
  upload on change.
- **Laws.** The frame never plays: no quest-style popups in the piece's own voice. The just-in-time picture is a tooltip
  tied to the pointer, and the stall offer goes through Lamby with its caps. Never during `felt`/`respite`. No beat depends
  on a look.
- **Distance.** The menu plane at 0.62 m sits in Meta's 0.5–0.8 m zone, where people reach out and miss (4). The picture
  there should never invite a touch it cannot take: the fingertip already presses the menu (S270f), so keep it so.
- **Text in the headset** is already blurry (run P13). Few words, large type, and the picture should carry the meaning.

## Summary

1. Meta's own guidance is explicit: people in a headset cannot see their controllers, so show "a diagram showing the entire controller (not just the button)" beside the prompt, only when needed, until done, and replayable from a menu.
2. For the piece: its own flat controller picture in the frame's Win95/tooltip idiom (no logo, no new colours), with the button to press lit and touched/pressed shown live. It lives in the Controls view, on the setup's first headset caption, beside the first use of trigger, grip and stick, and in Lamby's stall offer (within the caps).
3. No network and no new licence are needed. If a model is ever wanted, the MIT Touch Plus GLBs (~210 KB each) are bundled and credited, never fetched, and checked for a logo first. The CDN loaders in PlayCanvas, three.js and motion-controllers are out.
4. The thumbstick should scroll every surface under the ray with one dead-zone law. Caleb's 2003 transcript has no stick today, and 2026's stick speed depends on the frame rate. Add a Controls line, plus one line on getting back from hands (and the double tap).
5. Quest Browser quirks to respect: ≡ and the palm pinch are the system's, 12–13 buttons are exposed with index 7 always "touched" (read only 0–6), and a stick-direction bug fires the d-pad every frame while held.
