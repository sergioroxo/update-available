# Asset licenses

Every 3D model / asset shipped in `assets/` is listed here with its source and
license. **CC0** needs no attribution; **CC-BY** (and anything with an
attribution clause) MUST be credited in the in-piece colophon. No asset lands in
the build without a row here (see `docs/ASSET_PIPELINE.md`).

Aesthetic law still binds imported models: **no textures** — models are recolored
flat to the era palette in code. Pick ONE low-poly family and stick to it (don't
mix art styles between rooms).

| Model key | File | Source | License | Attribution needed | Notes |
|---|---|---|---|---|---|
| monitor | monitorFlat.glb | Poly Pizza — "Monitor" by Zsky (https://poly.pizza/m/Qyw8JFtZF0) | CC-BY 3.0 | **YES** | Era 4's docked monitor. ⚑ FIRST CC-BY MODEL in the build — credited in docs/reinterp/ATTRIBUTIONS.md and owed a place on the credits surface. Geometry only; recolored flat in code per the no-textures law. |
| bed | bedSingle.glb | Kenney Furniture Kit | CC0 | no | recolored flat per room |
| desk | desk.glb | Kenney Furniture Kit | CC0 | no | |
| chair | chairDesk.glb | Kenney Furniture Kit | CC0 | no | |
| bookcase | bookcaseOpen.glb | Kenney Furniture Kit | CC0 | no | |
| rug | rugRectangle.glb | Kenney Furniture Kit | CC0 | no | |
| nightstand | sideTable.glb | Kenney Furniture Kit | CC0 | no | |
| opening_corkboard | wallCorkboardCreativeTrio.glb | Poly Pizza — "Wall Corkboard" by CreativeTrio | CC0 1.0 | no | geometry only; material overridden flat in code |
| mouse | mouse.glb | Poly Pizza — "Mouse" by CreativeTrio (Household Props 001) | CC0 1.0 | no | S174: Sérgio's own copy (`Pc_Simulation/Assests/Household Props 001-glb/Mouse.glb`), re-exported geometry-only (its one embedded texture stripped — the no-textures law is about what ships). 1997/2003's mouse (era1.json) and Vera's (r3). |
| cupOfTea | cupOfTea.glb | Poly Pizza — "Cup Of Tea" by CreativeTrio (Household Props 001) | CC0 1.0 | no | S174: 2003's cup (`mug2003`), geometry only. |
| mugPens | mugPens.glb | Poly Pizza — "Mug With Office Tool" by CreativeTrio (Household Props 001) | CC0 1.0 | no | S174: Vera's pen mug (`w_mug`), geometry only. |
| pcTower | pcTower.glb | Poly Pizza — "Computer" by CreativeTrio (Household Props 001) | CC0 1.0 | no | S174: Vera's PC tower (`w_tower`) — it was the pale box he circled as a 'magical shiny box'. Geometry only. |
| systemUnit | systemUnit.glb | Poly Pizza — "System unit" by Poly by Google (https://poly.pizza/m/1rAUeGQ3J_y) | CC-BY 3.0 | **yes** — ATTRIBUTIONS.md | S175: 1997/2003 towers. Per-axis scale. |
| flipPhone | flipPhone.glb | Sketchfab — "Flip Phone" by Timmy Turner (https://skfb.ly/p96G9) | CC-BY 4.0 | **yes** — ATTRIBUTIONS.md | S175: 2003, open on the desk (tilt −90). |
| phoneStand | phoneStand.glb | Sketchfab — "Phone Stand" by zhekamen188 (https://skfb.ly/6wuCz) | CC-BY 4.0 | **yes** — ATTRIBUTIONS.md | S175: Vera's stand. The export lies on its side (root matrix) — tilt +90. S177: its URL, from Sérgio (2026-09-24). |
| notebook | notebook.glb | Poly Pizza — "Notebook" by jeremy (https://poly.pizza/m/9Ptsg_xZt6B) | CC-BY 3.0 | **yes** — ATTRIBUTIONS.md | S175: Vera's notebook. |
| pen | pen.glb | Poly Pizza — "Pen" by jeremy (https://poly.pizza/m/7SIpgx0rEIv) | CC-BY 3.0 | **yes** — ATTRIBUTIONS.md | S177: on Vera's notebook. Textures stripped. |
| calendar | calendar.glb | Poly Pizza — "Calendar" by jeremy (https://poly.pizza/m/2yHE0n1ahjp) | CC-BY 3.0 | **yes** — ATTRIBUTIONS.md | S177: the wall calendars; textures stripped — the pages are the project's own pixel art (src/room/calendarArt.ts). |
| handheld1997 | handheld1997.glb | Poly Pizza — "Videogame" by Poly by Google (https://poly.pizza/m/7jHiQIMZkRs) | CC-BY 3.0 | **yes** — ATTRIBUTIONS.md | S187: Daniel's handheld, 1997 (FIT IN's device). Texture stripped. |
| handheld2016 | handheld2016.glb | Poly Pizza — "Handheld game console" by Poly by Google (https://poly.pizza/m/fw194G1mJA9) | CC-BY 3.0 | **yes** — ATTRIBUTIONS.md | S187: on Vera's bed, 2016. |
| console2026 | console2026.glb | Poly Pizza — "Nintendo Switch" by Jasmine Roberts (https://poly.pizza/m/600PeFCBopv) | CC-BY 3.0 | **yes** — ATTRIBUTIONS.md | S187: on Maya's bed, 2026 (TIDY's device). No marks drawn. |
| deskLamp | deskLamp.glb | Poly Pizza — "Light Desk" by Quaternius (https://poly.pizza/m/uJDWrSJGVH) | CC0 1.0 | credited by choice | S175: Vera's lamp. |
| books | books.glb | Poly Pizza — "Books" by CreativeTrio (Household Props 001) | CC0 1.0 | credited by choice | S175: the riser under Vera's phone stand. Geometry only. |
| redMug | redMug.glb | Poly Pizza — "Red Mug" by Isa Lousberg (https://poly.pizza/m/Su9VxfL5Yl) | CC0 (per Poly Pizza's credit line) | credited by choice | S175: 2003's mug, coloured by `bands`. Geometry only. |
| slippers | slippers.glb | Poly Pizza — "Slippers" by Isa Lousberg (https://poly.pizza/m/XV1WqNYen3) | CC0 (per Poly Pizza's credit line) | credited by choice | S175: Vera's slippers. Geometry only. |
| cdSpindle | cdSpindle.glb | made for this project — `tools/make_cd_spindle.py` | project-owned | no | S175: he could not find one; the only CD model found is CC BY-NC and was not used. |
| plant | pottedPlant.glb | Kenney Furniture Kit | CC0 | no | Room 1 (C1), new r1-only dressing (windowsill corner) |
| _(staged)_ | lampSquareTable.glb | Kenney Furniture Kit | CC0 | no | copied, not yet wired |
| logo | public/assets/logo/logo_480.webp (master: assets/logo/logo_480.png) | the project's own logo (Sérgio, 2026-09-21; original 1448×1086 at `Pc_Simulation/Logo/`) | project-owned | no | the front door's masthead (S167); scaled to 480 px |
| cassettePlayer | cassettePlayer.glb | "Casette Player" by Jason Toff, via Poly Pizza (https://poly.pizza/m/8Yu2_1Hfq4z) | CC-BY 3.0 | **yes** — see `docs/reinterp/ATTRIBUTIONS.md` | Session 32 (R28-2b-ii): Sérgio's live-playtest fix for the box-built `boombox` prop reading misaligned/clipping the Room 1 shelf's front-left support. Replaces ONLY the `boombox` prop's fallback box in reinterp (`data/room/reinterp_deltas.json` r1 — the `boomboxSpeakerL/R`/`boomboxDeck` sub-boxes are zeroed-out alongside it, since the single-mesh model already reads as one complete object); non-reinterp/baseline untouched. Native GLB bbox measured directly (no 3D viewer available) and used to compute `cx`/`cz`/`baseY` in `data/room/models.json` (scale non-uniform: `[0.55, 0.72, 0.37]`) — verified in-browser (oblique screenshot, no clipping, sits flush and centered) but not yet foreground-reviewed by Sérgio; treat the exact yaw/scale as a first pass, not final. `assets/Assests/"Boom box.glb"` (also CC-BY, Poly by Google) was evaluated first and declined: it unpacks as a 147-mesh, huge-coordinate-range file (looks like an unrelated bulk/scene export, not a single clean boombox prop) — flagged in case a cleaner single-object export turns up later. Session 54: rotated 90° (`models.json`'s `tilt`) — the native mesh reads as a handheld deck authored to lie flat with its controls facing up, so no `yaw` (Y-axis only) could ever turn its face toward the Room-1 seat; scale.x cut 0.55→0.40 afterward so the now-upright unit clears the real shelf board above it. |
| cassetteTape | cassetteTape.glb | "Cassette tape" by Poly by Google, via Poly Pizza (https://poly.pizza/m/aR5ot8Z7_-v) | CC-BY 3.0 | **yes** — see `docs/reinterp/ATTRIBUTIONS.md` | Session 54: revisits Session 24's C1 furnishing-pass decline below ("Cassette tape variants — both local copies are CC-BY; declined, mixtape stays a raw box") on Sérgio's direct instruction this session, now that the cassettePlayer precedent already established CC-BY-with-attribution as usable per D6 and the three tapes genuinely needed a body. Of the two local copies, `Pc_Simulation/Assests/"Cassette tape.glb"` (14 meshes, huge unrelated coordinate range) was declined again for the same reason Session 32 declined "Boom box.glb" — a bulk/scene export, not a clean single prop; `"Cassete Tape.glb"` (ONE mesh, 908 verts) was used instead. Its native GLB carried an embedded 2048×2048 baseColorTexture (obj2gltf output) that the no-textures law forbids shipping — stripped at import time with `@gltf-transform`'s Node API (geometry + a flat placeholder base color only; the real per-prop tint comes from `tintModel` same as every other model), which also cut the shipped file 1.47MB → 25.7KB. Authored standing on end (native bbox min[-4.337,0.134,-0.480] max[4.486,5.549,0.470]: length already horizontal, but width stands vertical where thickness should be) — `tilt` [90 pitch, 0] in `models.json` lays it flat, matching how tapeA/tapeB/mixtape already rest on the shelf. Wired onto tapeA/tapeB/tapeAInSlot/tapeBInSlot/tapeCInSlot (all `add`-introduced, so `model` worked immediately) and mixtape (an era1.json BASELINE prop — see `clusterMorph.ts`'s new box→model upgrade path and `reinterp_deltas.json`'s mixtape `_doc` for why that one needed a runtime fix, not just a manifest entry). Also shown in the opening advert `lambyos_welcome_home.mp4` (S245, 2026-10-14): same credit. |

Kit: **Kenney Furniture Kit** (https://kenney.nl/assets/furniture-kit), CC0 — no
attribution required. Authored at ~half real-world scale (pipeline applies ×1.9);
models auto-center on their prop position. Used in the reinterp side rooms
(Room 2 & Room 3) and now Room 1 (C1: desk/chair/bed/bookcase/rug/plant, all
reinterp-only via r1 — era1.json itself stays byte-identical to the shipped
baseline; see `data/room/reinterp_deltas.json`'s r1 block and its C1 comment
in `tools/gen_rooms.mjs`).

## C1 asset-library review (2026-07-10, Sérgio's curated
`/Users/sergiogalvaoroxo/Pc_Simulation/Assests` folder, catalogued in
`docs/reinterp/ASSET_RESISTANCE_DASHBOARD_2026-07-09.md`)

Reviewed for Room 1 (Era 1) furnishing. Only the Kenney `plant` above was
brought in — everything else was declined this session, logged here per the
brief's "side-room consistency wins, log the conflict" instruction:

- **"Computer 90s" / Monitor** — declined twice over: (a) CC-BY (Charlie /
  TheFlyingPotato via Poly Pizza — would need a colophon credit, and Session
  29 already set the house policy of preferring CC0 until that policy is
  explicitly accepted); (b) the CRT is `hero` tier (`era1room.ts`
  `classifyProp`) and the Kenney-model treatment is deliberately reserved for
  `set`/`personal` furniture — side rooms never modeled their own CRT either,
  it stays a crisp raw box by design ("the system's instruments are the most
  defined objects").
- **Desk Lamp** (Household Props 001, CreativeTrio) — declined: the lamp is
  `set` tier and side rooms never modeled theirs (it rides raw-box between
  rooms at E4 in `reinterp_deltas.json` r4). Modeling Room 1's lamp alone
  would break tier-discipline parity with the side rooms.
- **Radio.glb** (Quaternius, confirmed CC0) — considered as a `boombox`
  replacement (same `personal` tier as the modeled bed/rug). Declined: it
  would mix a second low-poly art family into a room whose other models are
  all Kenney Furniture Kit, against this file's own "pick ONE low-poly
  family" law, and no side room has ever modeled an electronics prop (only
  furniture). Logged for a future dedicated electronics-kit pass if Sérgio
  wants it.
- **Books.glb, "Small Stack of Paper", Debris Papers/Paper.glb** — declined
  for Room 1 this session: `book1-3` are `personal` tier but Books.glb's
  Poly Pizza license page wasn't independently re-confirmed as CC0 this
  session (CreativeTrio, unlike the corkboard, whose CC0 1.0 status was
  separately verified in Session 28) — left `[VERIFY SOURCE]`-style
  unresolved rather than guess; `homeworkPile` is deliberately `fog` tier
  (least-defined) and modeling it would work against, not for, that law.
- **Cassette tape variants** — both local copies are CC-BY (Poly by Google);
  declined, mixtape stays a raw box. **Revisited Session 54** (Sérgio's direct
  instruction, cassettePlayer's own CC-BY-with-attribution now an established
  precedent): the single-mesh copy is now `cassetteTape` in the table above,
  wired onto tapeA/tapeB/mixtape.

Net effect: Room 1's `hero` (CRT, kit) and `set` (lamp) tiers are unchanged
from the shipped baseline in every mode; only `personal`/`set` FURNITURE
(desk/chair/bed/bookcase/rug) plus one new `personal`-tier dressing item
(plant) carry Kenney meshes, matching the side rooms exactly.

## Audio

| File | Source | License | Attribution needed | Notes |
|---|---|---|---|---|
| tape-hiss.mp3 | self-generated (Session 30, R28-2b) | n/a — original, made for this project | no | `public/assets/audio/tape-hiss.mp3`, 6s mono loop. Generated locally with ffmpeg (`anoisesrc=color=pink`, band-limited 300Hz–6.5kHz, quiet gain, short in/out fades for a click-free loop point — no external source, no download). Placeholder ambience under the Era-1 tape system's captions (src/narrative/tapes.ts) until real recordings land per `docs/REINTERP_AUDIO_PRODUCTION_GUIDE_2026-07-11.md`. Command used: `ffmpeg -f lavfi -i "anoisesrc=color=pink:sample_rate=44100:duration=6:seed=42" -af "highpass=f=300,lowpass=f=6500,volume=0.18,afade=t=in:st=0:d=0.08,afade=t=out:st=5.92:d=0.08" -ac 1 -c:a libmp3lame -q:a 4 public/assets/audio/tape-hiss.mp3`. |
| family_design_solutions.mp3 / family_design_solutions_tape97.mp3 | Sérgio's own Suno/Treblo generation, delivered 2026-07-12 (`Pc_Simulation/Sources/Jingle_Brand New/Family Design Solutions - Family Design Solutions - Treblo.mp3`) | project-original (Sérgio's generation, not a real recording artist/label) | no | Pristine copy + `_tape97`-degraded master both live in `assets/audio/` (source pair); only the degraded file is served at runtime (`public/assets/audio/family_design_solutions_tape97.mp3`, registered in `src/audio/tapeAudio.ts`). Real duration 206.66s. This is **Tape C track 1** (Daniel's mixtape) in `data/dialog/s1_tapes.json` — lyrics from the accompanying `family_design_solutions.txt` (LRC word-timestamps), captioned line-by-line, synced to the real audio. Degraded via `tools/degrade_audio.sh --tape97` (Session 32). No real band/label reproduced — Sérgio's own generation, project-original. His own listen/voice pass over the final mix/wording is still pending. |
| discover_the_new_you.mp3 / discover_the_new_you_tape97_radio.mp3 | Sérgio's own Suno/Treblo generation, delivered 2026-07-12 (`Pc_Simulation/Sources/Jingle_Brand New/Discover_The_New_You.mp3`) | project-original | no | **SWAPPABLE CANDIDATE** — Sérgio is producing alternate versions of this broadcast jingle; this is the current one wired in. Pristine + degraded pair in `assets/audio/`; the degraded, `--wrap`-bookended file (tuning-static head 1.3s / tail 1.0s, so it reads as a captured off-air '97 broadcast) is what's served (`public/assets/audio/discover_the_new_you_tape97_radio.mp3`). Real song duration 28.63s (wrapped total 30.93s). This is **Tape B** (broadcast) in `s1_tapes.json` — lyrics from `discover_the_new_you.txt`, captioned line-by-line via its LRC timestamps. Swapping to a new Sérgio version requires only: re-run `tools/degrade_audio.sh`, add one registry line, repoint the `audio` field in the data — nothing else changes. |
| floppysheep_song.mp3 | Sérgio's own Treblo generation, 'FloppySheep — Out of Bounds (v3, Extended 1)', delivered 2026-09-26 (`Pc_Simulation/Trials Songs/FloppySheep/Floppy Sheep - FloppySheep_Out_Of_Bounds_v3 (Extended 1) - Treblo.ogg`), re-encoded to 96 kbps MP3 for Safari (ffmpeg) | project-original (Sérgio's generation) | no | S189: FloppySheep's ♪ button (2016); its timed words in data/dialog/s3_floppysheep_lyrics.json, from his LRC. |
| fold_my_hands.mp3 / fold_my_hands_tape97.mp3 | Sérgio's own Suno generation, delivered 2026-07-11 (`Pc_Simulation/Trials Songs/Prayer/Fold My Hands.mp3`) | project-original | no | Pristine + degraded pair in `assets/audio/`; degraded file served at runtime (`public/assets/audio/fold_my_hands_tape97.mp3`). Real duration 139.12s. This is **Tape A's final (prayer) segment** in `s1_tapes.json` — lyrics from the accompanying `Fold My Hands.txt` (Verse 1/Chorus/Verse 2/Bridge/Final Chorus, no internal timestamps — captions evenly distributed across the real duration, approximate by design). Formerly G1-gated as a bracketed stage-direction-only caption (no lyrics reproduced); now that Sérgio has delivered the actual sung words, they are wired as his canon draft text — his own voice pass over the exact wording is still pending, not an ethics gate anymore. |
| lambyos_home_loop.mp3 | Sérgio's own Suno generation (Suno V6-mini), delivered 2026-10-11 (`Pc_Simulation/Trials Songs/LambyOS Home/LambyOS Home Ambient Loop.mp3`) | project-original | no | LambyOS Home's ambient loop (20.04 s, loopable). Same file in `assets/audio/` and served at `public/assets/audio/lambyos_home_loop.mp3`, registered in `src/audio/tapeAudio.ts`. Plays in Home from the first press, fades on Enter/Leave (`src/desktop/home/lambyosHome.ts`); planned also for the Library on the Close's computer. ⚑ His word (2026-10-15): made on Suno's free plan; the piece is non-commercial; kept, and credited to Suno in the player-facing credits (docs/reinterp/ATTRIBUTIONS.md). A paid licence can be bought later if ever needed. |
| ball_room_landing.mp3 / ball_room_bed.mp3 | Sérgio's own generations, delivered 2026-09-12 (`Pc_Simulation/Trials Songs/CLub/Community Hall House Jam.mp3`, `…/Through the Wall.mp3`), to the prompt in `docs/reinterp/ERA4_DRAFTS_2026-09-12.md` §3 | project-original | no | Pristine copies in `assets/audio/`; served copies in `public/assets/audio/` with the embedded cover image stripped (audio stream copied, not re-encoded). Both ~131 s, stereo, 48 kHz, loop-safe by design. **Era 4's room** in `data/dialog/s4_ball.json` (`room.landing`, `room.bed`) — the Commons heard from inside, and the same room through a wall. Instrumental: no voice, no lyrics, no borrowed vernacular (`_docVoice`). Registered in `src/audio/tapeAudio.ts`. |
| transjesus_song.mp3 / transjesus_song.wav | Composed in code by Claude (Anthropic's AI) for the project, 11 Nov 2026: `tools/make_transjesus_song.py` (numpy/scipy synthesis, seeded, no samples of any recording, artist or voice); chosen by Sérgio over his own pair above (his, 11 Nov: "I prefer yours! update everywhere") | project-original | no | Pristine wav in `assets/audio/`, served mp3 in `public/assets/audio/`. A♭ major / F minor, 122 BPM, 64 bars (125.9 s), loops. The stream's music in 2026 from the raid to the night's end (`data/dialog/s4_ball.json` `room.landing`); the through-the-wall pair is no longer played (his: "the through the wall has no place for it in this new version"), kept as his. On the 2026 era site's Media tab. |

All three degraded via `tools/degrade_audio.sh --tape97` (Session 32, R28-2b-ii)
— see that script's header for the exact filter chain (band-limit, cassette
wow, hiss floor, soft saturation) and its `--vhs03` sibling preset (available,
not used on these three files). Per the audio production guide's §4 doctrine,
SYSTEM audio stays clean; anything heard as coming off one of the Era-1
cassettes is always degraded first.

The jingle (the other candidate takes) and the full VO cast
(`docs/REINTERP_AUDIO_PRODUCTION_GUIDE_2026-07-11.md` §6/§7) are NOT in the
repo yet — Sérgio generates/delivers them externally; import happens in a
later build lane (one row here + one registry line in
`src/audio/tapeAudio.ts` each, per the same missing-file-safe pattern the
model manifest already uses).

## Candidate kits (researched — Sérgio's call)

- **Kenney Furniture Kit** — https://kenney.nl/assets/furniture-kit — **CC0** —
  flat solid-color materials, no textures (fits our law), recolorable in code.
  The recommended default: hero furniture (bed, desk, chair, wardrobe, shelf).
- **Quaternius Ultimate House Interior** — https://quaternius.com/packs/ultimatehomeinterior.html
  — **CC0** — 120+ interior fills; convert to GLB.
- Era-2 PC (Sérgio liked): 410prod "Retro Monitor & PC Tower" (PSX-style) —
  **CC-BY** (needs colophon credit).

## rubberDuck.glb — CC0, added 2026-08-17 (S90 / decision D-A)
| | |
|---|---|
| **Asset** | "Rubber Duck" |
| **Creator** | CreativeTrio |
| **Source** | https://poly.pizza/m/oH3dEdlDpB |
| **Licence** | **Public Domain (CC0 1.0)** — no attribution required |
| **Used as** | Room 1 shelf 3 `rainbowDuck`, replacing the primitive box. reinterp only |

⚑ Shipped with its baseColorTexture **stripped** (`@gltf-transform`, geometry-only re-export,
56,764 → 38,160 bytes, geometry byte-identical) per the no-textures law — same treatment and same
reasoning as `cassetteTape`. No row in `docs/reinterp/ATTRIBUTIONS.md`: that file is for CC-BY assets
that owe credit, and CC0 owes none.

## ERA 3's THREE MODELS — all CC0, added 2026-08-21 (S93, finished in-session)
| Asset | Creator | Source | Licence | Used as |
|---|---|---|---|---|
| Phone | **Quaternius** | https://poly.pizza/m/k2kgBepoMU | **CC0** | Era 3's phone — the device that is hers |
| Computer Screen (`computerScreen.glb`) | **Kenney** | https://poly.pizza/m/V5Qo141OcB | **CC0** | Era 3's desktop monitor |
| Computer Keyboard (`computerKeyboard.glb`) | **Kenney** | https://poly.pizza/m/vsqTUPFSw6 | **CC0** | Era 3's desktop keyboard |
| vr_headset | vrHeadset.glb | Poly Pizza — "VR Headset" by J-Toastie (https://poly.pizza/m/raCB2tOkk3) | CC-BY 3.0 | **YES** — credited in the colophon | converted OBJ→GLB with obj2gltf; geometry only, recolored flat in code Also shown in the opening advert `lambyos_welcome_home.mp4` (S245, 2026-10-14): same credit. |
| vr_controller | vrController.glb | Poly Pizza — "VR Controller" by J-Toastie (https://poly.pizza/m/z76Vm9mH2f) | CC-BY 3.0 | **YES** — credited in the colophon | as above |
| laptop | laptop.glb | Poly Pizza — "Laptop" by J-Toastie (https://poly.pizza/m/UGOWjMUC5U) | CC-BY 3.0 | **YES** — credited in the colophon | as above |

⚑ **No rows in `docs/reinterp/ATTRIBUTIONS.md` — deliberately.** That file is specifically the CC-BY
assets that owe on-record credit; CC0 owes none, and padding a legal-obligations table with
public-domain entries makes the required ones harder to find. Same reasoning as the rubber duck's
entry there. *(Crediting Quaternius and Kenney anyway is courteous and is a choice, not a debt.)*

**The two Kenney assets arrived as OBJ+MTL and were converted** — this pipeline loads GLB containers
only. All three ship with **1 mesh and 0 textures**, so the no-textures law needed no enforcement here,
and none of them costs more than one draw call.


---

## AUDIO — 2026-09-02

### Nothing in this section owes anybody anything, and that is the point
Every file below is either **Sérgio's own work** or **generated by this repo's own scripts**. No
third-party sound was used, so there is no attribution debt, no licence that can be changed under us,
and — the risk this was mostly avoiding — **no real OS sound is quoted anywhere.** Microsoft's chords
and Apple's chime are copyrighted works, and an "error ding" is exactly the kind of thing that gets
lifted by accident. Ours are sine pairs whose exact filter chains are in `tools/make_tones.sh`.

| file | origin | terms |
|---|---|---|
| `chase_the_clouds.mp3` | **Sérgio Roxo's own composition** ("Chase The Clouds"), brought into the repo from `~/Pc_Simulation/Trials Songs/` | the project's own, no external licence |
| `chase_the_clouds_broken.mp3` | the same file, treated by `tools/make_tones.sh`'s documented ffmpeg chain (pitched down ~3½ semitones, slowed, wobbled, band-limited, dying at 20 s) | derivative of the above |
| `lambyos_2003_boot.mp3` | a 6.5 s cut of the same track — the era's own jingle, heard first as a boot sting. Alternate cuts in `assets/audio/candidates/` | derivative of the above |
| `post_beep_1997` · `err_ding_1997` · `chime_2003` · `alert_2003` · `ting_2016` · `tick_task` · `ready_e4` · `set_down_e4` | **synthesized**, `tools/make_tones.sh` — sine pairs and filtered noise | ours outright |
| `grace_loop_2016` | **synthesized**, `tools/make_graceloop.py` (S337) — sine pads and a plucked figure, deterministic, 64 s seamless loop | ours outright |
| `restorify_loop_2003` | **synthesized**, `tools/make_restorify_loop.py` (S339) — FM electric piano, sine bass and vibraphone, a drum machine from seeded noise and sines; a General-MIDI-flavoured bossa, deterministic, 51 s seamless loop | ours outright |
| `irc_join` · `irc_dm` | **synthesized**, `tools/make_irc_tones.py` (S339) — a band-limited square two-note rise and a triangle-and-bell four-strike figure; not imitations of any chat client's or OS's sounds | ours outright |
| `press_1997` · `irc_pop_1997` · `net_try_2003` · `net_fail_2003` · `press_2003` | **synthesized**, `tools/make_s406_sounds.py` (S406, his headset run of 20 Nov; `press_2003` S411, his 21 Nov) — a mouse microswitch click (and a smaller, quieter optical-mouse click for 2003), a soft sliding sine blip, a 440 + 480 Hz ringback purr banded to a telephone line, and a falling square two-note; every partial written out, seeded noise; not imitations of any OS's, messenger's or phone network's recorded sounds | ours outright |
| `fellowship_loop_1997` | **synthesized**, `tools/make_fellowship_loop.py` (S343) — stiff GM-style additive piano, formant-shaped choir pad, sine bass, ride and brushes from seeded noise and sines; an original praise-chorus tune, deterministic, 45.7 s seamless loop | ours outright |
| `familyform_loop_1997` | **synthesized**, `tools/make_familyform_loop.py` (S343) — music-box arpeggio, two-operator FM electric piano, filtered band-limited saw pads and a sine sub; an original 3/4 lullaby in D, deterministic, 46.2 s seamless loop | ours outright |
| `releasework_loop_1997` | **synthesized**, `tools/make_releasework_loop.py` (S351) — additive sine pads breathing on an 8 s swell, a pan flute (sine, vibrato, seeded filtered breath), seeded wind chimes and a sine drone; an original guided-relaxation piece in E dorian with no beat, deterministic, 48 s seamless loop | ours outright |
| `rootcause_loop_1997` | **synthesized**, `tools/make_rootcause_sounds.py` (S343) — FM lead over a band-limited pulse, FM bass and stabs, Adlib-ish drums from seeded noise; an original shareware tune, deterministic, 21.4 s seamless loop | ours outright |
| `rootcause_dig` · `rootcause_pump` · `rootcause_burst` · `rootcause_applied` · `rootcause_found` · `rootcause_report` | **synthesized**, `tools/make_rootcause_sounds.py` (S343) — sine thuds, bit-crushed seeded noise, band-limited squares and sines, every figure written out; not imitations of any game's, app's or OS's sounds | ours outright |
| `passage_install` | **synthesized**, `tools/make_passage_install.py` (S346, T08) — the era change's music: band-limited saw pads, a music-box arpeggio of sines with inharmonic tine partials, a two-operator FM electric piano melody, a sine sub, and progress ticks of seeded filtered noise and a sine blip; an original 16-bar piece in D♭, deterministic, 53.3 s seamless loop | ours outright |
| `passage_1997_2003` · `passage_2003_2016` · `passage_2016_2026` · `passage_2016_2026_xr` · `morph_1997_2003` · `morph_2003_2016` · `morph_2016_2026` | **synthesized**, `tools/make_era_change_audio.py` (S347, UiB job 6) — the era change's music, one per change, rendered to that change's own seconds (a water-marimba pulse of pitch-dropping sines that quickens with the fold, detuned band-limited saw pads through a swept resonant low-pass, windowed sine grains, a portamento sine lead, chirped sine droplets, a sine sub; G Lydian at 66 BPM), and the morph's own sound layer (grain clouds of inharmonic glass partials, micro-impulse ratchets ringing glass modes, swept band-passed noise, a glass bloom), both through a synthetic noise-burst hall; deterministic (seeded). Original; no samples | ours outright |
| `close_song` | **synthesized**, `tools/make_close_song.py` (S361, UiB job 13 Part B, H50) — the Close's song: E♭ major, 60 BPM, 96 s seamless loop, a tune on a gliding lead over the era change's own voices (imported from `make_era_change_audio.py`); no sample, no found sound, no imitation of any real piece | ours outright |
| `clip_music` | **synthesized**, `tools/make_clip_music.py` (S360, UiB job 13 Part A) — THE GREAT BECOMING's bed: 120 BPM, 32 s seamless loop (S364: the same piece extended to 50 s / 25 bars for the three "signs" cards, with a bell "ding" on each tick; S370: 58 s / 29 bars, one bar longer under the Meridian card and an outro that resolves to D and fades — no longer a loop), D minor lifting to D major, a supersaw pad with a beat-pumped duck, saw pulse, bell arpeggio, seeded-noise risers, kicks, snare and hats, a boom on every title card (voices imported from `make_era_change_audio.py`); no sample, no found sound, no imitation of any real piece | ours outright |
| `restorify_media_theme_2003` · `restorify_testimony_bed_2003` · `restorify_media_calm_2003` · `restorify_teaser_bed_2003` | **synthesized**, `tools/make_restorify_media_songs.py` (S362, UiB job 13 Part C, H37; S408, UiB job 32 C) — Restorify Media's opening theme (D major, 126 BPM, 30.5 s seamless loop: kick, clap, hats, supersaw stabs, pumping bass, glass arpeggio, gliding lead, a key lift); the bed under Daniel's story (C major, 80 BPM, 32 s one-shot since S408, was 17 s: felt piano, string swell, flute-like voice, cello); Restorify Media's calm loop (S408, G major, 88 BPM, 21.8 s seamless loop: electric piano, pad, bass, shaker, one bell motif); Caleb's teaser bed (S408, F major, 72 BPM, 13 s: felt piano alone); voices imported from `make_era_change_audio.py`; no sample, no found sound, no imitation of any real piece | ours outright |
| `bed_1997` · `bed_2003` · `bed_2016` · `bed_2026` · `passage_building` | **synthesized** room tone — brown noise with resonant peaks standing in for a PSU fan, an HVAC duct, a fridge through a wall | ours outright |
| `ui_press` · `floppy_1997` · `irc_1997` · `diary_key` · `diary_flag` · `diary_erase` · `passage_wind` · `boot_2003` · `boot_2016` · `lambient_chime` · `install_work` · `restart_dark` · `type_2026` · `lamby_pop` · `descent_score` · `close_score` · `unwalk_loop_1997` | **synthesized**, `tools/make_tones.sh` (S151/S155 blocks; the hymn loop via `tools/make_hymn.py`). ⚑ `ui_press` was Freesound #619835 until S155 and is ours now — its `data/audio/ingest.tsv` row is retired | ours |
| `commons_lamps_rise` · `commons_her_lantern` · `lamby_dispersal_2003` · `noa_video_room_tone_2016` (S216: flat brown and pink noise, filtered; ffmpeg) · `testimony_hall_tone_2003` (W1-D10: brown and pink noise and a 120 Hz hum, filtered, looped; `make_hall_room_tone` in make_proposals.py) · `bed_1997` (S214: the 1997 fan bed with a house in it; the plain fan archived as `bed_1997_fan_only` and the master as `bed_1997_alive`) | **synthesized** by the S213 sound review — sines and filtered noise, no samples, voices or downloads; generators in `tools/sound/` (make_proposals.py, finish.sh); WAV masters in `assets/audio/`. His ear, 2026-10-04: "mostly okay" | ours outright |
| `click_floppysheep` (S177, replacing Freesound #218043) · `agent_2026` · `caleb_last_night_2003` · `card_junie` · `close_sky_bed` · `dialup_1997` · `filter_deny` · `key_1997` · `playback_hiss` · `power_down_2026` · `reconnect_2026` · `restore_2026` · `session_breath` · `stamp_witness` · `startup_1997` · `static_2026` · `step_done_2026` · `terminate_2026` · `wear_2026` | **synthesized**, `tools/make_tones.sh` (each is a `$OUT/<name>.wav` line there) — added after this table was written and never entered until S177's licence check found them | ours outright |
| `lambyos_2003_boot_*` (`assets/audio/candidates/`) | alternate cuts of Sérgio's "Chase The Clouds" for the 2003 boot sting — not served | derivative of his own track |
| `tapeA_side_one_intro` · `lamby_puremail_apology` | build-time TTS (Supertonic, `register: apparatus`) via `tools/tts/render.py`, from `data/audio/tts_manifest.json` | ours; the model's own terms apply to the tool, not to the output |
| `clip_narr_0` · `clip_narr_1` · `clip_narr_2` · `clip_narr_3` · `clip_narr_4` · `clip_narr_5` · `clip_narr_6` · `clip_narr_7` · `clip_narr_8` · `clip_narr_9` · `clip_narr_10` | build-time TTS (Supertonic, voice M5, speed 0.85, `register: apparatus`) via `tools/tts/render.py`, from `data/audio/tts_manifest.json` — the system's narrator of THE GREAT BECOMING, one file per card, words from `data/dialog/s4_v3.json` `clip.frames` (S360; S364 added the three "signs" lines as 3–5 and renamed S360's 3–6 to 6–9; S370 re-rendered 7 for the new Meridian line and added 10, the end slate's call to action); the synthetic voice of the machine, never a person | ours; the model's own terms apply to the tool, not to the output |
| `discover_the_new_you_infomercial_tape03` | Sérgio's "Discover The New You" jingle, degraded for 2003's infomercial by `tools/degrade_audio.sh` (see the jingle's row above) | derivative of his own generation |
| the 47 `l_*.mp3` | build-time TTS (Supertonic, `register: apparatus`) via `tools/tts/render.py` | ours; the model's own terms apply to the tool, not to the output |

⚑ **What is NOT here, and will owe a row when it lands:** a real party-through-a-wall recording for
the ball, real cassette-deck mechanics, and any real-world room-tone detail (a bird, a door, a
photocopier). Those must be **CC0 or CC-BY 4.0** — never NonCommercial, since this repo is public and
the work goes to festivals — and each one gets its row **at the moment of download**. The rubber
duck's row went unconfirmed for a month; that is the failure mode this sentence exists to prevent.

### Sérgio's Freesound pass — 2026-09-02

Sixty-one candidates, checked against the Freesound API (`node tools/freesound.mjs verify`) rather
than read off a page. **Sixty are CC0** — public domain, no attribution owed, nothing that can be
relicensed under us. The thirteen adopted in tranche 1 are listed in
`docs/reinterp/SOUND_MAP_2026-09-02.md` §4 with their source ids; the full list with Sérgio's intent
against each is `data/audio/sound_candidates.tsv`.

**⚑ S177 (2026-09-26) — credited after all, under Sérgio's rule of 2026-09-24 ("even the free to use models
should have the credits"): the twelve in use, from his own `node tools/freesound.mjs licenses` run. Each also has
its row in `docs/reinterp/ATTRIBUTIONS.md`, which is what the in-piece Credits and the sources page read.**

| file | source | author | licence |
|---|---|---|---|
| `boot_1997_machine` | [freesound #841814](https://freesound.org/s/841814/) — "Computer Starting" | izzint | CC0 |
| `err_cascade_1997` | [freesound #619839](https://freesound.org/s/619839/) — "Sine Beep Sytlized App UI" | CogFireStudios | CC0 |
| `fail_floppysheep` | [freesound #173859](https://freesound.org/s/173859/) — "j1game_over_mono.wav" | jivatma07 | CC0 |
| `glitch_e2` | [freesound #332776](https://freesound.org/s/332776/) — "glitch 2" | AmicaSys | CC0 |
| `glitch_e4_end` | [freesound #467407](https://freesound.org/s/467407/) — "Glitch013.wav" | Zeraora | CC0 |
| `l_arrives_2026` | [freesound #827123](https://freesound.org/s/827123/) — "Startup sound computer" | xkeril | CC0 |
| `login_2016` | [freesound #789040](https://freesound.org/s/789040/) — "Login_Jingle" | Mediasaur | CC0 |
| `notify_2003` | [freesound #351879](https://freesound.org/s/351879/) — "Computer Chimes - Notification.aif" | marlonnnnnn | CC0 |
| `phone_msg_2016` | [freesound #589353](https://freesound.org/s/589353/) — "SFX_MONOSJAM_slayer_impulse_34.wav" | MrFossy | CC0 |
| `phone_ping_2016` | [freesound #589362](https://freesound.org/s/589362/) — "SFX_MONOSJAM_slayer_impulse_43.wav" | MrFossy | CC0 |
| `ui_refuse` | [freesound #619836](https://freesound.org/s/619836/) — "Weird Buttons App Game UI" | CogFireStudios | CC0 |

**CC0 owes no credit and this table does not pad itself with public-domain rows** — same reasoning as
the rubber duck's entry above. Crediting the uploaders anyway is courteous and is a choice, not a debt;
`node tools/freesound.mjs licenses <id...>` prints the rows if we decide to.

| ⚑ rejected | why |
|---|---|
| freesound **#643257** "Startup 2" (sonically_sound) | **CC-BY-NC 4.0.** This repo is public and the work is exhibited, so NonCommercial is unusable rather than merely awkward. Recorded here so it is not re-added by someone who only sees the title. |

---

## THE PROJECT'S OWN IMAGES — 2026-09-26 (S177, found by `tools/check-licences.mjs`)
| file | origin | terms |
|---|---|---|
| `app-icon.svg` · `app-icon-180.png` · `app-icon-192.png` · `app-icon-512.png` | the home-screen icon — a monitor with a crosshair, drawn as SVG for the project (commit c8e82bd2, 2026-08-13) and rasterised | project-owned |
| `era1.jpg` · `era2.jpg` · `era3.jpg` · `era4.jpg` (`public/assets/close/`) | the Close's room plates — the piece's own rooms, rendered by `tools/bake-close-plates.mjs` | project-owned |

## LAMBYOS HOME'S ART — 2026-10-11 (S231)
| file | origin | terms |
|---|---|---|
| `lh_*.webp` (`public/home/`) | the room, Lamby (point and wave), the notice, plaque, light switch, remote, devices, door, VHS, CD box, Lexicon, clock and hands, calendar and speech bubble of LambyOS Home — **image generation by GPT (OpenAI) at the project's direction, 2026** (round 4, `output/lambyos-home/round4/`, made for this project from the project's own prompts and reference direction); WebP derivatives (full and half size, alpha kept) of its 4K PNG layers by `tools/home-art.mjs`. No real person, likeness or logo; no third-party artwork reproduced. Credited in `docs/reinterp/ATTRIBUTIONS.md`. | generated for this project, project-commissioned; credited by choice, same as the other generated work |

⚑ **`tools/check-licences.mjs` runs in `npm test`**: every file under `public/` and `assets/` must be named
in this ledger (or in `docs/reinterp/ATTRIBUTIONS.md`), every CC-BY or credited-by-choice row must have its
attribution row, and nothing may be NC. A new file with no row fails the build.

| `lib_*.webp` (`public/library/`) | LambyOS Home — Library: room, Lexicon, four era computers, receipt, plaque, bell, door, Lamby (wave and book), speech bubble. Image generation by GPT (OpenAI) at the project’s direction, 2026, with Home round-4 assets reused; round-1 PNG masters in `output/lambyos-library/round1/`. WebP q90 derivatives with alpha by `tools/library-art.mjs`, fitted to 2048×1152. No real person, likeness or logo; no third-party artwork reproduced. Credited in `docs/reinterp/ATTRIBUTIONS.md`. | generated for this project, project-commissioned; credited by choice |

Exhibition build (2026-10-12): the seven stereo distribution copies `family_design_solutions_tape97.mp3`, `fold_my_hands_tape97.mp3`, `discover_the_new_you_tape97_radio.mp3`, `discover_the_new_you_infomercial_tape03.mp3`, `ball_room_landing.mp3`, `ball_room_bed.mp3`, and `lambyos_home_loop.mp3` use 128 kbps MP3. Original/degraded masters remain in `assets/audio/`; existing ownership and credits above apply unchanged. The logo WebP is a lossless conversion; PNG master retained.

## ORIGINAL PROCEDURAL SCREENSAVERS — 2026-10-13

`src/desktop/apps/screensaver.ts` pipes, flock, lexicon, marquee and maze:
original canvas drawings by Codex (OpenAI), at Sérgio Roxo's direction, for this
project. Project-owned; no downloaded textures, sprites, recordings or Windows
code used. Pixel maze papers interpret the rooms' flat wall colours; carpet
and doors reuse Daniel's authored rug/door palette through `theme/screensaver.ts`.
The existing project 5×7 font supplies Lexicon dots; existing vendored font credits
apply to marquee type. Historical names/look references only: the
[Windows 95/98 list](https://cs.gettysburg.edu/~duncjo01/archive/screensavers/windows/95%2698/)
and [Windows XP collection](https://archive.org/details/windows_xp_screen_savers).
No `.scr` executable was run.

## THE OPENING ADVERT FILM — 2026-10-14 (S245)

"LambyOS — Welcome Home", the mandatory opening of the setup (`src/desktop/setup/setup.ts`). The film was made for the project by Claude (Anthropic, a cloud session, 2026-10-13) from the project director's design; the full account (beats, rebuild, deviations) is `NOTES.md` on the branch `origin/cloud/advert-video`, `out/lambyos-advert/`, which is never merged. The 1080p master and the 24 MB 720p preview live there; the shipped copy is the 720p preview re-encoded (H.264 crf 30, AAC 96 kbps, faststart). No pristine copy is kept in this repository (a 24 MB master has no home beside the audio masters; the branch is the archive).

| File | Source | License | Attribution needed | Notes |
|---|---|---|---|---|
| lambyos_welcome_home.mp4 | made for the project by Claude (Anthropic), cloud session 2026-10-13, from the director's design: the picture (a PlayCanvas scene plus plates photographed from this build), the "LambyOS Home Edition" jingle, the stings and the hiss (all synthesised sample by sample in numpy/scipy, no samples), burned-in captions | project-original | listed in `docs/reinterp/ATTRIBUTIONS.md` | Shows `cassetteTape.glb` and `vrHeadset.glb` (credited in their rows above and in ATTRIBUTIONS.md), `cupOfTea.glb` and `lampSquareTable.glb` (CC0). Narrator: Kokoro-82M, voice `am_michael`, run locally (Apache-2.0). Type baked into the picture: Inter, Liberation, DejaVu, Unifont (free font licences). Its House Rules sampler is adapted from the documented rules (Love in Action Collection, B1 F22/F25) as the programme's own product, not a documentary claim; the rules' wording is shortened and carries [VERIFY SOURCE]. Lamby is the piece's own drawing. Shown once, in the setup: no skip |

## THE GREAT BECOMING AS A FILM — 2026-11-12 (S371)

2026's clip, "THE GREAT BECOMING", as a video file for the 2026 era website's Media tab and the in-piece site viewer (UiB job 17 Part A). Inside the piece the clip is drawn live (`src/desktop/apps/contagionClip.ts`); this file is the same clip rendered offline by `node tools/render-clip.mjs` (the S370 cut, 58 s: the frames drawn on a node-canvas at 24 fps, 1280 × 720, with the committed `clip_music.mp3` and `clip_narr_0…10.mp3` muxed by ffmpeg), then remuxed with `-movflags +faststart` (no re-encode) so it starts on a range request. The render is the master; re-run the tool to remake it.

| File | Source | License | Attribution needed | Notes |
|---|---|---|---|---|
| the_great_becoming.mp4 | made for the project by Claude (Anthropic's AI), at the project lead's direction: the picture drawn in code by `src/desktop/apps/contagionClip.ts` (the piece's own pixel art and palette; no image, footage or likeness of anyone), rendered by `tools/render-clip.mjs`; the music is `clip_music` (`tools/make_clip_music.py`, row above); the narrator is `clip_narr_*` (build-time TTS, Supertonic, row above) | project-original | no | Type baked into the picture: Inter (SIL Open Font License 1.1, installed on the rendering machine; the OFL sets no condition on rendered images). Invented propaganda inside the fiction, labelled "Made with AI" on every frame. Credited on the 2026 era website (`data/strings/era_sites.json`). |

## THE CAMP'S TV SPOT — 2026-12-07 (S490)

Summer Youth Weekend's TV spot on the 1997 camp page (UiB job 45 Part B; `src/desktop/apps/web1997.ts` `drawSpotBox`, `src/desktop/os.ts` `syncSpot`). Made in code for the project: the picture drawn frame by frame in headless Chrome by `tools/spot97/draw.js` (one invented young man and the twelve, low-poly; no image, footage or likeness of anyone; not traced from the period commercial it takes its form from), drawn at 1280 × 960 and brought down to 640 × 480 (S492b; was 160 × 120 through Cinepak), carried as H.264; the music made in code by `tools/spot97/sound.py` (numpy, no samples); the voices Kokoro-82M (credited in `docs/reinterp/ATTRIBUTIONS.md`). `node tools/spot97/film.mjs --install` remakes it from `tools/spot97/spot.json`. A 1920 × 1440 copy is kept for saving in the research folder and on OneDrive; it is never shipped.

| File | Source | License | Attribution needed | Notes |
|---|---|---|---|---|
| weekend_spot_1997.mp4 | made for the project by Claude (Anthropic's AI, Opus 5.5), at the project lead's direction (his picks, 7 Dec 2026: low poly, the music made in code, the voice K2): the picture `tools/spot97/draw.js`, the music `tools/spot97/sound.py`, the render `tools/spot97/film.mjs`; the voices Kokoro-82M (`am_onyx`, `af_bella`, and six voices for the one "Yes!"), run offline with mlx-audio | project-original | credited by choice in `docs/reinterp/ATTRIBUTIONS.md` (the voices; the type) | 30.5 s, 640 × 480 (⚑ S492/S492b, was 160 × 120: his "a less pixelated version for the experience" and "go with 360p or even 480p, we want to see it"), 15 fps; AAC mono 32 kHz. Type baked into the picture: the project's own DejaVu Sans Condensed Bold and Tinos (`public/assets/fonts/`, rows below). The phone number is in NANPA's fiction range (555-0100 to 555-0199). Invented marks only: TriedPath Fellowship, Summer Youth Weekend. |

## VENDORED FONTS — 2026-11-12 (S373)

The three faces `src/desktop/theme/fonts.ts` names, shipped in `public/assets/fonts/` with an `@font-face` in
`index.html` (the Quest has none of them installed; the Mac does, which is why the computer and the headset drew
different letters). Local files only — loaded as assets, never fetched from anywhere else at runtime. Font software is
unmodified except as noted; the OFL texts ship beside the files.

| File | Face / version | Source | License | Attribution needed | Notes |
|---|---|---|---|---|---|
| `fixedsys-excelsior-3.022-latin.woff2` | Fixedsys Excelsior 3.022 (Darien Valentine, 2017); the 1997/2003 bitmap-style mono | the release asset `FSEX302.ttf` of tag v3.09.10 on the GitHub repository kika/fixedsys (the maintained copy of the original fixedsysexcelsior.com, now defunct) | Public domain; CC0 1.0 where public domain is not recognised (stated in that repository's README, "Distribution terms") | no (credited by choice in ATTRIBUTIONS.md) | Subset to Latin + punctuation + arrows + box drawing (pyftsubset, fontTools 4.68), ligature tables and embedded bitmap strikes dropped so every platform draws the same outlines; WOFF2. An 8×16 face built from 10×10-unit squares: sharpest at 16 px, soft below. |
| `inter-5.3.0-latin-400.woff2`, `inter-5.3.0-latin-600.woff2` | Inter 4.x as packaged by `@fontsource/inter` 5.3.0, latin subset, weights 400 and 600; 2026's UI sans | https://github.com/rsms/inter via https://www.npmjs.com/package/@fontsource/inter (jsDelivr file `inter-latin-{400,600}-normal.woff2`) | SIL OFL 1.1 (`OFL-Inter.txt`) | credited by choice in ATTRIBUTIONS.md | unmodified |
| `roboto-5.3.0-latin-400.woff2`, `roboto-5.3.0-latin-500.woff2`, `roboto-5.3.0-latin-700.woff2` | Roboto as packaged by `@fontsource/roboto` 5.3.0, latin subset, weights 400, 500 and 700; 2016's UI sans. ⚑ S460 (UiB job 44 Part B2): 500 (Medium) added, the phone's title weight as Android 7 drew it | https://github.com/googlefonts/roboto-classic via https://www.npmjs.com/package/@fontsource/roboto | SIL OFL 1.1 (`OFL-Roboto.txt`) | credited by choice in ATTRIBUTIONS.md | unmodified |
| `newsreader-5.3.0-latin-400.woff2`, `newsreader-5.3.0-latin-700.woff2` | Newsreader (Production Type, 2020) as packaged by `@fontsource/newsreader` 5.3.0, latin subset, weights 400 and 700; 2026's news serif (the articles, the greeting, the clinic's number). ⚑ S440 (UiB job 42 Part A item 6): vendored so the Quest no longer falls back to its own serif | https://github.com/productiontype/Newsreader via https://www.npmjs.com/package/@fontsource/newsreader (jsDelivr files `newsreader-latin-{400,700}-normal.woff2`, downloaded 29 Nov 2026 into the repo; never fetched at runtime) | SIL OFL 1.1 (`OFL-Newsreader.txt`; no Reserved Font Name) | credited by choice in ATTRIBUTIONS.md | unmodified |
| `OFL-Inter.txt`, `OFL-Roboto.txt`, `OFL-Newsreader.txt` | the licence texts, copied from the three npm packages' `LICENSE` files | as above | SIL OFL 1.1 | – | |
| `arimo-5.3.0-latin-400.woff2`, `arimo-5.3.0-latin-700.woff2` | Arimo (The Arimo Project Authors; Arial's metrics) as packaged by `@fontsource/arimo` 5.3.0, latin subset, weights 400 and 700. ⚑ S458 (UiB job 44 Part A item 1): 1997's window face, in MS Sans Serif's place | https://github.com/googlefonts/arimo via https://www.npmjs.com/package/@fontsource/arimo (`files/arimo-latin-{400,700}-normal.woff2`, downloaded 6 Dec 2026 into the repo; never fetched at runtime) | SIL OFL 1.1 (`OFL-Arimo.txt`; no Reserved Font Name) | credited by choice in ATTRIBUTIONS.md | unmodified |
| `tinos-5.3.0-latin-400.woff2`, `tinos-5.3.0-latin-700.woff2`, `tinos-5.3.0-latin-400-italic.woff2` | Tinos (The Tinos Project Authors; Times New Roman's metrics) as packaged by `@fontsource/tinos` 5.3.0, latin subset, 400, 700 and 400 italic. ⚑ S458: the 1997 and 2003 pages' default face, in Times New Roman's place | https://github.com/googlefonts/tinos via https://www.npmjs.com/package/@fontsource/tinos (`files/tinos-latin-{400,700}-normal.woff2`, `files/tinos-latin-400-italic.woff2`, downloaded 6 Dec 2026) | SIL OFL 1.1 (`OFL-Tinos.txt`; no Reserved Font Name) | credited by choice in ATTRIBUTIONS.md | unmodified |
| `dejavu-sans-2.37-latin-400.woff2`, `dejavu-sans-2.37-latin-700.woff2`, `dejavu-sans-condensed-2.37-latin-400.woff2`, `dejavu-sans-condensed-2.37-latin-700.woff2` | DejaVu Sans and DejaVu Sans Condensed 2.37 (the DejaVu fonts team, from Bitstream Vera), Book and Bold. ⚑ S458: the pages that set Verdana (1997 and 2003), and 2003's window face in Tahoma's place (Tahoma is Verdana's narrow sibling, as Condensed is DejaVu Sans's) | the TrueType files `DejaVuSans{,-Bold}.ttf` and `DejaVuSansCondensed{,-Bold}.ttf` of the npm package `dejavu-fonts-ttf` 2.37.3 (https://www.npmjs.com/package/dejavu-fonts-ttf; https://github.com/dejavu-fonts/dejavu-fonts), downloaded 6 Dec 2026 | Bitstream Vera Fonts licence, with the Arev fonts' and the DejaVu changes' (public domain) terms (`LICENSE-DejaVu.txt`, the package's `LICENSE`, whole) | credited by choice in ATTRIBUTIONS.md | Subset to Latin-1, general punctuation, arrows, box drawing, geometric shapes and a few symbols (pyftsubset, fontTools 4.69.1; kerning kept); WOFF2. The family names are unchanged and contain neither "Bitstream" nor "Vera", as the licence asks of a modified copy. |
| `OFL-Arimo.txt`, `OFL-Tinos.txt`, `LICENSE-DejaVu.txt` | the licence texts, copied from the packages' `LICENSE` files | as above | SIL OFL 1.1; Bitstream Vera | – | |

## THE TEACHING TAPES ON THE TVs — v4, 2026-11-15 (S392, UiB job 26 Part B; S390 before it)

The three teaching tapes v4 Part A made (S391) — 1997 "Understanding Your Roots", 2016 "Heartwood · Session Two: The Roots" (a DVD course), 2026 "HEDGE™" — each in two copies on one timeline: `room.mp4` for the rooms' TVs (`src/room/teachingTv.ts`; no margin and no captions burned in — the piece draws them live) and `web.mp4` for the era websites' Media tabs at the Close (the margin burned in as a lower strip, the captions burned in). Copied from Part A's `web/` folders by `tools/teaching-tapes-import.mjs`, which also writes `data/room/teaching_tapes.json` from each folder's data files. Every picture, voice and note in them is the project's own; the documents they teach from are listed in each folder's `sources.json` (archive locations, no person named). S390's `full.mp4` and `short.mp4` (job 25, v3) are retired from the build; v3 stays in `output/teaching-tapes/` as a research state.

| File | Source | License | Attribution needed | Notes |
|---|---|---|---|---|
| teaching/1997/room.mp4 | made for the project by Claude (Anthropic, Opus 5.5), ⚑ UiB job 28 Part A (S395, v6: two minutes, no pause, its subtitles and source line burned into the picture, 960×720), from UiB job 27 Part A (S393, v5), from v4 (UiB job 26 Part A, S391), from v3 (S389) and v2 (S387): script, drawing, animation, edit; music made in code for this tape by Claude (Anthropic, Opus 5.5), no samples; narrator and announcer build-time speech synthesis (Supertonic 3, stock voices) | project-original | no | in `public/assets/video/teaching/1997/`. Invented marks only (TriedPath Fellowship, Un-Walk). |
| teaching/2016/room.mp4 | made for the project by Claude (Anthropic, Opus 5.5), ⚑ UiB job 28 Part A (S395, v6: two minutes, no pause, its subtitles and source line burned into the picture, 960×720), from UiB job 27 Part A (S393, v5), from v4 (S391, job 26) and v3 (S389): script, drawing, animation, sound and edit; music made in code for this tape by Claude (Anthropic, Opus 5.5), no samples; voices build-time text to speech (Supertonic) | project-original | no | in `public/assets/video/teaching/2016/`; hands and silhouettes only, no faces. Invented marks only (Heartwood, GracePlatform). |
| teaching/2026/room.mp4 | made for the project by Claude (Anthropic, Opus 5.5), ⚑ UiB job 28 Part A (S395, v6: two minutes, no pause, its subtitles and source line burned into the picture, 960×720), from UiB job 27 Part A (S393, v5), from v4 (UiB job 26 Part A, S391), from v3 (S389): script, drawing, animation, sound and edit; music made in code for this tape by Claude (Anthropic, Opus 5.5), no samples; voices build-time text to speech (Supertonic) | project-original | no | in `public/assets/video/teaching/2026/`; drawn, never stock, no faces. Invented marks only (HEDGE™, Ask Hedge). |
| teaching/*/chapters.json · teaching/*/margin.json · teaching/*/sources.json · teaching/*/break.json · teaching/*/break_long.json · teaching/*/captions.vtt · teaching/*/screen_text.vtt · teaching/*/bar.json · teaching/*/references.json | written by Part A with each tape (the chapters and End of Part 1; the margin's lines and their sources; the documents and the music credit; the label and the break as text; ⚑ S394: the long break for the era site (v5); the captions; the large type as text; ⚑ S396 (v6): the [n] line as data and the numbered references with their notes, which the era site prints). ⚑ S394 (job 27 B6): web.mp4 is no longer shipped (the era sites play room.mp4 with the margin as page text); it stays in Part A's folders, on the pages and OneDrive | project-original | no | data, not media: read only by `tools/teaching-tapes-import.mjs` (into `data/room/teaching_tapes.json`) and kept beside the files they describe |
