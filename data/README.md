# Kho Dữ liệu & Bằng chứng (`data/`)

Thư mục này chứa toàn bộ **ảnh gốc không che**, **file raw nặng** (JSON/CSV/log/script) và **giấy tờ nhạy cảm** tải từ thư mục `OSINT-Data/` trên Google Drive.

- **Không đẩy lên Git:** Toàn bộ thư mục con (`cs1/`, `cs2/`, `cs3/`, `lab/`, `tools/`, `bao-cao/`, `slides/`, `phap-ly-va-secrets/`) đều bị ignore khỏi Git.
- **Giữ trên Git:** Chỉ giữ file `README.md` này và thư mục `manifests/*.sha256` để kiểm tra tính toàn vẹn sau khi tải từ Drive về.

## Cách đồng bộ từ Google Drive
1. Tải toàn bộ thư mục **`OSINT-Data/`** trên Google Drive.
2. Giải nén đè trực tiếp vào `osint/data/`.
3. Kiểm tra lại toàn bộ đường dẫn ảnh trong `deliverables/` (tự động khớp 100%) trước khi biên dịch `.tex`/PDF.

Xem cấu trúc đầy đủ của dự án và cây thư mục Google Drive tại [CAU-TRUC-DU-AN.md](../OSINT-Wiki/00-dieu-hanh/CAU-TRUC-DU-AN.md).
