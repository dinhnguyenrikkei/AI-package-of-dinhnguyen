import sys, time
from vieneu import Vieneu
ref, out = sys.argv[1], sys.argv[2]
t = time.time()
tts = Vieneu()
print("load", round(time.time() - t, 1), "s")
t = time.time()
audio = tts.infer(text="Không ai sơn bầu trời màu xanh cả. Vậy tại sao ngày nào ngẩng lên, ta cũng thấy nó xanh?", ref_audio=ref)
tts.save(audio, out)
print("infer", round(time.time() - t, 1), "s")
