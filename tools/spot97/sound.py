#!/usr/bin/env python3
"""⚑ S489 (UiB job 45 Part A) — THE CAMP'S TV SPOT: THE SOUND SAMPLER, for his ear. Nothing here runs in the piece.

  python3 tools/spot97/sound.py voices <out>    (system python3: calls MimikaStudio's own python for each line → <out>/voices/)
  .venv/bin/python tools/spot97/sound.py build <out>   (Part A's sampler: the bed, the mixes, the 1997 web-movie sound → <out>/page/)
  .venv/bin/python tools/spot97/sound.py final <out>   (⚑ S490, Part B: his picks only (c, K2), timed by tools/spot97/spot.json →
      <out>/final/: spot_film.wav (the film's sound, the 1997 look lightened for headphones), spot_hires_48k.wav (full quality),
      captions.json (each spoken line's times, for the player), final.json (the measurements))

⚑ S490 — HIS NOTE ON THE SAMPLER (7 Dec): "I would put the song with so much low quality effects, as with headphones is a bit
aqgreeive the simulation. The beat is really good, and the "YES" is awesome." Read with the orchestrator as: less of the 1997
grit. The beat, the YES and the mix are untouched; only the last treatment changes (finish_film below): no saturation (Part A
drove the whole mix into tanh), the IMA ADPCM grit blended at 30 % instead of 100 %, 32 kHz instead of 22 kHz, still mono.

The spot runs 30.5 s at 120 beats a minute (a bar is 2 s): the refrain on bars 1–4 (0–8 s), the announcer over the middle
(8–14 s, 16–22 s, 22–28 s), the one "Yes!" on bar 8 (14 s), the refrain again on bar 15 (28 s), cut mid-note at 29.5 s, then a
second of silence. Three ways to make the song (the brief's "The sound"):
  (a) Tape B's 1997 jingle (already sung, already in the piece; assets/audio/discover_the_new_you_tape97_radio.mp3), the
      announcer over it;
  (b) the refrain sung by whoever he chooses: the words and their beats are in the sampler page, over the bed below with a
      guide tune (no voice);
  (c) the refrain spoken over a music bed made in code.
Each with three announcer voices (Kokoro-82M, Apache-2.0, run offline from his MimikaStudio install; nothing of it copied).
The film's sound as a 1997 web movie carried it: mono, 22 kHz, through QuickTime's IMA 4:1 ADPCM, no tape hiss.
Music made in code by Claude (Anthropic, Opus 5.5) for this spot.
"""
import json, os, re, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
FF = '/opt/homebrew/bin/ffmpeg'
SNAP = Path.home() / 'Library/Application Support/MimikaStudio/huggingface/hub/models--mlx-community--Kokoro-82M-bf16/snapshots/a71e4d38b236d968966a2002c4c895dbd12b1c3c'
APP_PY = '/Applications/MimikaStudio.app/Contents/Resources/python/bin/python3.11'
APP_SITE = '/Applications/MimikaStudio.app/Contents/Resources/backend/venv/lib/python3.11/site-packages'

# ── the words (Claude's; his edit wins). A is trimmed to fit its six seconds; A_brief is the brief's line, kept to measure it ──
ANN = {
    'A': 'Give your son a week away from the world. Worship. Mentoring. The great outdoors. Man to man.',   # ⚑ S496: was 'a weekend'
    'A_first': 'This July, give your son a weekend away from the world. Worship. Mentoring. The great outdoors. Honest talk, man to man.',
    'A_brief': 'This July, give your son a weekend away from the pressures of the world. Worship. Mentoring. The great outdoors. Honest talk, man to man.',
    'B': "He'll come home the son you always knew he could be.",
    'C': 'Call today. Ask for extension, Becoming. Scholarships through your church.',
}
REFRAIN = {   # (c): spoken, not sung
    'R1': "Every morning, in the mirror, a boy is asking who he'll be.",
    'R2': "Who's he becoming? The man that he was made to be.",
    'R3': "Who's he becoming?",
}
ANNOUNCERS = [('K1', 'am_michael', 1.06), ('K2', 'am_onyx', 1.04), ('K3', 'af_heart', 1.06)]
SPEED_A = {'K1': 1.14, 'K2': 1.04, 'K3': 1.1}   # the montage line, quicker where a voice is slow
REFRAIN_VOICE = ('af_bella', 1.0)
CHOIR = ['am_puck', 'am_eric', 'am_liam', 'af_nova', 'af_sky', 'am_adam']

SR = 44100
BAR = 2.0
TOTAL, CUT = 30.5, 29.5
AT = {'R1': 0.15, 'R2': 4.05, 'A': 8.1, 'YES': 14.0, 'B': 16.35, 'C': 22.25}


# ── Kokoro, offline ──
def voices(out):
    raw = Path(out) / 'voices'; raw.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ, PYTHONPATH=APP_SITE, HF_HOME=str(Path.home() / 'Library/Application Support/MimikaStudio/huggingface'),
               HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', PYTHONDONTWRITEBYTECODE='1')
    jobs = [(f'{k}_{line}', v, SPEED_A[k] if line == 'A' else sp, ANN[line]) for k, v, sp in ANNOUNCERS for line in ANN]
    jobs += [(f'refrain_{r}', REFRAIN_VOICE[0], REFRAIN_VOICE[1], REFRAIN[r]) for r in REFRAIN]
    jobs += [(f'yes_{v}', v, 1.0, 'Yes!') for v in CHOIR]
    for name, v, sp, text in jobs:
        if (raw / f'{name}.wav').exists(): continue
        subprocess.run([APP_PY, '-m', 'mlx_audio.tts.generate', '--model', 'mlx-community/Kokoro-82M-bf16', '--text', text,
                        '--voice', str(SNAP / 'voices' / f'{v}.safetensors'), '--speed', str(sp), '--lang_code', 'a',
                        '--output_path', str(raw), '--file_prefix', name, '--audio_format', 'wav', '--join_audio'],
                       env=env, check=True, capture_output=True)
        print(name, v, sp, flush=True)
    (raw / 'RENDERED').write_text('ok')


# ── the build (numpy) ──
def build(out, final=False):
    import numpy as np
    import soundfile as sf
    rng = np.random.default_rng(1997)
    OUT = Path(out); RAW = OUT / 'voices'; PAGE = OUT / 'page'; PAGE.mkdir(parents=True, exist_ok=True); WAV = OUT / 'wav'; WAV.mkdir(exist_ok=True)
    N = int(TOTAL * SR)

    def decode(path, start=0.0, af=None):
        cmd = [FF, '-v', 'error', '-ss', str(start), '-i', str(path)] + (['-af', af] if af else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
        return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).astype(np.float64)

    def trim(x, thr=-40):
        k = int(0.01 * SR); e = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, mode='same')) + 1e-9
        on = np.where(20 * np.log10(e / e.max()) > thr)[0]
        return x[max(0, on[0] - k):on[-1] + 2 * k] if len(on) else x

    def place(buf, x, t, gain=1.0):
        i = int(t * SR); j = min(len(buf), i + len(x)); buf[i:j] += gain * x[:j - i]

    def fft_filter(x, resp):   # resp(freqs) -> gain
        X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * resp(f), len(x))

    lp = lambda fc, q=1.0: (lambda f: 1 / np.sqrt(1 + (f / fc) ** (2 * q)))
    hp = lambda fc, q=1.0: (lambda f: 1 / np.sqrt(1 + (fc / np.maximum(f, 1)) ** (2 * q)))
    bp = lambda lo, hi: (lambda f: hp(lo, 2)(f) * lp(hi, 2)(f))
    t_ = lambda d: np.arange(int(d * SR)) / SR
    midi = lambda n: 440 * 2 ** ((n - 69) / 12)

    def env(d, a=0.005, dec=0.2, s=0.0, r=0.05):
        t = t_(d); e = np.where(t < a, t / a, s + (1 - s) * np.exp(-(t - a) / max(dec, 1e-4)))
        rel = int(r * SR); e[-rel:] *= np.linspace(1, 0, rel) if rel else 1; return e

    def saw(f, d, det=0.0):
        t = t_(d); out = np.zeros_like(t)
        for k in range(1, int(min(40, (SR / 2) / f))): out += np.sin(2 * np.pi * k * f * (1 + det) * t) * (-1) ** (k + 1) / k
        return out * 0.6

    def square(f, d):
        t = t_(d); out = np.zeros_like(t)
        for k in range(1, int(min(40, (SR / 2) / f)), 2): out += np.sin(2 * np.pi * k * f * t) / k
        return out * 0.8

    # instruments
    def kick():
        t = t_(0.45); f = 45 + 90 * np.exp(-t / 0.03); ph = 2 * np.pi * np.cumsum(f) / SR
        return np.sin(ph) * np.exp(-t / 0.18) + 0.3 * rng.standard_normal(len(t)) * np.exp(-t / 0.004)

    def snare():   # gated reverb, 1987–1997 style
        t = t_(0.42); body = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05)
        nz = fft_filter(rng.standard_normal(len(t)), bp(900, 7000)) * np.exp(-t / 0.07)
        tail = fft_filter(rng.standard_normal(len(t)), bp(600, 6000)) * 0.35 * (t < 0.32) * np.exp(-t / 0.4)
        return 0.6 * body + 0.8 * nz + tail

    def hat(open_=False):
        d = 0.18 if open_ else 0.05; t = t_(d)
        return fft_filter(rng.standard_normal(len(t)), hp(7000, 2)) * np.exp(-t / (0.06 if open_ else 0.012)) * 0.5

    def crash(d=1.8):
        t = t_(d); return fft_filter(rng.standard_normal(len(t)), hp(4000, 1)) * np.exp(-t / 0.6) * 0.6

    def bass(n, d):
        f = midi(n); x = square(f, d) * 0.5 + np.sin(2 * np.pi * f * t_(d)) * 0.7
        return fft_filter(x, lp(700)) * env(d, 0.004, 0.16, 0.25, 0.02)

    def brass(notes, d):   # a stab: detuned saws, a filter that opens and closes
        x = sum(saw(midi(n), d, det) for n in notes for det in (-0.004, 0.0, 0.005))
        bright, dark = fft_filter(x, lp(3200)), fft_filter(x, lp(700))
        e = env(d, 0.012, 0.09, 0.0, 0.03)
        return (bright * e + dark * (1 - e)) * env(d, 0.01, 0.35, 0.35, 0.05) * 0.18

    def ep(notes, d):   # an FM electric piano (the DX7's tine)
        t = t_(d); out = np.zeros_like(t)
        for n in notes:
            f = midi(n); idx = 2.6 * np.exp(-t / 0.25) + 0.4
            out += np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) * np.exp(-t / 0.9)
            out += 0.25 * np.sin(2 * np.pi * f * 14 * t) * np.exp(-t / 0.03)
        return out * env(d, 0.003, 5, 1, 0.08) * 0.12

    def pad(notes, d):
        x = sum(saw(midi(n), d, det) for n in notes for det in (-0.003, 0.003))
        return fft_filter(x, lp(1400)) * env(d, 0.25, 9, 1, 0.3) * 0.05

    def lead(n, d):   # the guide tune for (b): a square lead with a little vibrato
        t = t_(d); f = midi(n) * (1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * (t > 0.12))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(np.sin(k * ph) / k for k in (1, 3, 5, 7))
        return fft_filter(x, lp(2600)) * env(d, 0.01, 0.6, 0.6, 0.04) * 0.22

    def whoosh(d=0.5):
        t = t_(d); x = rng.standard_normal(len(t)); seg = len(t) // 8; out = np.zeros_like(t)
        for i in range(8):
            fc = 400 * 2 ** (i * 0.6); y = fft_filter(x[i * seg:(i + 1) * seg], bp(fc, fc * 2.5)); out[i * seg:i * seg + len(y)] = y
        return out * np.sin(np.pi * t / d) ** 2 * 0.5

    def ting():
        t = t_(1.2); return (np.sin(2 * np.pi * 3135 * t) + 0.5 * np.sin(2 * np.pi * 4700 * t) + 0.3 * np.sin(2 * np.pi * 6270 * t)) * np.exp(-t / 0.35) * 0.25

    def chime():
        out = np.zeros(int(1.0 * SR))
        for i, n in enumerate([74, 78, 81, 86, 90, 93]): place(out, np.sin(2 * np.pi * midi(n) * t_(0.6)) * np.exp(-t_(0.6) / 0.25) * 0.12, i * 0.06)
        return out

    def slam():
        t = t_(1.4); boom = np.sin(2 * np.pi * (40 + 60 * np.exp(-t / 0.05)) * t) * np.exp(-t / 0.4)
        return boom * 0.9 + crash(1.4) * 1.2 + fft_filter(rng.standard_normal(len(t)), lp(3000)) * np.exp(-t / 0.05) * 0.6

    def pop():   # the camera flash
        t = t_(0.25); return fft_filter(rng.standard_normal(len(t)), bp(1500, 9000)) * np.exp(-t / 0.02) * 0.7 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t / 0.05) * 0.2

    def blip():   # the lower third rolls up
        t = t_(0.18); f = 600 + 2400 * t / 0.18; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.08) * 0.18

    # ── the bed: D major, then a semitone up to E-flat on the YES! (the truck driver's key change) ──
    D, Eb = 0, 1
    CH = {'D': [62, 66, 69], 'G': [62, 67, 71], 'A': [61, 64, 69], 'Bm': [62, 66, 71], 'Em': [64, 67, 71]}
    def chord(name, key): return [n + key for n in CH[name]]
    ROOT = {'D': 38, 'G': 43, 'A': 45, 'Bm': 47, 'Em': 40}
    # (bar, [(chord, beats)…], key)
    PLAN = [(0, [('D', 4)], D), (1, [('G', 2), ('A', 2)], D), (2, [('Bm', 2), ('G', 2)], D), (3, [('A', 2), ('D', 2)], D),
            (4, [('D', 4)], D), (5, [('Bm', 4)], D), (6, [('G', 2), ('A', 2)], D),
            (7, [('D', 4)], Eb), (8, [('D', 4)], Eb), (9, [('Bm', 4)], Eb), (10, [('G', 4)], Eb), (11, [('A', 4)], Eb),
            (12, [('D', 4)], Eb), (13, [('G', 2), ('A', 2)], Eb), (14, [('D', 4)], Eb)]

    def bed(with_guide=False):
        mus = np.zeros(N + SR)
        drums = np.zeros_like(mus); K, SN, HT = kick(), snare(), hat()
        for bar, chords, key in PLAN:
            t0 = bar * BAR
            b = 0.0
            for name, beats in chords:
                ts = t0 + b * 0.5
                place(mus, ep(chord(name, key) + [chord(name, key)[0] + 12], beats * 0.5), ts)
                if 4 <= bar <= 6 or 8 <= bar <= 13: place(mus, pad(chord(name, key), beats * 0.5), ts)
                for e in range(int(beats * 2)):   # the bass: eighths, an octave pop on the off-beats
                    n = ROOT[name] + key + (12 if e % 2 else 0)
                    place(mus, bass(n, 0.22), ts + e * 0.25, 0.9 if e % 2 == 0 else 0.6)
                b += beats
            # brass stabs: on the bar, and the push into the next
            name0, key0 = chords[0][0], key
            place(mus, brass([n + 12 for n in chord(name0, key0)], 0.4), t0)
            if bar in (1, 3, 6, 13): place(mus, brass([n + 12 for n in chord(chords[-1][0], key0)], 0.25), t0 + 1.75)
            for beat in range(4):
                tb = t0 + beat * 0.5
                if beat in (0, 2): place(drums, K, tb)
                if beat in (1, 3): place(drums, SN, tb, 0.8)
                for e in (0, 0.25): place(drums, HT, tb + e, 0.7 if e else 0.9)
            if bar == 6: [place(drums, SN, t0 + 1.5 + i * 0.125, 0.4 + 0.1 * i) for i in range(4)]   # the fill into the YES!
        place(drums, crash(), 0.0); place(drums, crash(), 4.0); place(drums, crash(), 16.0); place(drums, crash(), 22.0, 0.7)
        if with_guide:
            G = [(0, 0, 69, .5), (0, .5, 69, .5), (0, 1, 71, .5), (0, 1.5, 69, .5), (0, 2, 66, .5), (0, 2.5, 66, .5), (0, 3, 64, .5), (0, 3.5, 62, .5),
                 (1, 0, 62, .5), (1, .5, 66, .5), (1, 1, 69, .5), (1, 1.5, 71, .5), (1, 2, 69, .25), (1, 2.25, 66, .25), (1, 2.5, 67, .5), (1, 3, 69, 1),
                 (2, 0, 74, 1), (2, 1, 73, .5), (2, 1.5, 71, .5), (2, 2, 69, .5), (2, 2.5, 71, 1.5),
                 (3, 0, 69, .5), (3, .5, 69, .5), (3, 1, 71, .25), (3, 1.25, 69, .25), (3, 1.5, 66, .5), (3, 2, 64, .5), (3, 2.5, 64, .5), (3, 3, 62, 1),
                 (7, 0, 75, 0.5),
                 (14, 0, 75, 1), (14, 1, 74, .5), (14, 1.5, 72, .5), (14, 2, 70, .5), (14, 2.5, 72, 1.5)]
            for bar, beat, n, beats in G: place(mus, lead(n, beats * 0.5 * 0.95), bar * BAR + beat * 0.5)
        x = mus + 0.9 * drums
        ir = rng.standard_normal(int(0.9 * SR)) * np.exp(-t_(0.9) / 0.25); ir = fft_filter(ir, lp(5000)); ir /= np.sqrt(np.sum(ir ** 2))
        wet = np.fft.irfft(np.fft.rfft(x, len(x) + len(ir)) * np.fft.rfft(ir, len(x) + len(ir)))[:len(x)]
        return (x + 0.18 * wet)[:N]

    def click():   # a light switched on
        t = t_(0.08); return fft_filter(rng.standard_normal(len(t)), bp(1200, 6000)) * np.exp(-t / 0.008) * 0.35

    def sfx():   # the picture's own sounds, under any of the three songs
        fx = np.zeros(N + SR)
        place(fx, chime(), 0.0)
        if not final:
            for ts in (3.75, 8.85, 9.95, 11.05, 12.15): place(fx, whoosh(0.5), ts, 0.8)   # the star wipe, the montage's wipes
            place(fx, slam(), 14.0, 0.9); place(fx, pop(), 14.03)                          # the YES! slams down; the flash
            place(fx, ting(), 18.4); place(fx, blip(), 22.0); place(fx, blip(), 25.0)       # the blade; the lower third rolls up
            return fx[:N]
        B, M = SPOTJ['beats'], SPOTJ['montage']   # ⚑ S490: every sound on its picture's beat (tools/spot97/spot.json)
        place(fx, whoosh(0.5), B['starWipe'][0] - 0.25, 0.8)
        for c in M['cuts']: place(fx, whoosh(0.5), c - 0.25, 0.8)
        place(fx, slam(), B['slam'], 0.9); place(fx, pop(), B['flash'])
        place(fx, click(), B['secondLight'])
        place(fx, ting(), B['ting']); place(fx, blip(), B['lowerThird']); place(fx, blip(), B['address'])
        return fx[:N]

    def voice(name):
        return trim(decode(RAW / f'{name}.wav'))

    def choir():
        out = np.zeros(int(1.2 * SR))
        for i, v in enumerate(CHOIR):
            y = voice(f'yes_{v}'); place(out, y / (np.abs(y).max() + 1e-9), 0.012 * i, 0.32)
        return out

    def duck_curve(spans, depth_db, ramp=0.12):
        g = np.ones(N); lo = 10 ** (-depth_db / 20)
        for a, b in spans:
            i, j, r = int(a * SR), int(b * SR), int(ramp * SR)
            g[max(0, i - r):i] = np.minimum(g[max(0, i - r):i], np.linspace(1, lo, len(g[max(0, i - r):i])))
            g[i:j] = np.minimum(g[i:j], lo)
            g[j:j + r] = np.minimum(g[j:j + r], np.linspace(lo, 1, len(g[j:j + r])))
        return g

    def lufs(path):
        o = subprocess.run([FF, '-hide_banner', '-nostats', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
        return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', o)[-1])

    def finish(x, name, target=-15.3):
        """the film's sound as a 1997 web movie carried it: cut at 29.5 s, mono 22 kHz through IMA 4:1 ADPCM; then −16 LUFS for the page"""
        x = x.copy(); x[int(CUT * SR):] = 0.0
        x = np.tanh(1.2 * x / (np.abs(x).max() + 1e-9)) * 0.9
        w = WAV / f'{name}_clean.wav'; sf.write(w, x.astype(np.float32), SR)
        mov = WAV / f'{name}.mov'
        subprocess.run([FF, '-v', 'error', '-y', '-i', str(w), '-ac', '1', '-ar', '22050', '-c:a', 'adpcm_ima_qt', str(mov)], check=True)
        crunchy = WAV / f'{name}_qt.wav'   # what the movie's sound track carries, decoded back
        subprocess.run([FF, '-v', 'error', '-y', '-i', str(mov), '-c:a', 'pcm_f32le', str(crunchy)], check=True)
        y, sr2 = sf.read(crunchy)
        mp3 = PAGE / f'{name}.mp3'
        for _ in range(3):   # the loudness for the page, with the peaks soft-held under −3 dBFS so the mp3 does not overshoot
            I, _ = lufs(crunchy)
            y = y * 10 ** ((target - I) / 20); y = np.tanh(y / 0.7) * 0.7
            sf.write(crunchy, y.astype(np.float32), sr2)
        subprocess.run([FF, '-v', 'error', '-y', '-i', str(crunchy), '-ac', '1', '-ar', '22050', '-c:a', 'libmp3lame', '-b:a', '96k', str(mp3)], check=True)
        I2, tp = lufs(mp3)
        return {'file': mp3.name, 'lufs': round(I2, 1), 'peak': round(tp, 1)}

    if final:
        return final_mix(locals())
    report = {'durations': {}, 'clips': {}}
    for k, v, sp in ANNOUNCERS:
        for line in ANN: report['durations'][f'{k}_{line}'] = round(len(voice(f'{k}_{line}')) / SR, 2)
    for r in REFRAIN: report['durations'][f'refrain_{r}'] = round(len(voice(f'refrain_{r}')) / SR, 2)

    BED = bed(False); GUIDE = bed(True); FX = sfx(); FXn = FX / (np.abs(BED).max() + 1e-9) * 0.5
    # (a): the jingle is at full level until 26.9 s of its own time; 9 % slower (pitch kept) it runs to 29.6 s, so the cut lands inside its last chord
    jingle = np.zeros(N); jj = decode(REPO / 'assets/audio/discover_the_new_you_tape97_radio.mp3', af='atempo=0.91'); place(jingle, jj, 0.0)
    CH_ = choir()
    for k, v, sp in ANNOUNCERS:
        A, B, C = voice(f'{k}_A'), voice(f'{k}_B'), voice(f'{k}_C')
        spans = [(AT['A'], AT['A'] + len(A) / SR), (AT['B'], AT['B'] + len(B) / SR), (AT['C'], AT['C'] + len(C) / SR)]
        ann = np.zeros(N)
        for x, key in ((A, 'A'), (B, 'B'), (C, 'C')): place(ann, x / (np.abs(x).max() + 1e-9), AT[key], 0.72)
        # (a) the jingle, ducked under the announcer
        mix_a = jingle / (np.abs(jingle).max() + 1e-9) * 0.55 * duck_curve(spans, 11) + ann + FXn * duck_curve(spans, 4)
        place(mix_a, CH_, AT['YES'])
        report['clips'][f'a_{k}'] = finish(mix_a, f'a_{k}_{v}')
        # (c) the bed made in code, the refrain spoken
        ref = np.zeros(N)
        for r in ('R1', 'R2'): y = voice(f'refrain_{r}'); place(ref, y / (np.abs(y).max() + 1e-9), AT[r], 0.55)
        y3 = voice('refrain_R3'); place(ref, y3 / (np.abs(y3).max() + 1e-9), CUT - 0.8 * len(y3) / SR, 0.55)   # it is cut inside "becoming"
        mus = BED / (np.abs(BED).max() + 1e-9) * 0.5
        mix_c = (mus + FXn) * duck_curve(spans + [(AT['R1'], AT['R1'] + 3.6), (AT['R2'], AT['R2'] + 3.4), (CUT - 1.2, CUT)], 7) + ann + ref
        place(mix_c, CH_, AT['YES'])
        report['clips'][f'c_{k}'] = finish(mix_c, f'c_{k}_{v}')
        # the announcer alone, so the voice itself can be heard
        report['clips'][f'v_{k}'] = finish(ann, f'voice_{k}_{v}')
    # (b) the bed with the guide tune, for whoever sings (no voice)
    g = GUIDE / (np.abs(GUIDE).max() + 1e-9) * 0.6 + FXn * 1.2
    place(g, CH_, AT['YES'])
    report['clips']['b_guide'] = finish(g, 'b_guide_tune')
    report['clips']['c_bed'] = finish(BED / (np.abs(BED).max() + 1e-9) * 0.6 + FXn * 1.2, 'c_bed_alone')
    (OUT / 'report.json').write_text(json.dumps(report, indent=1))
    print(json.dumps(report, indent=1))


SPOTJ = json.loads((HERE / 'spot.json').read_text())


def final_mix(K):
    """⚑ S490 — the film's sound from his picks ((c), K2), on spot.json's timeline; two treatments and the captions' times"""
    import numpy as np
    import soundfile as sf
    voice, choir, bed, sfx, duck_curve, place, lufs = K['voice'], K['choir'], K['bed'], K['sfx'], K['duck_curve'], K['place'], K['lufs']
    N, OUT = K['N'], K['OUT']
    FIN = OUT / 'final'; FIN.mkdir(parents=True, exist_ok=True)
    V = SPOTJ['voices']
    k, v, sp = SPOTJ['pick']['announcer']
    A, B, C = voice(f'{k}_A'), voice(f'{k}_B'), voice(f'{k}_C')
    R1, R2, R3 = voice('refrain_R1'), voice('refrain_R2'), voice('refrain_R3')
    L = lambda x: len(x) / SR
    r3at = V['R3end'] - 0.8 * L(R3)
    spans = [(V['A'], V['A'] + L(A)), (V['B'], V['B'] + L(B)), (V['C'], V['C'] + L(C))]
    BED = bed(False); FX = sfx(); FXn = FX / (np.abs(BED).max() + 1e-9) * 0.5
    ann = np.zeros(N)
    for x, key in ((A, 'A'), (B, 'B'), (C, 'C')): place(ann, x / (np.abs(x).max() + 1e-9), V[key], 0.72)
    ref = np.zeros(N)
    place(ref, R1 / (np.abs(R1).max() + 1e-9), V['R1'], 0.55); place(ref, R2 / (np.abs(R2).max() + 1e-9), V['R2'], 0.55)
    place(ref, R3 / (np.abs(R3).max() + 1e-9), r3at, 0.55)   # it is cut inside "becoming"
    mus = BED / (np.abs(BED).max() + 1e-9) * 0.5
    mix = (mus + FXn) * duck_curve(spans + [(V['R1'], V['R1'] + L(R1)), (V['R2'], V['R2'] + L(R2)), (r3at, CUT)], 7) + ann + ref
    place(mix, choir(), V['YES'])
    mix[int(CUT * SR):] = 0.0
    # how far the music sits under the announcer (as Part A measured it)
    idx = np.concatenate([np.arange(int(a * SR), int(b * SR)) for a, b in spans])
    rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
    under = rms(ann[idx]) - rms((mix - ann)[idx])

    def limited(src, dst, rate, target, limit_db, after=''):
        """the loudness by a gain, then a look-ahead limiter that rides the gain (it never clips the wave: no crunch)"""
        I, _ = lufs(src)
        af = f'volume={target - I:.2f}dB,alimiter=limit={10 ** (limit_db / 20):.4f}:attack=5:release=80:level=false' + (f',{after}' if after else '')
        subprocess.run([FF, '-v', 'error', '-y', '-i', str(src), '-af', af, '-ar', str(rate), '-c:a', 'pcm_f32le', str(dst)], check=True)

    # ⚑ S490c — the film's sound: 1997, lightened. Part A (and S490's first cut) reached its loudness through a soft clip of the
    #   wave (tanh), which squashed the drums' peaks by up to ~10 dB: that is crunch, measured at −15 dB of distortion against
    #   the signal. Now: a look-ahead limiter rides the gain instead; then 32 kHz with a gentle top at 13 kHz; the IMA ADPCM grit
    #   blended at 30 % (it measures −40 dB against the signal; the sampler's was −28 dB, with its saturation on top); mono.
    x = mix / (np.abs(mix).max() + 1e-9) * 0.9
    clean = FIN / 'mix_clean.wav'; sf.write(clean, x.astype(np.float32), SR)
    lim = FIN / 'mix_limited.wav'; limited(clean, lim, SR, -16.0, -5.0)
    c32 = FIN / 'mix_32k.wav'
    subprocess.run([FF, '-v', 'error', '-y', '-i', str(lim), '-ac', '1', '-ar', '32000', '-af', 'lowpass=f=13000:poles=1', '-c:a', 'pcm_f32le', str(c32)], check=True)
    mov = FIN / 'mix_32k_ima.mov'; grit = FIN / 'mix_32k_ima.wav'
    subprocess.run([FF, '-v', 'error', '-y', '-i', str(c32), '-c:a', 'adpcm_ima_qt', str(mov)], check=True)
    subprocess.run([FF, '-v', 'error', '-y', '-i', str(mov), '-c:a', 'pcm_f32le', str(grit)], check=True)
    a, _ = sf.read(c32); g, _ = sf.read(grit); n = min(len(a), len(g))
    blend = 0.7 * a[:n] + 0.3 * g[:n]
    film = FIN / 'spot_film.wav'; sf.write(film, blend.astype(np.float32), 32000)
    If, tpf = lufs(film)
    rmsd = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
    kk = np.dot(blend, a[:n]) / np.dot(a[:n], a[:n]); grit_db = rmsd(blend - kk * a[:n]) - rmsd(kk * a[:n])
    # the copy kept for saving: full quality, 48 kHz, the same limiter, no 1997 treatment
    hi = FIN / 'spot_hires_48k.wav'
    limited(clean, hi, 48000, -16.0, -1.5, 'aresample=filter_size=64:cutoff=0.97')
    hs = FIN / 'spot_hires_48k_st.wav'
    subprocess.run([FF, '-v', 'error', '-y', '-i', str(hi), '-ac', '2', '-c:a', 'pcm_f32le', str(hs)], check=True); hs.replace(hi)
    Ih, tph = lufs(hi)
    # the captions: every spoken line, on the voice's own times (the player shows them under the movie)
    sA, sC = V['splits']['A'], V['splits']['C']
    caps = [
        {'at': V['R1'], 'end': V['R1'] + L(R1), 'text': "Every morning, in the mirror, a boy is asking who he'll be."},
        {'at': V['R2'], 'end': V['R2'] + L(R2), 'text': "Who's he becoming? The man that he was made to be."},
        {'at': V['A'], 'end': V['A'] + sA, 'text': 'Give your son a week away from the world.'},
        {'at': V['A'] + sA, 'end': V['A'] + L(A), 'text': 'Worship. Mentoring. The great outdoors. Man to man.'},
        {'at': V['YES'], 'end': V['YES'] + 0.9, 'text': 'Yes!'},
        {'at': V['B'], 'end': V['B'] + L(B), 'text': "He'll come home the son you always knew he could be."},
        {'at': V['C'], 'end': V['C'] + sC, 'text': 'Call today. Ask for extension Becoming.'},
        {'at': V['C'] + sC, 'end': V['C'] + L(C), 'text': 'Scholarships through your church.'},
        {'at': r3at, 'end': CUT, 'text': "Who's he becom—"},
        {'at': CUT, 'end': SPOTJ['total'], 'text': '[the song stops]'},
    ]
    caps = [{**c, 'at': round(c['at'], 2), 'end': round(c['end'], 2)} for c in caps]
    (FIN / 'captions.json').write_text(json.dumps(caps, ensure_ascii=False, indent=1))
    rep = {'announcer': [k, v], 'lines': {n: round(L(x), 2) for n, x in (('A', A), ('B', B), ('C', C), ('R1', R1), ('R2', R2), ('R3', R3))},
           'music_under_voice_db': round(under, 1), 'film': {'lufs': round(If, 1), 'true_peak': round(tpf, 1), 'rate': 32000, 'ima_blend': 0.3, 'grit_db': round(grit_db, 1), 'saturation': 'none', 'limiter': 'look-ahead, -5 dBFS'},
           'hires': {'lufs': round(Ih, 1), 'true_peak': round(tph, 1), 'rate': 48000}, 'captions': len(caps)}
    (FIN / 'final.json').write_text(json.dumps(rep, indent=1))
    print(json.dumps(rep, indent=1))


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'final': build(sys.argv[2], final=True)
    else: {'voices': voices, 'build': build}[cmd](sys.argv[2])
