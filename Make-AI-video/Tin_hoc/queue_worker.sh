#!/usr/bin/env bash
# Hàng đợi build bài: mỗi dòng của _queue.txt là một bài (Lop_X/Bai_NN_...).
# Lấy dòng đầu, chạy `run_cartoon_batch.py build`, ghi kết quả vào "$LOG", lặp đến khi hàng đợi rỗng.
cd "$(dirname "$0")"
export PYTHONIOENCODING=utf-8
Q=${QUEUE:-_queue.txt}; LOG=${QLOG:-_queue_log.txt}  # chạy song song: QUEUE=_queue2.txt QLOG=_queue_log2.txt
while :; do
  L=$(head -n1 "$Q" 2>/dev/null | tr -d '\r')
  [ -z "$L" ] && { echo "QUEUE EMPTY $(date +%T)" >> "$LOG"; break; }
  sed -i '1d' "$Q"
  echo "=== $L $(date +%T)" >> "$LOG"
  if python run_cartoon_batch.py build --lesson "$L" >> "$LOG" 2>&1; then
    echo "DONE $L" >> "$LOG"
  else
    echo "FAIL $L" >> "$LOG"
  fi
done
