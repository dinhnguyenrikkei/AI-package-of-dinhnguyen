"""Clone giọng bằng VieNeu-TTS v3 (chạy bằng venv của VieNeu).

Dùng: <venv-python> vieneu_synth.py jobs.json
jobs.json = {"ref": "path/ref.wav", "items": [{"text": "...", "out": "path/out.wav"}, ...]}
Model và giọng tham chiếu chỉ nạp một lần cho cả lô.
"""
import json
import sys
import time

import numpy as np
from vieneu import Vieneu

jobs = json.loads(open(sys.argv[1], encoding="utf-8").read())
t0 = time.time()
tts = Vieneu()
tts.add_voice("user_clone", jobs["ref"], denoise=True, use_ref_codes=True)
print(f"model + ref (add_voice): {time.time() - t0:.1f}s", flush=True)

temp = float(jobs.get("temperature", 0.48))
top_k = int(jobs.get("top_k", 15))
top_p = float(jobs.get("top_p", 0.85))
rep_pen = float(jobs.get("repetition_penalty", 1.12))

for it in jobs["items"]:
    t = time.time()
    audio = tts.infer(
        text=it["text"],
        voice="user_clone",
        use_ref_codes=True,
        temperature=temp,
        top_k=top_k,
        top_p=top_p,
        repetition_penalty=rep_pen,
    )
    peak = float(np.abs(audio).max()) if len(audio) else 0.0
    if peak > 0.95:
        audio = audio * (0.95 / peak)
    tts.save(audio, it["out"])
    print(f"  {it['out']}: {time.time() - t:.1f}s", flush=True)
