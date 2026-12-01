"""Clone giọng bằng VieNeu-TTS v3 (chạy bằng venv của VieNeu).

Dùng: <venv-python> vieneu_synth.py jobs.json
jobs.json = {"ref": "path/ref.wav", "items": [{"text": "...", "out": "path/out.wav"}, ...]}
Model và giọng tham chiếu chỉ nạp một lần cho cả lô.
"""
import json
import sys
import time

from vieneu import Vieneu

jobs = json.loads(open(sys.argv[1], encoding="utf-8").read())
t0 = time.time()
tts = Vieneu()
ref_codes = tts.encode_reference(jobs["ref"])
print(f"model + ref: {time.time() - t0:.1f}s", flush=True)
for it in jobs["items"]:
    t = time.time()
    audio = tts.infer(text=it["text"], ref_codes=ref_codes)
    tts.save(audio, it["out"])
    print(f"  {it['out']}: {time.time() - t:.1f}s", flush=True)
