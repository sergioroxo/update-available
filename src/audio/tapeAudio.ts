/**
 * The tape audio bus (R28-2b) — one ambient hiss loop + an optional per-
 * segment clip, both local bundled assets (public/assets/audio/, served the
 * same way public/assets/models/ already is — an asset-load, not a runtime
 * network call; see tools/check-invariants.mjs's forbidden-token list, which
 * this file never touches — just the plain <audio src> element.
 *
 * REGISTRY LAW (mirrors src/room/assets.ts's model manifest): a segment in
 * data/dialog/s1_tapes.json may name any future filename in its `audio`
 * field. Only names present in REGISTRY below are ever assigned to an
 * <audio> element's `src` — an unregistered name is simply never requested,
 * so a segment can safely reference a file that doesn't exist yet (it drops
 * in later by adding one line here + the file itself) with ZERO console
 * errors, ever. This is deliberately stricter than assets.ts's load-then-
 * fall-back-on-error pattern: audio has no visual fallback to catch a 404
 * ugly, so we simply never issue the request for an unknown name.
 */

import { track, channelOf, channelOfElement, fileGain, scaleFor, subscribeMix, type Channel } from './mix';   // ⚑ S248 — the one mixer: every element below is tracked, so master and channel sliders reach it

const AUDIO_BASE = 'assets/audio/';

/** Real bundled files, by the exact name a segment's `audio` field may use.
 *  Add a line here (and drop the file in public/assets/audio/) whenever a
 *  real recording lands — nothing else needs to change. */
/** S159 / W-G2 (his call: name every sound, always) — the frame listens: every clip that starts
 *  is announced by name, and app.ts turns the name into a caption in the strip. */
let onCue: ((name: string) => void) | null = null;
export function setCueListener(fn: ((name: string) => void) | null): void { onCue = fn; }
/** ⚑ S222 — a LIVE sound (Web Audio, no file: CLEAR's bell on Daniel's phone) names itself the same way, so the
 *  strip can caption it too (data/strings/captions.json). The caller announces only what is actually heard. */
export function announceCue(name: string): void { onCue?.(name); }

const REGISTRY: Record<string, string> = {
  'tape-hiss.mp3': `${AUDIO_BASE}tape-hiss.mp3`,
  // R28-2b-ii (Session 32): Sérgio's real tape-side recordings, degraded via
  // tools/degrade_audio.sh --tape97 (assets/audio/ keeps the pristine + the
  // degraded master together; only the degraded file is ever registered here
  // — SYSTEM audio stays clean, HUMAN/TAPE audio never runs undegraded).
  'family_design_solutions_tape97.mp3': `${AUDIO_BASE}family_design_solutions_tape97.mp3`, // Tape C track 1 (mixtape)
  'fold_my_hands_tape97.mp3': `${AUDIO_BASE}fold_my_hands_tape97.mp3`, // Tape A's prayer segment
  'lambyos_home_loop.mp3': `${AUDIO_BASE}lambyos_home_loop.mp3`, // S235 · LambyOS Home's ambient loop (his Suno generation, 20 s, loopable)
  'unwalk_loop_1997.mp3': `${AUDIO_BASE}unwalk_loop_1997.mp3`, // S151 · the Un-Walk's programme loop (tools/make_hymn.py)
  'grace_loop_2016.mp3': `${AUDIO_BASE}grace_loop_2016.mp3`, // S337 · GracePlatform's calm loop (tools/make_graceloop.py; his 9 Nov)
  'restorify_loop_2003.mp3': `${AUDIO_BASE}restorify_loop_2003.mp3`, // S339 · Restorify's CD-ROM menu loop, a GM bossa (tools/make_restorify_loop.py; T34)
  'fellowship_loop_1997.mp3': `${AUDIO_BASE}fellowship_loop_1997.mp3`, // S343 · the Fellowship Network's autoplaying MIDI (tools/make_fellowship_loop.py; T34)
  'familyform_loop_1997.mp3': `${AUDIO_BASE}familyform_loop_1997.mp3`, // S343 · the Family Form's music-box loop (tools/make_familyform_loop.py; T34)
  'rootcause_loop_1997.mp3': `${AUDIO_BASE}rootcause_loop_1997.mp3`, // S343 · Root Cause Digger's shareware tune (tools/make_rootcause_sounds.py; T35)
  'releasework_loop_1997.mp3': `${AUDIO_BASE}releasework_loop_1997.mp3`, // S351 · Release Work's guided-relaxation tape, no beat (tools/make_releasework_loop.py; T34)
  'rootcause_dig.mp3': `${AUDIO_BASE}rootcause_dig.mp3`, // S343 · Root Cause Digger (tools/make_rootcause_sounds.py; T35)
  'rootcause_pump.mp3': `${AUDIO_BASE}rootcause_pump.mp3`, // S343 · Root Cause Digger (tools/make_rootcause_sounds.py; T35)
  'rootcause_burst.mp3': `${AUDIO_BASE}rootcause_burst.mp3`, // S343 · Root Cause Digger (tools/make_rootcause_sounds.py; T35)
  'rootcause_applied.mp3': `${AUDIO_BASE}rootcause_applied.mp3`, // S343 · Root Cause Digger (tools/make_rootcause_sounds.py; T35)
  'rootcause_found.mp3': `${AUDIO_BASE}rootcause_found.mp3`, // S343 · Root Cause Digger (tools/make_rootcause_sounds.py; T35)
  'rootcause_report.mp3': `${AUDIO_BASE}rootcause_report.mp3`, // S343 · Root Cause Digger (tools/make_rootcause_sounds.py; T35)
  'floppysheep_song.mp3': `${AUDIO_BASE}floppysheep_song.mp3`, // S189 · his song, behind FloppySheep's ♪ (off until pressed)
  // S155 · the sound redo (tools/make_tones.sh, the S155 block)
  'diary_key.mp3': `${AUDIO_BASE}diary_key.mp3`,
  'diary_flag.mp3': `${AUDIO_BASE}diary_flag.mp3`,
  'diary_erase.mp3': `${AUDIO_BASE}diary_erase.mp3`,
  'passage_wind.mp3': `${AUDIO_BASE}passage_wind.mp3`,
  'passage_install.mp3': `${AUDIO_BASE}passage_install.mp3`, // S346 · the era change's music until S347 (tools/make_passage_install.py; T08) — kept for another moment, his 9 Nov
  // S347 · UiB job 6 — the era change's own music, one per change, and the morph's own sound layer (tools/make_era_change_audio.py)
  'passage_1997_2003.mp3': `${AUDIO_BASE}passage_1997_2003.mp3`,
  'passage_2003_2016.mp3': `${AUDIO_BASE}passage_2003_2016.mp3`,
  'passage_2016_2026.mp3': `${AUDIO_BASE}passage_2016_2026.mp3`,
  'passage_2016_2026_xr.mp3': `${AUDIO_BASE}passage_2016_2026_xr.mp3`,   // S357bg · the headset's longer flight
  'morph_1997_2003.mp3': `${AUDIO_BASE}morph_1997_2003.mp3`,
  'morph_2003_2016.mp3': `${AUDIO_BASE}morph_2003_2016.mp3`,
  'morph_2016_2026.mp3': `${AUDIO_BASE}morph_2016_2026.mp3`,
  'boot_2003.mp3': `${AUDIO_BASE}boot_2003.mp3`,
  'boot_2016.mp3': `${AUDIO_BASE}boot_2016.mp3`,
  'lambient_chime.mp3': `${AUDIO_BASE}lambient_chime.mp3`,
  'lamby_pop.mp3': `${AUDIO_BASE}lamby_pop.mp3`,
  'descent_score.mp3': `${AUDIO_BASE}descent_score.mp3`,
  'close_score.mp3': `${AUDIO_BASE}close_score.mp3`,
  'close_song.mp3': `${AUDIO_BASE}close_song.mp3`,   // S361 / H50 — the Close's song (tools/make_close_song.py)
  'clip_music.mp3': `${AUDIO_BASE}clip_music.mp3`,   // ⚑ S360 / clip (his 11 Nov: "music and a narrator") — THE GREAT BECOMING's bed, 50 s since S364; S370: 58 s, played once, an outro that resolves and fades (tools/make_clip_music.py)
  'clip_narr_0.mp3': `${AUDIO_BASE}clip_narr_0.mp3`,   // ⚑ S360 / clip — the system's narrator, card 0 (tools/tts/render.py, manifest clip_narr_0)
  'clip_narr_1.mp3': `${AUDIO_BASE}clip_narr_1.mp3`,   // ⚑ S360 / clip — the system's narrator, card 1 (tools/tts/render.py, manifest clip_narr_1)
  'clip_narr_2.mp3': `${AUDIO_BASE}clip_narr_2.mp3`,   // ⚑ S360 / clip — the system's narrator, card 2 (tools/tts/render.py, manifest clip_narr_2)
  'clip_narr_3.mp3': `${AUDIO_BASE}clip_narr_3.mp3`,   // ⚑ S364 / clip — the system's narrator, card 3: THE SIGNS (tools/tts/render.py, manifest clip_narr_3)
  'clip_narr_4.mp3': `${AUDIO_BASE}clip_narr_4.mp3`,   // ⚑ S364 / clip — the system's narrator, card 4: THE SIGNS (tools/tts/render.py, manifest clip_narr_4)
  'clip_narr_5.mp3': `${AUDIO_BASE}clip_narr_5.mp3`,   // ⚑ S364 / clip — the system's narrator, card 5: THE SIGNS (tools/tts/render.py, manifest clip_narr_5)
  'clip_narr_6.mp3': `${AUDIO_BASE}clip_narr_6.mp3`,   // ⚑ S360 / clip — the system's narrator, card 6 (S360's clip_narr_3, renamed by S364; manifest clip_narr_6)
  'clip_narr_7.mp3': `${AUDIO_BASE}clip_narr_7.mp3`,   // ⚑ S360 / clip — the system's narrator, card 7 (S360's clip_narr_4, renamed by S364; manifest clip_narr_7)
  'clip_narr_8.mp3': `${AUDIO_BASE}clip_narr_8.mp3`,   // ⚑ S360 / clip — the system's narrator, card 8 (S360's clip_narr_5, renamed by S364; manifest clip_narr_8)
  'clip_narr_9.mp3': `${AUDIO_BASE}clip_narr_9.mp3`,   // ⚑ S360 / clip — the system's narrator, card 9 (S360's clip_narr_6, renamed by S364; manifest clip_narr_9)
  'clip_narr_10.mp3': `${AUDIO_BASE}clip_narr_10.mp3`,   // ⚑ S370 / clip — the system's narrator, card 10: THE END SLATE, its call to action (manifest clip_narr_10)
  // ⚑ S362 / H37 — Restorify Media's two songs (tools/make_restorify_media_songs.py): the brand's opening theme, and the bed under Daniel's story
  'restorify_media_theme_2003.mp3': `${AUDIO_BASE}restorify_media_theme_2003.mp3`,
  'restorify_testimony_bed_2003.mp3': `${AUDIO_BASE}restorify_testimony_bed_2003.mp3`,
  // ⚑ S408 (UiB job 32 C) — 03-7 Restorify Media's calm loop (the theme is kept for a place he will choose) and 03-10 Caleb's
  //   teaser bed (no infomercial song, no hall tone); both tools/make_restorify_media_songs.py
  'restorify_media_calm_2003.mp3': `${AUDIO_BASE}restorify_media_calm_2003.mp3`,
  'restorify_teaser_bed_2003.mp3': `${AUDIO_BASE}restorify_teaser_bed_2003.mp3`,
  'startup_1997.mp3': `${AUDIO_BASE}startup_1997.mp3`,   // S156 · the 1997 OS's own chime (ours)
  // Tape B — SWAPPABLE CANDIDATE (Sérgio is producing alternate versions of
  // the broadcast jingle). Swap by generating a new degraded/wrapped file
  // with tools/degrade_audio.sh, adding ONE line here, and pointing
  // data/dialog/s1_tapes.json's tapeB segments at the new filename — nothing
  // else changes, same missing-file-safe registry pattern as everywhere else.
  'discover_the_new_you_tape97_radio.mp3': `${AUDIO_BASE}discover_the_new_you_tape97_radio.mp3`,
  // S51: Sérgio's real 1:54 song, the E2 NetVision infomercial's actual
  // soundtrack (data/dialog/s2_media.json's `audioTrack`, whose scene timings
  // ARE this file's line timings). Degraded with degrade_audio.sh's NEW
  // --tape03 preset and deliberately NOT --wrap'd — two corrections to the
  // `…_tape97_radio` entry above, which he heard and rejected for this spot:
  // the diegetic source is a VHS, not a broadcast (so no dial-tuning bursts,
  // which would also have shifted every caption by their 1.3s head offset),
  // and its hiss was "a bit too much" (--tape03's floor measures 10.4 dB
  // under --tape97's at matched program loudness). The `…_radio` file stays
  // registered — it is still correct for Tape B, the Era-1 '97 radio spot.
  'discover_the_new_you_infomercial_tape03.mp3': `${AUDIO_BASE}discover_the_new_you_infomercial_tape03.mp3`,
  // S46: build-time TTS (tools/tts/render.py, Supertonic) — Lamby's voice reading
  // its own death notice (S2R.5's PureMail apology). APPARATUS audio, so unlike
  // the tape entries above it never goes through degrade_audio.sh (that pass is
  // for HUMAN/TAPE audio only, per that script's own doctrine comment).
  'lamby_puremail_apology.mp3': `${AUDIO_BASE}lamby_puremail_apology.mp3`,   // S210 / PLATFORM-12: was a 2.7 MB WAV fetched mid-scene; the master is in assets/audio/
  // ⚑ TAPE A'S SPOKEN SIDE ONE — rendered 2026-08-21 (tools/tts/render.py,
  //   register: apparatus). Registering it is not a formality: the law above
  //   means an UNREGISTERED name is never requested, silently and with no
  //   console error — so a rendered file, correctly named in the data, would
  //   still have played nothing and looked exactly like the bug it was fixing.
  'tapeA_side_one_intro.mp3': `${AUDIO_BASE}tapeA_side_one_intro.mp3`,   // S210 / PLATFORM-12
  // ⚑ L, ERA 4's VOICE — 47 clips, rendered 2026-09-02 in ONE sitting
  //   (tools/tts/render.py, Supertonic F3, register: apparatus). Ten
  //   conversation units from data/dialog/s4_l.json and the fifteen offer
  //   lines that follow them from s4_offers.json — the same machine in the
  //   same conversation, so the same batch and the same voice style.
  //   ⚑ MP3, AND THE WAV IS THE ARCHIVE. render.py writes a lossless 44.1 kHz
  //   mono master and tools/tts/publish_mp3.sh encodes it at 96 kbps mono and
  //   moves the master to assets/audio/ — the same pristine/shipped split
  //   degrade_audio.sh already keeps. 23 MB became 2 MB, and every one of these
  //   is fetched ON DEMAND, mid-scene, while a caption is already on screen
  //   waiting for it: this is latency in the middle of a sentence, not download
  //   size at a loading screen.
  //   ⚑ AND THEY ARE LISTED ONE BY ONE ON PURPOSE. A prefix rule would have
  //   been shorter and would have given back exactly the 404s this law exists
  //   to prevent: an unregistered name is never requested, and that guarantee
  //   only holds while the registry names real files. Era 4 was silent for
  //   three sessions with every one of these correctly named in the data.
  // ⚑ S412 (UiB job 33 Part A; T97·H6, his 21 Nov "Yes") — the 2026 company's one voice, Act I (L): Kokoro-82M rendered by
  //   tools/tts/kokoro_lines.py from data/dialog/s4_acts.json (each line's measured `seconds` beside it there)
  'l_a1_hello.mp3': `${AUDIO_BASE}l_a1_hello.mp3`,
  // ⚑ S447 (UiB job 42 follow-up; his E6 of 30 Nov, "replace") — the same opening by the part of her day her screen woke in (clock26.ts
  //   `dayPart`): "Good afternoon, Maya.", "Good evening, Maya.", "You're up late, Maya." and the rest of the line word for word; the
  //   same tool, voice and speed as l_a1_hello (af_heart × 0.95), each `seconds` in s4_acts.json act1.b1.hello.at
  'l_a1_hello_afternoon.mp3': `${AUDIO_BASE}l_a1_hello_afternoon.mp3`,
  'l_a1_hello_evening.mp3': `${AUDIO_BASE}l_a1_hello_evening.mp3`,
  'l_a1_hello_late.mp3': `${AUDIO_BASE}l_a1_hello_late.mp3`,
  'l_a1_soften.mp3': `${AUDIO_BASE}l_a1_soften.mp3`,
  'l_a1_truth.mp3': `${AUDIO_BASE}l_a1_truth.mp3`,
  'l_a1_goodcall.mp3': `${AUDIO_BASE}l_a1_goodcall.mp3`,
  'l_a1_doors.mp3': `${AUDIO_BASE}l_a1_doors.mp3`,
  'l_a1_answer.mp3': `${AUDIO_BASE}l_a1_answer.mp3`,
  // ⚑ S413 (UiB job 33 Part B) — Act II: Second Thoughts in the same voice, slower (speed 0.82), the same switch
  'l_b5_here.mp3': `${AUDIO_BASE}l_b5_here.mp3`,
  'l_b7_made.mp3': `${AUDIO_BASE}l_b7_made.mp3`,
  'l_b8_hear.mp3': `${AUDIO_BASE}l_b8_hear.mp3`,
  'l_b8_found.mp3': `${AUDIO_BASE}l_b8_found.mp3`,
  // ⚑ S414 (UiB job 33 Part C) — Act III: Second Thoughts' "ready" (0.82); Shepherd in L's voice with no switch (0.88); L's
  //   stutter once Second Thoughts is removed (0.95)
  'l_b9_ready.mp3': `${AUDIO_BASE}l_b9_ready.mp3`,
  'l_b9_hello.mp3': `${AUDIO_BASE}l_b9_hello.mp3`,
  'l_b9_explore.mp3': `${AUDIO_BASE}l_b9_explore.mp3`,
  'l_b9_courage.mp3': `${AUDIO_BASE}l_b9_courage.mp3`,
  'l_b9_mum.mp3': `${AUDIO_BASE}l_b9_mum.mp3`,
  'l_b9_show.mp3': `${AUDIO_BASE}l_b9_show.mp3`,
  'l_b10_stay.mp3': `${AUDIO_BASE}l_b10_stay.mp3`,
  'l_b10_wait.mp3': `${AUDIO_BASE}l_b10_wait.mp3`,
  'l_b10_unavailable.mp3': `${AUDIO_BASE}l_b10_unavailable.mp3`,
  // ⚑ S415 (UiB job 33 Part D, beat 13) — L's last line, its voice slowing and breaking (tools/tts/s415_soon.py: the same Kokoro
  //   voice, each phrase rendered slower, the last running down); his words (close_message.json laptopLine)
  'l_b13_soon.mp3': `${AUDIO_BASE}l_b13_soon.mp3`,
  'l_u1a.mp3': `${AUDIO_BASE}l_u1a.mp3`,
  'l_u1b.mp3': `${AUDIO_BASE}l_u1b.mp3`,
  'l_u1r_ok.mp3': `${AUDIO_BASE}l_u1r_ok.mp3`,
  'l_u1r_who.mp3': `${AUDIO_BASE}l_u1r_who.mp3`,
  'l_u1r_silent.mp3': `${AUDIO_BASE}l_u1r_silent.mp3`,
  'l_u2a.mp3': `${AUDIO_BASE}l_u2a.mp3`,
  'l_u2b.mp3': `${AUDIO_BASE}l_u2b.mp3`,
  'l_u2c.mp3': `${AUDIO_BASE}l_u2c.mp3`,
  'l_u3a.mp3': `${AUDIO_BASE}l_u3a.mp3`,
  'l_u3b.mp3': `${AUDIO_BASE}l_u3b.mp3`,
  'l_u3c.mp3': `${AUDIO_BASE}l_u3c.mp3`,
  'l_u4a.mp3': `${AUDIO_BASE}l_u4a.mp3`,
  'l_u4r_correct.mp3': `${AUDIO_BASE}l_u4r_correct.mp3`,
  'l_u4r_why.mp3': `${AUDIO_BASE}l_u4r_why.mp3`,
  'l_u5a.mp3': `${AUDIO_BASE}l_u5a.mp3`,
  'l_u5r_absorb.mp3': `${AUDIO_BASE}l_u5r_absorb.mp3`,
  'l_u5r_bypass.mp3': `${AUDIO_BASE}l_u5r_bypass.mp3`,
  'l_u6a.mp3': `${AUDIO_BASE}l_u6a.mp3`,
  'l_u6r_correct.mp3': `${AUDIO_BASE}l_u6r_correct.mp3`,
  'l_u6r_notnow.mp3': `${AUDIO_BASE}l_u6r_notnow.mp3`,
  'l_u7a.mp3': `${AUDIO_BASE}l_u7a.mp3`,
  'l_u7r_sure.mp3': `${AUDIO_BASE}l_u7r_sure.mp3`,
  'l_u7r_tired.mp3': `${AUDIO_BASE}l_u7r_tired.mp3`,
  'l_u7r_care.mp3': `${AUDIO_BASE}l_u7r_care.mp3`,
  'l_u8a.mp3': `${AUDIO_BASE}l_u8a.mp3`,
  'l_u8r_maybe.mp3': `${AUDIO_BASE}l_u8r_maybe.mp3`,
  'l_u8r_notthat.mp3': `${AUDIO_BASE}l_u8r_notthat.mp3`,
  'l_u9a.mp3': `${AUDIO_BASE}l_u9a.mp3`,
  'l_u9r_showme.mp3': `${AUDIO_BASE}l_u9r_showme.mp3`,
  'l_u10a.mp3': `${AUDIO_BASE}l_u10a.mp3`,
  'l_u10r_correct.mp3': `${AUDIO_BASE}l_u10r_correct.mp3`,
  'l_u10r_handoff.mp3': `${AUDIO_BASE}l_u10r_handoff.mp3`,
  'l_m1a.mp3': `${AUDIO_BASE}l_m1a.mp3`,
  // ⚑ S121 — `l_m1b` and `l_p1r_name` are RENDERED AND REGISTERED BUT NO LONGER
  // ASKED FOR: their two lines were cut in the streamlining pass (the second
  // memory line, and the fifth name correction). Kept, not deleted — a
  // registered name nothing requests is inert, and if either line comes back
  // the clip is already here. The reverse is the one that bites (see this
  // file's own law: an UNregistered name is never requested and the silence
  // looks exactly like having rendered nothing).
  'l_m1b.mp3': `${AUDIO_BASE}l_m1b.mp3`,
  'l_m1u.mp3': `${AUDIO_BASE}l_m1u.mp3`,
  'l_m2a.mp3': `${AUDIO_BASE}l_m2a.mp3`,
  'l_m2b.mp3': `${AUDIO_BASE}l_m2b.mp3`,
  'l_m2u.mp3': `${AUDIO_BASE}l_m2u.mp3`,
  'l_w1a.mp3': `${AUDIO_BASE}l_w1a.mp3`,
  'l_w1b.mp3': `${AUDIO_BASE}l_w1b.mp3`,
  'l_c1a.mp3': `${AUDIO_BASE}l_c1a.mp3`,
  'l_c1b.mp3': `${AUDIO_BASE}l_c1b.mp3`,
  'l_c1c.mp3': `${AUDIO_BASE}l_c1c.mp3`,
  'l_p1a.mp3': `${AUDIO_BASE}l_p1a.mp3`,
  'l_p1b.mp3': `${AUDIO_BASE}l_p1b.mp3`,
  'l_p1r_yes.mp3': `${AUDIO_BASE}l_p1r_yes.mp3`,
  'l_p1r_name.mp3': `${AUDIO_BASE}l_p1r_name.mp3`,
  // ⚑ S103b — THE E2 BOOT JINGLE, MADE AND REGISTERED (2026-09-02). It was
  //   hooked and unmade for three sessions: `data/dialog/s2_lamby.json`'s
  //   `osBootTrack` has asked for this name since S60 and the registry law meant
  //   the request was simply never issued. It is a 6.5 s cut of Sérgio's own
  //   `Chase_The_Clouds` — the jingle the era already owns — so the BOOT is the
  //   mark's first appearance and the infomercial its second: the ear learns it
  //   before the mouth sells it. Three candidate cuts sit in
  //   `assets/audio/candidates/`; A ships and swapping is one `cp`.
  'lambyos_2003_boot.mp3': `${AUDIO_BASE}lambyos_2003_boot.mp3`,
  // ⚑ E2's AUDIO SPINE, both halves. The master plan has called the sweet/broken
  //   jingle pair that since Round 2 and neither had ever been in the repo: the
  //   file lived on Sérgio's disk and the collapse beat's "the jingle returns
  //   broken — slow, detuned, dying music box" had no audio hook at all. The
  //   broken one is a TREATMENT of the real file (pitch down ~3½ semitones,
  //   slowed, wobbled, band-limited, dying at 20 s) — the same instinct as the
  //   tape97/tape03 chains: degrade what is real rather than synthesize what is
  //   fake. `tools/make_tones.sh` holds the exact chain.
  'chase_the_clouds.mp3': `${AUDIO_BASE}chase_the_clouds.mp3`,
  'chase_the_clouds_broken.mp3': `${AUDIO_BASE}chase_the_clouds_broken.mp3`,
  /**
   * ⚑ THE SOUNDS THE PIECE MAKES ITSELF (2026-09-02, `tools/make_tones.sh`).
   *
   * Every one of these is a sine pair or filtered noise whose exact chain is in
   * that script. Nothing is sourced, so nothing needs a licence row, nothing can
   * be relicensed under us, and — the part that matters — **no real OS sound is
   * quoted.** Microsoft's chords and Apple's chime are copyrighted works, and an
   * "error ding" is exactly the sort of thing that gets lifted by accident.
   *
   * ⚑ REGISTERED AHEAD OF THEIR HOOKS, ON PURPOSE. Most of these have no caller
   * yet — the bus needs `setBed()` and the cascade needs a `playOnce` per window
   * (S109). Registering now means that session adds the CODE PATH and nothing
   * else, instead of adding a code path and then discovering that the files it
   * plays were never registered. That discovery has cost this project two
   * sessions already. A registered name with no caller is inert; an unregistered
   * name with a caller is a silence nobody can explain.
   */
  'post_beep_1997.mp3': `${AUDIO_BASE}post_beep_1997.mp3`,
  'err_ding_1997.mp3': `${AUDIO_BASE}err_ding_1997.mp3`,
  'chime_2003.mp3': `${AUDIO_BASE}chime_2003.mp3`,
  'alert_2003.mp3': `${AUDIO_BASE}alert_2003.mp3`,
  'ting_2016.mp3': `${AUDIO_BASE}ting_2016.mp3`,
  'tick_task.mp3': `${AUDIO_BASE}tick_task.mp3`,
  'ready_e4.mp3': `${AUDIO_BASE}ready_e4.mp3`,
  'set_down_e4.mp3': `${AUDIO_BASE}set_down_e4.mp3`,
  // the four floors and the building between them (D-4, D-7)
  'bed_1997.mp3': `${AUDIO_BASE}bed_1997.mp3`,
  'bed_2003.mp3': `${AUDIO_BASE}bed_2003.mp3`,
  'bed_2016.mp3': `${AUDIO_BASE}bed_2016.mp3`,
  'bed_2026.mp3': `${AUDIO_BASE}bed_2026.mp3`,
  /**
   * ⚑ THE ROOM, DELIVERED (2026-09-12). `s4_ball.json`'s `room` block has named
   * these two files since S79 and they were the only two the piece referenced
   * and did not have — the thing holding check-spec's AUDIO_BASELINE at 2.
   * Sérgio's own generations, same day, to the prompt in
   * `docs/reinterp/ERA4_DRAFTS_2026-09-12.md` §3: "Community Hall House Jam"
   * (the landing — the room from inside, 122 BPM, no melody, no voice) and
   * "Through the Wall" (the same groove through a closed door). Instrumental
   * both: no voice, no lyrics, nothing of anybody's ball. Provenance in
   * assets/LICENSES.md.
   */
  'ball_room_landing.mp3': `${AUDIO_BASE}ball_room_landing.mp3`,
  'ball_room_bed.mp3': `${AUDIO_BASE}ball_room_bed.mp3`,
  'transjesus_song.mp3': `${AUDIO_BASE}transjesus_song.mp3`,   // 11 Nov — the stream's music (tools/make_transjesus_song.py; his choice over the old pair)
  'passage_building.mp3': `${AUDIO_BASE}passage_building.mp3`,
  /**
   * ⚑ SÉRGIO'S OWN SOURCING PASS (2026-09-02) — first tranche, 13 of 60.
   *
   * He listened through Freesound and sent a list with an intended beat against
   * each one. **60 of the 61 are CC0**, which is close to unheard-of for a list
   * that size and means this section carries no attribution debt at all; the one
   * that was not (a CC-BY-NC startup sound) is recorded as rejected in
   * `data/audio/sound_candidates.tsv` rather than quietly dropped, so nobody
   * re-adds it in six months.
   *
   * ⚑ EVERY ONE IS TRIMMED AND RE-LEVELLED, and that is not fussiness. Measured:
   * most of these files are mostly silence (a 5.0 s "alert" with 1.08 s of sound
   * in it; a chalice that does not begin until 0.63 s), several PEAK ABOVE
   * 0 dBFS, and untrimmed they range over 30 dB — so dropped in as-is, half would
   * be inaudible under a room tone and half would be the loudest thing in the
   * piece. `data/audio/ingest.tsv` holds the trim window and target level for
   * each, and `tools/ingest_sounds.sh` applies them; every master now peaks at or
   * below -3 dBFS.
   *
   * ⚑ PROVISIONAL, and the reason is worth keeping: a Freesound API token gives
   * only the lossy ~128 kbps preview. These are cut from previews. When the
   * originals are downloaded to `.originals/<id>.<ext>` the same script and the
   * same manifest produce the shipping masters — one command, no re-decisions.
   */
  'err_cascade_1997.mp3': `${AUDIO_BASE}err_cascade_1997.mp3`,
  'boot_1997_machine.mp3': `${AUDIO_BASE}boot_1997_machine.mp3`,
  'notify_2003.mp3': `${AUDIO_BASE}notify_2003.mp3`,
  'glitch_e2.mp3': `${AUDIO_BASE}glitch_e2.mp3`,
  'login_2016.mp3': `${AUDIO_BASE}login_2016.mp3`,
  'phone_msg_2016.mp3': `${AUDIO_BASE}phone_msg_2016.mp3`,
  'phone_ping_2016.mp3': `${AUDIO_BASE}phone_ping_2016.mp3`,
  'click_floppysheep.mp3': `${AUDIO_BASE}click_floppysheep.mp3`,
  'fail_floppysheep.mp3': `${AUDIO_BASE}fail_floppysheep.mp3`,
  'ui_press.mp3': `${AUDIO_BASE}ui_press.mp3`,
  'ui_refuse.mp3': `${AUDIO_BASE}ui_refuse.mp3`,
  'l_arrives_2026.mp3': `${AUDIO_BASE}l_arrives_2026.mp3`,
  'glitch_e4_end.mp3': `${AUDIO_BASE}glitch_e4_end.mp3`,
  // ⚑ S214 — from the sound review (~/Pc_Simulation/Sound_Proposals_2026-10-03, tools/sound/), his ear 2026-10-04: "mostly okay"
  'commons_lamps_rise.mp3': `${AUDIO_BASE}commons_lamps_rise.mp3`,
  'commons_her_lantern.mp3': `${AUDIO_BASE}commons_her_lantern.mp3`,
  'lamby_dispersal_2003.mp3': `${AUDIO_BASE}lamby_dispersal_2003.mp3`,
  'noa_video_room_tone_2016.mp3': `${AUDIO_BASE}noa_video_room_tone_2016.mp3`,   // S216: flat room tone under Noa's video (his ear)
  'testimony_hall_tone_2003.mp3': `${AUDIO_BASE}testimony_hall_tone_2003.mp3`,   // W1-D10: the shoot's hall, empty — the ROOM_TONE file, and under the takes
  // ⚑ 2026-09-13 — THE SECOND ACT'S SOUNDS (tools/make_tones.sh, "ERA 4, THE
  //   SECOND ACT"): synthesized, ours, no voice. The system's register is
  //   sines that resolve; the room's is warmer and a third apart.
  'type_2026.mp3': `${AUDIO_BASE}type_2026.mp3`,             // the search finished for her
  'agent_2026.mp3': `${AUDIO_BASE}agent_2026.mp3`,           // Second Thoughts online
  'step_done_2026.mp3': `${AUDIO_BASE}step_done_2026.mp3`,   // a step ticked for her
  'restore_2026.mp3': `${AUDIO_BASE}restore_2026.mp3`,       // the Restoration working
  'wear_2026.mp3': `${AUDIO_BASE}wear_2026.mp3`,             // the device going on
  'session_breath.mp3': `${AUDIO_BASE}session_breath.mp3`,   // grounding — loops
  'playback_hiss.mp3': `${AUDIO_BASE}playback_hiss.mp3`,     // a recording with nobody in it
  'card_junie.mp3': `${AUDIO_BASE}card_junie.mp3`,           // the room's register
  'filter_deny.mp3': `${AUDIO_BASE}filter_deny.mp3`,         // each label the filter fails
  'reconnect_2026.mp3': `${AUDIO_BASE}reconnect_2026.mp3`,   // the intrusion — loops until refused
  'terminate_2026.mp3': `${AUDIO_BASE}terminate_2026.mp3`,   // SESSION TERMINATED
  'static_2026.mp3': `${AUDIO_BASE}static_2026.mp3`,         // the bands on both screens
  'power_down_2026.mp3': `${AUDIO_BASE}power_down_2026.mp3`, // both screens off
  'close_sky_bed.mp3': `${AUDIO_BASE}close_sky_bed.mp3`,     // the Close's sky, under everything
  // ⚑ S141 — ERAS 1–3 AND THE UPDATES (tools/make_tones.sh, same section)
  'dialup_1997.mp3': `${AUDIO_BASE}dialup_1997.mp3`,         // the IRC connecting — the era's sound, finally
  'key_1997.mp3': `${AUDIO_BASE}key_1997.mp3`,               // a 1997 press: the PC speaker's click
  'irc_1997.mp3': `${AUDIO_BASE}irc_1997.mp3`,               // a line arriving in the channel
  'irc_join.mp3': `${AUDIO_BASE}irc_join.mp3`,               // S339 · he joins the channel: a rising two-note blip (tools/make_irc_tones.py; T50)
  'irc_dm.mp3': `${AUDIO_BASE}irc_dm.mp3`,                   // S339 · a private message arrives: a brighter, insistent chime (tools/make_irc_tones.py; T50)
  // ⚑ S406 (UiB job 32 Part A, H5; his headset run of 20 Nov) — tools/make_s406_sounds.py, synthesized, ours
  'press_1997.mp3': `${AUDIO_BASE}press_1997.mp3`,           // 1997's one press sound: Daniel's mouse, on every press on its glass
  'press_2003.mp3': `${AUDIO_BASE}press_2003.mp3`,           // S411: 2003's one press sound — the optical mouse of 2003, quieter
  'irc_pop_1997.mp3': `${AUDIO_BASE}irc_pop_1997.mp3`,       // a line from the room appearing in the channel (soft, rate-limited)
  'net_try_2003.mp3': `${AUDIO_BASE}net_try_2003.mp3`,       // "Contacting your accountability network…": each call placed
  'net_fail_2003.mp3': `${AUDIO_BASE}net_fail_2003.mp3`,     // …and each one failing (alert_2003 turned down)
  'floppy_1997.mp3': `${AUDIO_BASE}floppy_1997.mp3`,         // the Starter Kit going in, the drive reading
  'install_work.mp3': `${AUDIO_BASE}install_work.mp3`,       // every update: the machine working — loops
  'restart_dark.mp3': `${AUDIO_BASE}restart_dark.mp3`,       // every update: Restarting…
  // ⚑ S143 — THE SONG CALEB SENDS (s2_caleb.json `c05s`). A synthesized STAND-IN
  //   (tools/make_tones.sh: four chords, a drum machine, tape hiss — no voice)
  //   until Sérgio's generation replaces the file under the same name (drafts
  //   doc §4). Registered, so the line, the song and the cut are all live.
  'caleb_last_night_2003.mp3': `${AUDIO_BASE}caleb_last_night_2003.mp3`,
  // ⚑ S144 — the stamp: a filing, heard (app.ts watches the record grow)
  'stamp_witness.mp3': `${AUDIO_BASE}stamp_witness.mp3`
};

const HISS_FILE = 'tape-hiss.mp3';

/**
 * R28-2b-ii (Session 32): Sérgio's live-playtest note — "the tape hiss is too
 * loud." Two gains, not one: the bed is a genuinely quiet floor (~-18dB, well
 * under any real clip) when nothing else is playing (ambient room presence
 * for tapes with no recording yet, e.g. Tape A's welcome/instruction
 * segments), and it DUCKS even further whenever a real degraded clip is
 * playing — the clip's own file already carries its own hiss floor mixed in
 * by tools/degrade_audio.sh's --tape97 preset, so a full-strength LIVE hiss
 * bed on top of that would double it. Ducking (not stopping) keeps the room
 * tone continuous under a clip rather than cutting in/out.
 */
const HISS_VOLUME_IDLE = 0.12; // no clip playing — the ambient floor
const HISS_VOLUME_DUCKED = 0.03; // a real clip is playing — nearly inaudible, avoids doubling the clip's own baked-in hiss

export function isAudioAvailable(name: string | null | undefined): boolean {
  return !!name && name in REGISTRY;
}

/** The live bus, if one has been constructed. src/engine/app.ts owns
 *  construction and drives it every frame; this module-scope handle exists
 *  ONLY for releaseBus() below. Safe because this file's whole model is
 *  already "there is only ever one bus" (see TapeAudioBus's own doc). */
let liveBus: TapeAudioBus | null = null;

/**
 * Put the bus down — stop the named clip AND the hiss bed — for a desktop app
 * that owns the bus for exactly as long as its window is open.
 *
 * WHY THIS EXISTS (S51): src/engine/app.ts's syncNetvisionAudio() opens with
 * `if (!os.netvision || !tapeAudio) return;`, and os.ts nulls that reference the
 * instant the player closes — so the sync's own `tapeAudio.stop()` branch is
 * unreachable. Nobody noticed while `audioTrack` named a file that did not
 * exist and the clip slot was always silent. Now that a real 1:54 song is
 * registered it is audible: skipping the video at 15s left the jingle singing
 * over the desktop for another minute and a half (verified in-build, which is
 * how this was found). The tidiest fix is one line in that sync function, but
 * app.ts belongs to another session this round — so the app that owns the clip
 * releases it itself. Harmless if the app.ts fix later lands: stopping an
 * already-stopped bus is a no-op, and `stop()` is idempotent.
 */
export function releaseBus(): void {
  liveBus?.stop();
}

/**
 * One bus per boombox (there is only ever one in the room): a looping hiss
 * bed plus at most one named clip layered on top. Respects a global mute and
 * the game's Esc/pause (paused audio literally pauses, it does not keep
 * playing silently — same "the frame never plays" spirit).
 */
export class TapeAudioBus {
  private hiss: HTMLAudioElement | null = null;
  private clip: HTMLAudioElement | null = null;
  private muted = false;
  private wantPlaying = false; // the bus's own intent, independent of game-pause
  private gamePaused = false; // last-known state, so a per-frame caller never spams play()/pause()

  constructor() {
    liveBus = this; // see releaseBus() — one bus, and a closing app must be able to put it down
  }

  private ensureHiss(): HTMLAudioElement {
    if (!this.hiss) {
      this.hiss = track(new Audio(REGISTRY[HISS_FILE]), HISS_FILE);   // S248: the tape bus's hiss rides the VOICES & TAPES channel
      this.hiss.loop = true;
      this.hiss.muted = this.muted;
      this.hiss.volume = HISS_VOLUME_IDLE;
    }
    return this.hiss;
  }

  /** ⚑ S208 — is the bus meant to be playing (a tape, the ad's song)? The screensavers wait for silence. */
  isPlaying(): boolean { return this.wantPlaying; }

  /** start the ambient hiss (+ a named clip, if that file is registered) */
  start(clipName?: string | null): void {
    this.wantPlaying = true;
    const h = this.ensureHiss();
    h.muted = this.muted;
    h.currentTime = h.currentTime || 0;
    h.play().catch(() => { /* autoplay policy or a headless harness — never a thrown error */ });
    this.setClip(clipName);
  }

  /** swap (or clear) the named clip without touching the hiss bed's playback
   *  (only its gain — see HISS_VOLUME_IDLE/DUCKED above). */
  setClip(clipName?: string | null): void {
    if (this.clip) { this.clip.pause(); this.clip = null; }
    const playingRealClip = this.wantPlaying && isAudioAvailable(clipName);
    if (this.hiss) this.hiss.volume = playingRealClip ? HISS_VOLUME_DUCKED : HISS_VOLUME_IDLE;
    if (!playingRealClip) return;
    const url = REGISTRY[clipName as string];
    this.clip = track(new Audio(url), clipName as string);   // S248: the clip's channel follows its name (a tape's song is MUSIC, a spoken line is VOICES)
    this.clip.muted = this.muted;
    this.clip.play().catch(() => { /* see start() */ });
  }

  stop(): void {
    this.wantPlaying = false;
    this.hiss?.pause();
    this.clip?.pause();
    this.clip = null;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.hiss) this.hiss.muted = muted;
    if (this.clip) this.clip.muted = muted;
  }

  get isMuted(): boolean {
    return this.muted;
  }

  /** the game's Esc/pause: suspend playback without losing `wantPlaying`/
   *  position. Called every frame by the caller — a no-op unless either the
   *  pause state or the playing intent actually changed, so a healthy
   *  playing tape never gets a redundant play() call 60 times a second. */
  setGamePaused(paused: boolean): void {
    if (paused === this.gamePaused) return;
    this.gamePaused = paused;
    if (!this.wantPlaying) return;
    if (paused) {
      this.hiss?.pause();
      this.clip?.pause();
    } else {
      this.hiss?.play().catch(() => { /* see start() */ });
      this.clip?.play().catch(() => { /* see start() */ });
    }
  }
}

/**
 * ⚑ S109 — THE ROOM BED. One looping sound under everything, per era, crossfaded.
 *
 * ⚑ WHY IT IS NOT THE BOOMBOX'S HISS. `TapeAudioBus` is a PROP: Daniel's tape
 * player, in Room 1, with a hiss that belongs to a cassette and ducks under a
 * clip because that clip has its own hiss baked in. This is a different object —
 * the ROOM, in every era, whether or not anything is playing. Layering the two
 * concepts onto one class would have made the boombox's rules (ducking, clip
 * slots, `releaseBus`) apply to a building's ventilation, which is nonsense.
 *
 * ⚑ WHY A CROSSFADE AND NOT A SWAP. The eras are not cuts, they are journeys:
 * 21 s, 29.5 s and 42.5 s of camera travel between rooms, which review round 1
 * measured as the longest dead air in the piece. The passage plays the BUILDING
 * (`passage_building`) — the same in every era, because the building never
 * changed, only the tenants did — and the destination's bed arrives underneath
 * it. That is the three-rooms-that-age thesis, heard rather than argued.
 *
 * ⚑ TWO ELEMENTS, PING-PONGED. A single element cannot crossfade with itself.
 * The outgoing one is paused only once it is silent, so a bed swap never clicks.
 *
 * ⚑ AND IT OBEYS THE SAME TWO LAWS THE BUS DOES: a global mute, and the game's
 * Esc/pause — paused audio actually pauses rather than playing silently behind
 * the menu, which is "the frame never plays" in the one place it would be
 * easiest to cheat.
 */
class RoomBed {
  private a: HTMLAudioElement | null = null;
  private b: HTMLAudioElement | null = null;
  private useA = true;
  private name: string | null = null;
  private target = 0;          // the level the incoming bed is heading for
  private fade = 0;            // seconds remaining in the crossfade
  private fadeSeconds = 2.5;
  private muted = false;
  private paused = false;
  /** ⚑ S448 — held by a film or a track in the site viewer (one sound at a time): paused where it is, never restarted */
  private held = false;

  /** the bed's own quiet level — the floor the whole mix sits on. Deliberately
   *  the hiss bed's number: this is ambient presence, never a voice. */
  private static readonly LEVEL = 0.12;
  /** ⚑ S214 (his, 2026-10-04: the level policy — "you do that"). The one 0.12 cap sat on top of each
   *  file's own level, so the era beds (mastered at −34 LUFS as the floor) played near −53 LUFS, the
   *  Close's score near −45, and the Commons' music near −31: 25–35 dB under the one-shots instead of
   *  the intended 10–14 (the sound review's measurements). Each bed now has its own level, chosen to put
   *  it back where make_tones.sh meant it; LEVEL stays for anything unnamed. Tune by ear. */
  private static readonly LEVELS: Record<string, number> = {
    'bed_1997.mp3': 0.5, 'bed_2003.mp3': 0.22, 'bed_2016.mp3': 0.5, 'bed_2026.mp3': 0.5,
    'passage_wind.mp3': 0.5, 'passage_building.mp3': 0.5, 'passage_install.mp3': 0.5,
    // S347: the era change's music sits UNDER the morph's own sounds (a one-shot at 1.0) — his "so the two balance"
    'passage_1997_2003.mp3': 0.42, 'passage_2003_2016.mp3': 0.42, 'passage_2016_2026.mp3': 0.42, 'passage_2016_2026_xr.mp3': 0.42,
    'close_score.mp3': 0.55,
    // S361 / H50 (his: "the music for the Close is missing") — the Close's song, ~4 dB over the era change's music: it is alone there
    'close_song.mp3': 0.7,
    'ball_room_bed.mp3': 0.35, 'ball_room_landing.mp3': 0.35, 'transjesus_song.mp3': 0.35
  };
  private level = RoomBed.LEVEL;   // the level of the bed that is live now
  private dyingLevel = RoomBed.LEVEL;   // and of the one fading out

  private get live(): HTMLAudioElement | null { return this.useA ? this.a : this.b; }
  private get dying(): HTMLAudioElement | null { return this.useA ? this.b : this.a; }

  /** which bed is playing, or null — read by probes and by `check-spec`'s C12 */
  get current(): string | null { return this.name; }

  /**
   * Ask for a bed by name. Unregistered names are simply never requested — the
   * registry law — so a bed that has not been made yet is silence and not a 404.
   * Asking for the bed that is already playing does nothing at all.
   */
  set(name: string | null, crossfadeSeconds = 2.5): void {
    if (name === this.name) return;
    if (name !== null && !isAudioAvailable(name)) {
      // ⚑ not an error, and not silent-with-a-shrug either: the name is recorded
      //   so `current` tells the truth about what the piece ASKED for, while the
      //   audio stays silent. The two questions "is there a bed here?" and "did
      //   somebody make it?" must not collapse into one answer.
      this.name = name;
      this.stopAll();
      return;
    }
    this.name = name;
    if (name) onCue?.(name);
    this.fadeSeconds = Math.max(0.01, crossfadeSeconds);
    this.fade = this.fadeSeconds;
    // whatever was live becomes the dying one; the incoming takes the other slot
    this.useA = !this.useA;
    /**
     * ⚑ AN INTERRUPTED CROSSFADE MUST NOT ORPHAN AN ELEMENT, and it did.
     *
     * Two `set()` calls land back to back at every era change — the relocation
     * asks for the building, then the arrival asks for the destination's bed —
     * so the second swap reaches this line while the first is still fading. With
     * only a slot reassignment here, whatever was still dying in that slot was
     * dropped on the floor: still playing, still looping, unreachable and
     * unstoppable. Measured before this fix: **three beds alive at once by Era 4**,
     * including two copies of the building. A room bed that accumulates is worse
     * than no room bed, because it is a mix nobody chose that gets thicker the
     * longer you play.
     */
    const occupant = this.useA ? this.a : this.b;
    occupant?.pause();
    const incoming = name === null ? null : track(new Audio(REGISTRY[name]), name);   // S248: ROOM, or MUSIC for the scores and the ball's music
    if (this.useA) this.a = incoming; else this.b = incoming;
    if (incoming) {
      incoming.loop = true;
      incoming.muted = this.muted;
      incoming.volume = 0;
      if (!this.paused && !this.held) incoming.play().catch(() => { /* autoplay policy or a headless harness */ });
    }
    this.dyingLevel = this.level;
    this.level = name ? (RoomBed.LEVELS[name] ?? RoomBed.LEVEL) : 0;
    this.target = incoming ? this.level : 0;
  }

  /**
   * ⚑ S227 — THE DUCK (COMMONS_STREAMLINE_2026-10-10.md §4, his W1-F3 "too noisy"): while a system sound plays
   * over the room's music, the music steps down by `db` for `seconds` (extended, never stacked, by a second
   * call), easing over a quarter of a second either way. One music, one system sound at most, and the system
   * sound is heard over the room without the room ever stopping.
   */
  duck(db: number, seconds: number): void {
    this.duckWant = Math.min(1, Math.pow(10, db / 20));
    this.duckLeft = Math.max(this.duckLeft, seconds);
  }
  private duckWant = 1;
  private duckLeft = 0;
  private duckGain = 1;

  /** driven from the engine's own frame loop, like everything else here */
  update(dt: number): void {
    if (this.duckLeft > 0) { this.duckLeft = Math.max(0, this.duckLeft - dt); if (this.duckLeft === 0) this.duckWant = 1; }
    const g0 = this.duckGain;
    const step = dt / 0.25;
    this.duckGain = this.duckGain < this.duckWant ? Math.min(this.duckWant, this.duckGain + step) : Math.max(this.duckWant, this.duckGain - step);
    if (this.fade <= 0) {
      if (this.duckGain !== g0 && this.live) this.live.volume = this.target * this.duckGain;
      return;
    }
    this.fade = Math.max(0, this.fade - dt);
    const k = 1 - this.fade / this.fadeSeconds;   // 0 → 1 across the crossfade
    if (this.live) this.live.volume = this.target * k * this.duckGain;
    if (this.dying) {
      this.dying.volume = this.dyingLevel * (1 - k) * this.duckGain;
      // ⚑ paused only once it is actually silent, or the swap clicks
      if (this.fade === 0) { this.dying.pause(); if (this.useA) this.b = null; else this.a = null; }
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.a) this.a.muted = muted;
    if (this.b) this.b.muted = muted;
  }

  setGamePaused(paused: boolean): void {
    if (paused === this.paused) return;
    this.paused = paused;
    for (const el of [this.a, this.b]) {
      if (!el) continue;
      if (paused) el.pause();
      else if (!this.held) el.play().catch(() => { /* see set() */ });
    }
  }

  /**
   * ⚑ S448 (UiB job 43 Part B, item 1; his headset run of 28 Nov at the Close: "If I'm playing a video it should pause the
   * sound") — ONE SOUND AT A TIME. While a film or a track plays in the site viewer (the Close's sites, the menu's), the bed
   * (at the Close, its song) is PAUSED, not faded and not stopped: the element keeps its place, and when the film or the
   * track stops, ends or is paused, the bed plays on from the second it was held at. app.ts asks once a frame.
   */
  setHeld(held: boolean): void {
    if (held === this.held) return;
    this.held = held;
    if (this.paused) return;   // the menu's pause holds it already; its resume asks `held` (setGamePaused)
    for (const el of [this.a, this.b]) {
      if (!el) continue;
      if (held) el.pause();
      else el.play().catch(() => { /* see set() */ });
    }
  }
  /** review: is the bed held, and where is the live one (s)? */
  get holding(): boolean { return this.held; }
  get position(): number | null { const el = this.live; return el ? el.currentTime : null; }
  get sounding(): boolean { const el = this.live; return !!el && !el.paused; }

  /**
   * ⚑ S436 (UiB job 41 B15; his 2026 in the headset, 28 Nov: "the audio from the room just appeared" when the menu closed) — A BED THE
   * BROWSER REFUSED PLAYS AT THE NEXT PRESS. A bed asked for before any gesture (a review route's era, loaded straight into its room, as
   * his `?era=4` was) is refused by the autoplay policy and stays silent; nothing asked again until the game menu's resume played it.
   * The next press (a click on the page, Enter VR's own, a trigger or grip in the headset) plays the live bed if it is not playing.
   */
  retry(): void {
    if (this.paused || this.held) return;
    const el = this.live;
    if (el && el.paused) el.play().catch(() => { /* still no gesture: the next press tries again */ });
  }

  private stopAll(): void {
    this.a?.pause(); this.b?.pause();
    this.a = null; this.b = null;
    this.fade = 0; this.target = 0;
  }
}

/** the one room bed — there is only ever one room being stood in */
export const roomBed = new RoomBed();

/**
 * One-shot playback for a single named clip, outside any boombox bus — e.g.
 * a "read aloud" button (S46: data/dialog/s2_caleb.json's `pureMail.readAloudTrack`
 * hook). Same missing-file-safe pattern as everywhere else in this module: an
 * unregistered name is simply never requested, never thrown, never logged.
 */
export function playOnce(name: string | null | undefined): HTMLAudioElement | null {
  if (!isAudioAvailable(name)) return null;
  onCue?.(name as string);
  const audio = track(new Audio(REGISTRY[name as string]), name as string);   // S248: channel + baseline gain by name
  audio.muted = oneShotsMuted;
  liveOneShots.add(audio);
  const forget = (): void => { liveOneShots.delete(audio); };
  audio.addEventListener('ended', forget);
  audio.addEventListener('error', forget);
  audio.play().catch(() => { /* autoplay policy or a headless harness — never a thrown error */ });
  return audio;
}

/**
 * ⚑ S245 — a media element the caller built itself (the opening advert, a <video>) joins the one-shot set, so the
 * frame's one mute, the game menu's hold and the idle cycle's mute reach it exactly as they reach a `playOnce` clip.
 * It leaves the set when it ends or errors, or when `stopClip` puts it down. The caller still owns play().
 */
export function adoptOneShot(el: HTMLMediaElement, name: string | null = null, channel?: Channel): void {
  track(el, name, channel);   // S248: the advert film is its own FILM channel (src/audio/channels.json)
  el.muted = oneShotsMuted;
  liveOneShots.add(el);
  const forget = (): void => { liveOneShots.delete(el); };
  el.addEventListener('ended', forget);
  el.addEventListener('error', forget);
}

/**
 * ⚑ THE MUTE BUTTON DID NOT REACH THE ONE-SHOTS, and S116 is what made that
 * visible rather than theoretical.
 *
 * `app.ts`'s mute handler says "one mute, every source" and walks `tapeAudio`
 * and `roomBed` — but `playOnce` hands back a bare element that nothing tracks,
 * so every clip started through it kept playing at full level through a mute.
 * With a 6.5 s boot sting nobody would ever catch it. The E2 boot is now a
 * **30.77 s** track, L's units are seconds each and the ball's landing is
 * longer still, so "mute" could mean "the loudest thing on screen carries on
 * for half a minute". A control the frame advertises and does not honour is the
 * same class of fault as a control the piece publishes and does not wire.
 *
 * The set holds only what is actually playing: elements remove themselves on
 * `ended` and on `error`, so nothing accumulates across a session.
 */
const liveOneShots = new Set<HTMLMediaElement>();
let oneShotsMuted = false;

/** ⚑ 2026-09-13: a one-shot that LOOPS until its owner stops it — the session's
 *  breathing, the intrusion's reconnect. Same registry law, same mute set. */
export function playLoop(name: string | null | undefined): HTMLAudioElement | null {
  const a = playOnce(name);
  if (a) a.loop = true;
  return a;
}
/** stop a loop (or any one-shot) cleanly; safe on null */
export function stopClip(a: HTMLMediaElement | null): void {
  if (!a) return;
  a.loop = false;
  a.pause();
  liveOneShots.delete(a);
}

/** ⚑ S208 — is anything audible playing: a tape or the ad on the bus, or any one-shot or loop (a song, a jingle,
 *  a read-aloud, the ball)? The room's ambient bed does not count. The screensavers come on only in silence. */
export function anythingPlaying(except: HTMLMediaElement | GaplessLoop | null = null): boolean {
  if (liveBus?.isPlaying()) return true;
  for (const a of liveOneShots) if (a !== except && !a.paused && !a.ended) return true;   // S337: a programme's own bed loop may be excepted
  for (const l of liveLoops) if (l !== except && l.sounding) return true;   // ⚑ S429: a Web Audio loop is a sound playing too
  return false;
}
/** ⚑ S429 (UiB job 38 D) — a sound of its own is playing, under which a programme's music lowers: a tape on the bus, or any clip that
 *  is not an effect (a song, a film's sound, a room tone under a video, a voice). Presses, pings, chimes and ticks do not count. */
export function otherSoundPlaying(except: GaplessLoop | null = null): boolean {
  if (liveBus?.isPlaying()) return true;
  for (const a of liveOneShots) if (!a.paused && !a.ended && (channelOfElement(a) ?? 'effects') !== 'effects') return true;
  for (const l of liveLoops) if (l !== except && l.sounding) return true;
  return false;
}

/** ⚑ S208 / A1 — the game menu holds every one-shot too (L's voice, the songs, the jingle, the ball): pause what is
 *  playing, and resume exactly those on close — a clip that had ended stays ended */
const heldOneShots = new Set<HTMLMediaElement>();
export function setOneShotsPaused(paused: boolean): void {
  for (const l of liveLoops) l.hold(paused);   // ⚑ S429: the menu holds a Web Audio loop where it is, and lets it go on from there
  if (paused) {
    for (const a of liveOneShots) if (!a.paused && !a.ended) { a.pause(); heldOneShots.add(a); }
  } else {
    for (const a of heldOneShots) a.play().catch(() => { /* autoplay policy or a headless harness */ });
    heldOneShots.clear();
  }
}

/** A frame navigation cut ends the old scene's clips, including clips held by pause. */
export function stopOneShots(): void {
  for (const l of [...liveLoops]) l.end(0.05);   // ⚑ S429: a new year ends the last one's loop too
  for (const clip of [...liveOneShots]) stopClip(clip);
  heldOneShots.clear();
}

/** for probes: what is playing right now, by file (the bus as 'bus') */
export function playingNow(): string[] {
  const out: string[] = liveBus?.isPlaying() ? ['bus'] : [];
  for (const a of liveOneShots) if (!a.paused && !a.ended) out.push(a.src.split('/').pop() ?? a.src);
  for (const l of liveLoops) if (l.sounding) out.push(l.name);
  return out;
}

export function setOneShotsMuted(muted: boolean): void {
  oneShotsMuted = muted;
  for (const a of liveOneShots) a.muted = muted;
  for (const l of liveLoops) l.level();
}

/**
 * ⚑ S429 (UiB job 38 D; his 26 Nov: "Why? What is the logic of stopping there? either the music is part of the scene or not"; and
 * at 22:07:15, "a stop before every time it loops the song") — A LOOP THAT NEVER GAPS, played through Web Audio.
 *
 * GracePlatform's loop was a looping <audio> element. The file loops cleanly (64.000 s, tools/make_graceloop.py), but it is an MP3:
 * LAME put 576 samples of encoder delay before the music and 576 of padding after it (its own header says so), and an element does not
 * loop sample-accurately — at each wrap it seeks back and can play the padding and the seek, 50–100 ms of silence every 64 s.
 * Here the file is decoded once into a buffer (loaded the way the room's models are, as a PlayCanvas asset: `setLoopDecoder`, app.ts)
 * and played by an AudioBufferSourceNode whose loop points are the music's own first and last samples: the decoder's lead (if it left
 * one) and the padding are outside them. The level is the element's was (its relative level × the file's gain × the music channel ×
 * master), so the menu's sliders reach it; the one mute silences it without stopping it; the menu's pause holds it where it is.
 * `duck` lowers it (and brings it back) under a sound of its own; nothing here starts it over.
 */
export interface LoopSpec {
  /** the music's own length in samples at the file's rate (the encoder's delay and padding excluded) */
  samples: number;
  /** the file's sample rate */
  rate: number;
  /** what an untrimmed decode leaves after the music: the LAME padding less the decoder's 529-sample delay */
  tailPad: number;
}
type LoopDecoder = (url: string, rate?: number) => Promise<{ ctx: AudioContext; buffer: AudioBuffer } | null>;
let loopDecoder: LoopDecoder | null = null;
/** app.ts hands the loader in (PlayCanvas's asset system and its sound manager's context); without one, a loop stays silent */
export function setLoopDecoder(fn: LoopDecoder | null): void { loopDecoder = fn; }
const liveLoops = new Set<GaplessLoop>();
export interface LoopState {
  ready: boolean; on: boolean; sounding: boolean; held: boolean; muted: boolean; position: number; level: number; duck: number;
  loopStartSample: number; loopEndSample: number; bufferLength: number; sampleRate: number; starts: number; context: string;
}
export class GaplessLoop {
  /** the caller's level inside its channel (the <audio> element's `volume` was this) */
  rel = 1;
  private ctx: AudioContext | null = null;
  private buffer: AudioBuffer | null = null;
  private loading = false;
  private src: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;
  private want = false;
  private held = false;
  private duckTo = 1;
  /** where in the music it is (seconds from the loop's start) when it is not running; where it was started from when it is */
  private pos = 0;
  private startedAt = 0;
  private loopStart = 0;
  private loopEnd = 0;
  /** how many times a source has been started (a resume after the menu counts; the probe checks nothing else starts it over) */
  private starts = 0;
  private unsub: (() => void) | null = null;
  constructor(readonly name: string, private readonly spec: LoopSpec) {}
  /** decode it ahead of its scene (no sound) */
  prepare(): void {
    if (this.buffer || this.loading || !loopDecoder || !isAudioAvailable(this.name)) return;
    this.loading = true;
    loopDecoder(REGISTRY[this.name], this.spec.rate).then((r) => {
      this.loading = false;
      if (!r) return;
      this.ctx = r.ctx; this.buffer = r.buffer;
      // the music's own samples: a decoder that honours LAME's gapless header gives exactly them; one that does not leaves its lead
      //   (the encoder's delay plus its own) before them and the padding's remainder after
      const k = r.buffer.sampleRate / this.spec.rate, music = this.spec.samples * k, extra = r.buffer.length - music;
      const lead = extra <= 4 ? 0 : Math.max(0, Math.round(extra - this.spec.tailPad * k));
      this.loopStart = lead / r.buffer.sampleRate;
      this.loopEnd = Math.min(r.buffer.length, lead + Math.round(music)) / r.buffer.sampleRate;
      if (this.want && !this.held) this.begin();
    }).catch(() => { this.loading = false; });
  }
  /** play (from where it is); nothing happens if it is already playing */
  start(): void {
    if (this.want) return;
    this.want = true; liveLoops.add(this);
    onCue?.(this.name);
    this.prepare();
    if (this.buffer && !this.held) this.begin();
  }
  /** the scene's end: it fades over `fade` seconds and stops; a later `start` goes on from where it stopped */
  end(fade = 1.5): void {
    if (!this.want) return;
    this.pos = this.position; this.want = false; liveLoops.delete(this);
    const src = this.src, g = this.gain, ctx = this.ctx;
    this.src = null; this.gain = null; this.unsub?.(); this.unsub = null;
    if (src && g && ctx) {
      const t = ctx.currentTime;
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + fade);
      try { src.stop(t + fade + 0.02); } catch { /* already stopped */ }
    }
  }
  /** the game menu: held where it is, and on from there */
  hold(on: boolean): void {
    if (on === this.held) return;
    this.held = on;
    if (on) { if (this.src) { this.pos = this.position; this.stopSource(); } }
    else if (this.want && this.buffer) this.begin();
  }
  /** under a sound of its own: 0..1 of its level, eased (never stopped) */
  set duck(v: number) { if (v !== this.duckTo) { this.duckTo = v; this.level(0.18); } }
  get duck(): number { return this.duckTo; }
  /** its level now (relative × the file's gain × the music channel × master × the duck; 0 while muted) */
  level(tau = 0.03): void {
    if (!this.gain || !this.ctx) return;
    const target = oneShotsMuted ? 0 : Math.min(1, this.rel * fileGain(this.name) * scaleFor(channelOf(this.name))) * this.duckTo;
    this.gain.gain.setTargetAtTime(target, this.ctx.currentTime, tau);
  }
  /** seconds into the music */
  get position(): number {
    const len = this.loopEnd - this.loopStart;
    if (!this.src || !this.ctx || len <= 0) return this.pos;
    return (this.pos + (this.ctx.currentTime - this.startedAt)) % len;
  }
  /** it is playing and can be heard (not held, not muted) */
  get sounding(): boolean { return !!this.src && !this.held && !oneShotsMuted && this.ctx?.state === 'running'; }
  get state(): LoopState {
    const sr = this.buffer?.sampleRate ?? 0;
    return { ready: !!this.buffer, on: this.want, sounding: this.sounding, held: this.held, muted: oneShotsMuted, position: Math.round(this.position * 1000) / 1000,
      level: this.gain ? Math.round(this.gain.gain.value * 1000) / 1000 : 0, duck: this.duckTo, loopStartSample: Math.round(this.loopStart * sr),
      loopEndSample: Math.round(this.loopEnd * sr), bufferLength: this.buffer?.length ?? 0, sampleRate: sr, starts: this.starts, context: this.ctx?.state ?? 'none' };
  }
  /** ⚑ S429 — the join, measured on the decoded samples (probes): the loudness of the last and first 10 ms against the whole, and the
   *  step from the last sample to the first against the music's usual step from one sample to the next */
  joinReport(): { rmsWhole: number; rmsTail: number; rmsHead: number; jump: number; stepMedian: number; stepP99: number } | null {
    const b = this.buffer;
    if (!b) return null;
    const x = b.getChannelData(0), s0 = Math.round(this.loopStart * b.sampleRate), s1 = Math.round(this.loopEnd * b.sampleRate), win = Math.round(b.sampleRate / 100);
    const rms = (a: number, n: number): number => { let q = 0; for (let i = a; i < a + n; i++) q += x[i] * x[i]; return Math.sqrt(q / n); };
    const steps: number[] = [];
    for (let i = s0 + 1; i < s1; i += 7) steps.push(Math.abs(x[i] - x[i - 1]));
    steps.sort((p, q) => p - q);
    const r = (v: number): number => Math.round(v * 10000) / 10000;
    return { rmsWhole: r(rms(s0, s1 - s0)), rmsTail: r(rms(s1 - win, win)), rmsHead: r(rms(s0, win)), jump: r(Math.abs(x[s0] - x[s1 - 1])),
      stepMedian: r(steps[Math.floor(steps.length / 2)]), stepP99: r(steps[Math.floor(steps.length * 0.99)]) };
  }
  private begin(): void {
    if (!this.ctx || !this.buffer || this.src) return;
    const ctx = this.ctx, src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = this.buffer; src.loop = true; src.loopStart = this.loopStart; src.loopEnd = this.loopEnd;
    g.gain.value = 0;
    src.connect(g); g.connect(ctx.destination);
    if (ctx.state === 'suspended') ctx.resume().catch(() => { /* no gesture yet: PlayCanvas resumes it at the next press */ });
    this.src = src; this.gain = g; this.startedAt = ctx.currentTime; this.starts++;
    src.start(0, this.loopStart + this.pos);
    this.level(this.starts === 1 ? 0.25 : 0.05);
    this.unsub = subscribeMix(() => this.level());
  }
  private stopSource(): void {
    try { this.src?.stop(); } catch { /* already stopped */ }
    this.src?.disconnect(); this.gain?.disconnect();
    this.src = null; this.gain = null; this.unsub?.(); this.unsub = null;
  }
}
