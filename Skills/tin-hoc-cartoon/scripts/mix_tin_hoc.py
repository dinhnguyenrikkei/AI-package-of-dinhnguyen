"""Mix Vietnamese narration (from timing.json + assets/scene_*.mp3) + procedural bright cartoon score + foley (events.json) -> out/mix.wav.
Run from Lemo-Opuscar root: .venv/bin/python <project>/mix.py
Zero external sample libraries required; outputs 48kHz stereo WAV ready for core/render/mux.sh.
"""
import os, sys, json, subprocess
import numpy as np
import soundfile as sf

LIB = os.environ.get('LIB') or r'D:\AI\Repos\lemo-opuscar'
if LIB not in sys.path:
    sys.path.insert(0, LIB)

from core.audio.sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, click, clack, whoosh, thump, ding, pop, add, compress, limit

PROJ = os.path.dirname(os.path.abspath(__file__))
TIMING = json.load(open(os.path.join(PROJ, 'timing.json'), encoding='utf-8'))
EVENTS = json.load(open(os.path.join(PROJ, 'events.json'), encoding='utf-8'))

DUR = float(EVENTS.get('dur') or TIMING['total'])
N = int(round(DUR * SR))
BPM = 116.0
BEAT = 60.0 / BPM


def decode_mp3_mono(path):
    """Decode any audio file to 48kHz float32 mono via ffmpeg pipe (no temp files)."""
    cmd = ['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    raw = subprocess.check_output(cmd)
    return np.frombuffer(raw, dtype=np.float32).copy()


def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69) / 12.0))


def marimba_note(midi_note, dur=0.45, vel=0.7):
    d = max(0.12, dur)
    tt = t_(d)
    f = midi_to_hz(midi_note)
    sig = (
        np.sin(2 * np.pi * f * tt) * env_exp(d, 0.14)
        + 0.35 * np.sin(2 * np.pi * f * 4.0 * tt) * env_exp(d, 0.03)
        + 0.15 * lp(noise(d), 2800) * env_exp(d, 0.004)
    )
    return norm(sig) * vel


def pizz_bass(midi_note, dur=0.4):
    d = max(0.15, dur)
    tt = t_(d)
    f = midi_to_hz(midi_note)
    sig = (
        np.sin(2 * np.pi * f * tt) * env_exp(d, 0.16)
        + 0.45 * np.sin(2 * np.pi * f * 2.0 * tt) * env_exp(d, 0.09)
        + 0.18 * np.sin(2 * np.pi * f * 3.0 * tt) * env_exp(d, 0.05)
    )
    return norm(sig) * 0.65


def shaker(vel=0.2):
    d = 0.055
    return norm(bp(noise(d), 4500, 10500) * env_exp(d, 0.014)) * vel


def build_score():
    music = np.zeros((N, 2), dtype=np.float32)
    # Cheerful C major / F / G / C upbeat progression (C4=60)
    chords = [
        (48, [60, 64, 67, 72]),  # C
        (53, [65, 69, 72, 77]),  # F
        (55, [67, 71, 74, 79]),  # G
        (48, [60, 64, 67, 72]),  # C
    ]
    melody_pattern = [0, 2, 1, 3, 2, 1, 0, 2]
    total_beats = int(DUR / BEAT) + 2
    for b in range(total_beats):
        t = b * BEAT
        if t >= DUR - 0.1:
            break
        bar = (b // 4) % len(chords)
        bass_n, notes = chords[bar]
        step = b % 4
        # Pizzicato bass on beats 0 & 2
        if step in (0, 2):
            add(music, pizz_bass(bass_n if step == 0 else bass_n + 7, 0.35), t, 0.28, 0.0)
        # Light shaker on off-beats
        add(music, shaker(0.18), t + BEAT * 0.5, 0.16, 0.25 if b % 2 else -0.25)
        # Marimba arpeggio on eighth notes
        n1 = notes[melody_pattern[(b * 2) % len(melody_pattern)]]
        n2 = notes[melody_pattern[(b * 2 + 1) % len(melody_pattern)]]
        add(music, marimba_note(n1, 0.38, 0.55), t, 0.22, -0.25)
        if t + BEAT * 0.5 < DUR - 0.1:
            add(music, marimba_note(n2, 0.32, 0.42), t + BEAT * 0.5, 0.18, 0.25)
    return music


def cartoon_foley(ev_type):
    if ev_type == 'snap':
        return norm(click(1.25, 1.0) + np.pad(pop(0.55), (int(0.015 * SR), 0))[:len(click(1.25, 1.0))])
    if ev_type == 'click':
        return clack(1.4, 0.85)
    if ev_type == 'pop':
        return pop(0.9)
    if ev_type == 'whoosh':
        return whoosh(0.28, 0.75)
    if ev_type == 'ding':
        return ding(0.85)
    if ev_type == 'boing':
        d = 0.28
        tt = t_(d)
        f = 240 + 420 * (1 - np.exp(-tt * 14))
        return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, 0.09)) * 0.85
    if ev_type == 'buzz':
        d = 0.24
        tt = t_(d)
        return norm(lp(np.sign(np.sin(2 * np.pi * 145 * tt)), 900) * env_exp(d, 0.08)) * 0.65
    return pop(0.6)


def main():
    vo = np.zeros((N, 2), dtype=np.float32)
    for sc in TIMING['scenes']:
        mp3_path = os.path.join(PROJ, 'assets', f"scene_{sc['id']}.mp3")
        if os.path.exists(mp3_path):
            wav = decode_mp3_mono(mp3_path)
            wav = compress(wav, thr=0.22, ratio=3.5)
            add(vo, wav, float(sc['start']), gain=1.0, pan=0.0)

    fx = np.zeros((N, 2), dtype=np.float32)
    for ev in EVENTS.get('ev', []):
        t_ev = float(ev['t'])
        if 0.0 <= t_ev < DUR:
            snd = cartoon_foley(ev.get('type', 'pop'))
            pan = float(ev.get('pan', 0.0))
            gain = float(ev.get('gain', 0.42))
            add(fx, snd, t_ev, gain=gain, pan=pan)

    music = build_score()

    # Smooth ducking envelope from voice energy (~9 dB duck under narration)
    vo_env = np.abs(vo[:, 0])
    win = int(0.12 * SR)
    kernel = np.ones(win, dtype=np.float32) / win
    smooth_env = np.convolve(vo_env, kernel, mode='same')
    duck = 1.0 - 0.68 * np.clip(smooth_env / 0.08, 0.0, 1.0)
    music *= duck[:, None]

    mix = vo * 0.92 + music * 0.34 + fx * 0.52
    mix = limit(mix, ceil=0.92)

    out_dir = os.path.join(PROJ, 'out')
    os.makedirs(out_dir, exist_ok=True)
    out_wav = os.path.join(out_dir, 'mix.wav')
    sf.write(out_wav, mix, SR, subtype='PCM_16')
    print(f'Wrote {out_wav} ({DUR:.2f}s)')


if __name__ == '__main__':
    main()
