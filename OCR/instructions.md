# Hướng dẫn sử dụng PaddleOCR

Tài liệu này cung cấp hướng dẫn và quy trình sử dụng các lệnh của PaddleOCR khi được yêu cầu thực hiện tác vụ OCR (nhận diện ký tự quang học) hoặc phân tích cấu trúc tài liệu.

---

## 1. Quy trình cài đặt môi trường

Để sử dụng PaddleOCR, cần cài đặt công cụ suy luận (inference engine) và thư viện `paddleocr`.

### Bước 1: Cài đặt công cụ suy luận
Có thể lựa chọn một trong hai công cụ suy luận chính:

*   **Sử dụng PaddlePaddle (khuyến nghị cho hiệu năng cao):**
    *   Cài đặt cho CPU:
        ```bash
        python -m pip install paddlepaddle==3.2.0 -i https://www.paddlepaddle.org.cn/packages/stable/cpu/
        ```
    *   Cài đặt cho GPU (ví dụ với CUDA 11.8):
        ```bash
        python -m pip install paddlepaddle-gpu==3.2.0 -i https://www.paddlepaddle.org.cn/packages/stable/cu118/
        ```
        *(Lưu ý: Yêu cầu phiên bản PaddlePaddle từ `3.0` trở lên).*

*   **Sử dụng Transformers (thích hợp cho môi trường tích hợp Hugging Face):**
    ```bash
    python -m pip install "transformers>=5.8.0"
    ```

### Bước 2: Cài đặt thư viện `paddleocr`
Cài đặt phiên bản đầy đủ tính năng:
```bash
python -m pip install "paddleocr[all]"
```

---

## 2. Quy trình sử dụng dòng lệnh (CLI)

Khi nhận được yêu cầu chạy OCR trực tiếp từ dòng lệnh, hãy áp dụng các cú pháp sau:

### Tác vụ nhận diện toàn bộ văn bản (PP-OCRv5)
*   **Sử dụng công cụ suy luận PaddlePaddle:**
    ```bash
    paddleocr ocr -i <đường_dẫn_ảnh> --use_doc_orientation_classify False --use_doc_unwarping False --use_textline_orientation False --engine paddle
    ```
*   **Sử dụng công cụ suy luận Transformers:**
    ```bash
    paddleocr ocr -i <đường_dẫn_ảnh> --use_doc_orientation_classify False --use_doc_unwarping False --use_textline_orientation False --engine transformers
    ```

### Tác vụ chỉ phát hiện vùng văn bản (Text Detection)
*   ```bash
    paddleocr text_detection -i <đường_dẫn_ảnh> --engine paddle
    ```

### Tác vụ chỉ nhận diện nội dung chữ (Text Recognition)
*   ```bash
    paddleocr text_recognition -i <đường_dẫn_ảnh> --engine paddle
    ```

### Tác vụ phân tích cấu trúc tài liệu (PP-StructureV3)
*   ```bash
    paddleocr pp_structurev3 -i <đường_dẫn_ảnh> --use_doc_orientation_classify False --use_doc_unwarping False --engine paddle
    ```

---

## 3. Quy trình sử dụng trong mã nguồn Python

Khi được yêu cầu viết mã nguồn hoặc chạy thử nghiệm bằng Python, hãy sử dụng các cấu trúc mẫu dưới đây:

### Nhận diện chữ viết (PP-OCRv5)
```python
from paddleocr import PaddleOCR

# Khởi tạo mô hình
ocr = PaddleOCR(
    use_doc_orientation_classify=False,
    use_doc_unwarping=False,
    use_textline_orientation=False,
    engine="paddle" # hoặc "transformers"
)

# Chạy nhận diện
result = ocr.predict("./đường_dẫn_ảnh.png")

# In và lưu kết quả
for res in result:
    res.print()
    res.save_to_img("output")
    res.save_to_json("output")
```

### Chỉ phát hiện vùng chứa chữ (Text Detection)
```python
from paddleocr import TextDetection

model = TextDetection(engine="paddle")
output = model.predict("đường_dẫn_ảnh.png")
for res in output:
    res.print()
    res.save_to_img(save_path="./output/")
    res.save_to_json(save_path="./output/res.json")
```

### Chỉ nhận diện nội dung chữ trong vùng cắt sẵn (Text Recognition)
```python
from paddleocr import TextRecognition

model = TextRecognition(engine="paddle")
output = model.predict(input="đường_dẫn_ảnh_cat_san.png")
for res in output:
    res.print()
    res.save_to_img(save_path="./output/")
    res.save_to_json(save_path="./output/res.json")
```

### Phân tích tài liệu và xuất định dạng Markdown/JSON (PP-StructureV3)
```python
from paddleocr import PPStructureV3

pipeline = PPStructureV3(
    use_doc_orientation_classify=False,
    use_doc_unwarping=False,
    engine="paddle"
)

output = pipeline.predict(input="./tài_liệu.png")
for res in output:
    res.print()
    res.save_to_json(save_path="output")
    res.save_to_markdown(save_path="output")
```

---

## 4. Các tính năng nâng cao khác

*   **Chuyển đổi sang định dạng ONNX:** Hỗ trợ xuất mô hình sang ONNX để tăng tốc suy luận.
*   **Hỗ trợ đa ngôn ngữ:** PP-OCRv5 hỗ trợ nhận diện đồng thời hơn 109 ngôn ngữ khác nhau trên toàn thế giới.
*   **Suy luận song song:** Tận dụng multi-GPU và multi-process để tối ưu hóa thời gian chạy hàng loạt.
