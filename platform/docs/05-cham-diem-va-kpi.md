# 05. Quy tắc Chấm điểm, Mức Ưu tiên và Hệ thống Chỉ số KPI

[Mục lục tài liệu](README.md) · [Trước: 04. Triển khai Lab và Doanh nghiệp](04-trien-khai-lab-va-doanh-nghiep.md) · [Tiếp theo: Kiểm chứng vận hành](kiem-chung-van-hanh.md)

## 1. Nền tảng định lượng (từ khái niệm gốc)

### 1.1. Mức độ cần thiết của bộ quy tắc định lượng

Các công cụ OSINT tự động luôn tồn tại nhiễu (cảnh báo giả) và khác biệt độ phủ giữa các nguồn thu thập. Một hệ thống đánh giá có căn cứ phải tách bạch 3 lớp: (1) độ tin cậy của bằng chứng (`Admiralty Code` và `Risk Score`), (2) mức ưu tiên ứng phó sự cố (`P0`/`P1`/`P2`), và (3) hiệu quả vận hành theo thời gian (`KPI-01` đến `KPI-07`).

### 1.2. Bốn giá trị gốc (`TP`, `FP`, `FN`, `TN`) và chỉ số đối chiếu công cụ

Mọi phát hiện khi đối chiếu với trạng thái thực tế của mục tiêu thuộc một trong bốn nhóm:

- **`TP` (True Positive — Phát hiện đúng):** Hệ thống cảnh báo có thực thể hoặc rủi ro và thực tế đúng như vậy.
- **`FP` (False Positive — Cảnh báo giả):** Hệ thống cảnh báo nhưng thực tế không phải rủi ro hoặc nhận diện nhầm.
- **`FN` (False Negative — Bỏ sót):** Thực thể hoặc rủi ro tồn tại ngoài thực tế nhưng hệ thống không phát hiện được.
- **`TN` (True Negative — Đúng an toàn):** Không có rủi ro và hệ thống không phát cảnh báo.

Từ bốn giá trị gốc suy ra hai chỉ số chất lượng phát hiện và hai chỉ số đối chiếu giữa các công cụ $A, B$ (tập thực thể chuẩn hóa $S_A, S_B$ từ `asset_sources` và `tool_runs`):

$$\text{FP Rate} = \frac{FP}{TP + FP} \times 100\%, \qquad \text{Coverage (Recall)} = \frac{TP}{TP + FN} \times 100\%$$

$$\text{Unique}(A) = \left| S_A \setminus \bigcup_{i \neq A} S_i \right|, \qquad \text{Overlap}(A, B) = \frac{|S_A \cap S_B|}{|S_A \cup S_B|} \times 100\%$$

## 2. Chấm điểm độ tin cậy (`Admiralty Code` và `Risk Score` CS3)

### 2.1. Tiêu chí phân hạng khách quan theo cơ chế thu thập (`Admiralty Code`)

Hệ thống kế thừa hai thang đo chuẩn NATO (NATO OSINT Handbook 2001 / STANAG 2511) gồm **độ tin cậy nguồn (`A`–`F`)** và **độ xác thực thông tin (`1`–`6`)**. Để tránh gán hạng cảm tính khi thêm công cụ mới, hạng nguồn khởi tạo của mỗi Adapter được phân loại theo **cơ chế thu thập kỹ thuật**:

| Hạng nguồn | Tiêu chí kỹ thuật khách quan | Adapter mặc định v1 áp dụng |
| :---: | :--- | :--- |
| **A** | Kiểm chứng trực tiếp tại máy chủ đích hoặc đọc trực tiếp tệp/kho mã nguồn gốc (không qua bên trung gian) | `httpx`, `gitleaks`, `exiftool` |
| **B** | Nguồn thụ động có cấu trúc, nhật ký chứng chỉ ký số hoặc kho dữ liệu lớn ổn định | `subfinder`, `amass`, `crtsh`, `shodan`, `maigret`, `holehe`, `phishing_monitor` |
| **C** | Tổng hợp qua công cụ tìm kiếm hoặc bộ nhớ đệm công khai có độ trễ cập nhật | `theharvester` |
| **D / E / F** | Nguồn nhiễu cao (kiểm tra mã HTTP 200 đơn thuần), nguồn có tiền sử sai lệch hoặc nguồn mới chưa đối chứng | Các nguồn cộng đồng chưa kiểm chứng |

**Quy trình chấm điểm 4 bước (chống nâng điểm ảo):**
1. **Khởi tạo:** Gán cặp điểm mặc định theo bảng trên (`httpx`/`gitleaks`/`exiftool` $\rightarrow$ `A2`; `subfinder`/`crtsh`/`shodan` $\rightarrow$ `B2`; `theharvester` $\rightarrow$ `C2`).
2. **Kiểm tra độc lập nguồn gốc:** Nếu hai Adapter cùng đọc một nguồn nền tảng (ví dụ `subfinder` và `crtsh` cùng đọc nhật ký chứng chỉ CT log), chỉ tính là **1 nguồn gốc logic** và giữ `B2`. Chỉ nâng lên `A1` hoặc `B1` khi có xác minh tách kênh độc lập (như Pha 2 `httpx` xác nhận `is_live = 1`).
3. **Phân loại hành động:** `A1`/`B1` chấp nhận ở mức tin cậy cao; `A2`/`B2`/`C1` chấp nhận ở mức chuẩn; `D`/`E`/`F` hoặc mức thông tin `6` giữ ở hàng đợi `unverified` chờ duyệt thủ công.
4. **Thẩm định con người:** Đối chiếu tệp thô qua mã băm SHA-256 và cập nhật `review_status` (`verified`, `rejected`, `suppressed`, `resolved`).

### 2.2. Đồng bộ `Risk Score` (CS3) và bằng chứng thực nghiệm chọn ngưỡng (`Threshold Sweep`)

Adapter #11 (`phishing_monitor`) tái sử dụng mô hình chấm điểm rủi ro 2 lớp (`0–100`) từ Case Study 3 để đánh giá khả năng giả mạo thương hiệu, sau đó nối tiếp với `Admiralty Code` để đánh giá độ tin cậy bằng chứng (`B2`/`P1` nếu chỉ thu thập thụ động; nâng lên `A1`/`P0` nếu `httpx` xác nhận `LIVE` hoặc trùng feed `OpenPhish`/`Phishing.Database`).

Để tránh chọn ngưỡng cảnh báo theo cảm tính, kịch bản tái lập [threshold_sweep.py](../scripts/threshold_sweep.py) đã chạy phân tích ngoại tuyến (chỉ đọc, không sửa `data/cs3/`) trên `3.008` ứng viên (`candidates_scored.json`) và `30` mẫu thẩm định thực tế (`evaluation_summary.json`). Kết quả lưu đầy đủ kèm mã băm SHA-256 đầu vào tại [cs3_threshold_sweep.json](../scripts/results/cs3_threshold_sweep.json):

| Ngưỡng (`Risk Score >=`) | Cảnh báo / `3.008` | Lọc nhiễu (%) | `TP` | `FP` | `FN` | `Precision` (%) | `Recall` (%) | `F1` (%) | `FP_MARKMONITOR` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **40** | 1.611 | 46,44% | 8 | 5 | 0 | 61,54% | 100,00% | 76,19% | 5 |
| **50** *(Khuyến nghị mới)* | **1.278** | **57,51%** | **8** | **5** | **0** | **61,54%** | **100,00%** | **76,19%** | **5** |
| **60** *(Ngưỡng cũ CS3)* | 1.260 | 58,11% | 0 | 1 | 8 | 0,00% | 0,00% | 0,00% | 1 |
| **70** | 1.259 | 58,14% | 0 | 1 | 8 | 0,00% | 0,00% | 0,00% | 1 |
| **80** | 1.259 | 58,14% | 0 | 1 | 8 | 0,00% | 0,00% | 0,00% | 1 |

**Giải nghĩa các trường chính trong tệp bằng chứng [cs3_threshold_sweep.json](../scripts/results/cs3_threshold_sweep.json):**

| Trường JSON | Ý nghĩa kỹ thuật |
| :--- | :--- |
| `inputs` (`*_sha256`, `*_count`) | Tên tệp, số lượng dòng và mã băm SHA-256 của 2 tệp CS3 đầu vào (chứng minh không chỉnh sửa dữ liệu gốc). |
| `candidates_alerts` / `noise_reduction_pct` | Số ứng viên vượt ngưỡng trong `3.008` ứng viên CS3 và tỷ lệ % nhiễu đã lọc bỏ. |
| `eval_triggered` / `tp` / `fp` / `fn` | Trong `30` mẫu kiểm chứng thực tế: số mẫu vượt ngưỡng, số Đúng thật (`TP`), Báo nhầm (`FP`) và Bỏ sót trong `8` ca `TP` đã biết (`FN`). |
| `needs_review` / `fp_markmonitor` | Số mẫu chưa đủ bằng chứng chốt nhãn (`DEAD_NXDOMAIN` với `vt_malicious = 0`) và số ca báo nhầm thuộc tên miền bảo hộ chính chủ `MarkMonitor Inc.`. |
| `precision_pct` / `recall_pct` / `f1_pct` | Độ chính xác, độ phủ trên tập nhãn `TP` đã xác nhận và điểm trung bình điều hòa `F1`. |

**Phân tích định lượng hai chiều khi hiệu chỉnh ngưỡng mặc định từ `60` xuống `50`:**
- **Lợi ích đạt được:** Toàn bộ dải `50 <= risk_score < 60` gồm đúng `18` tên miền đạt `55` điểm (`brand_similarity +25` kết hợp `multi_lure_words +30` trên đuôi `.com`, ví dụ `myaccountpaypal.com`, `paypal-recovery.com`, `paypalrecovery.com`). Ngưỡng cũ `60` bỏ sót toàn bộ `8/8` ca `TP` đã được VirusTotal xác nhận trong nhóm này (`Recall = 0%`). Khi hạ ngưỡng mặc định trong `platform/config.yaml` xuống **`50`**, hệ thống chỉ tăng thêm `18 / 3.008` cảnh báo (`+0,6%`, mức lọc nhiễu vẫn giữ ở **`57,51%`**) nhưng bắt trọn **`8/8` ca `TP` (`Recall = 100%`, `F1 = 76,19%`)**.
- **Đánh đổi và giới hạn chấp nhận:**
  1. Phát sinh thêm `4` ca báo nhầm thuộc nhóm `FP_MARKMONITOR` ở mức `55` điểm (nâng tổng lên `5/5` ca `FP`), khẳng định không thể loại bỏ nhóm này bằng cách tăng ngưỡng điểm mà bắt buộc kết hợp **Allowlist thương hiệu và đối chiếu RDAP** trong Adapter #11.
  2. Chủ đích không phát cảnh báo tự động cho `333` ứng viên mức `45` điểm (`brand_similarity +25` + `single_lure_word +20`) và `1.397` ứng viên `< 40` điểm nhằm tránh tụt tỷ lệ lọc nhiễu xuống `46,44%` gây quá tải đội SOC.
- **Ranh giới áp dụng và giá trị phương pháp luận:** Dữ liệu, báo cáo và mã băm của **Case Study 3 gốc (ngưỡng `60`) được giữ nguyên toàn vẹn**. Việc hiệu chỉnh ngưỡng mặc định trong `platform/config.yaml` xuống `50` là bước cải tiến kế thừa trực tiếp từ phân tích định lượng ngoại tuyến, bảo đảm các tham số của nền tảng được lựa chọn dựa trên bằng chứng thực nghiệm thay vì áp đặt cảm tính.

## 3. Phân loại mức ưu tiên sự cố (`P0` / `P1` / `P2`) và căn cứ chuẩn quốc tế

Đây là nguồn quy định duy nhất cho mức ưu tiên xử lý sự cố trên toàn bộ `platform/` (mọi tham số cụ thể cấu hình động trong `platform/config.yaml` để doanh nghiệp tự hiệu chỉnh theo SLA nội bộ):

| Mức ưu tiên | Điều kiện kích hoạt mặc định | Hành động của hệ thống & SLA mặc định | Căn cứ chuẩn công nghiệp |
| :---: | :--- | :--- | :--- |
| **`P0` (Khẩn cấp)** | `NEW_ASSET` loại `secret`; cổng dịch vụ rủi ro cao mới mở (`8080/tcp`, `3306/tcp`, `5432/tcp`, `6379/tcp`, `27017/tcp`); `subdomain` nhạy cảm (`admin.`, `internal.`, `staging.`, `dev.`); tên miền Phishing đang `LIVE` có `Risk Score >= 50` (đạt `A1`). | Gửi cảnh báo tức thời 5 trường qua **Discord Webhook** + ghi `storage/alerts.log`; mục tiêu xử lý **$\le 1$ giờ**. | Khung phân loại sự cố khẩn cấp **NIST SP 800-61 Rev. 2**; khuyến nghị thu hồi bí mật lộ của **OWASP / GitHub Secret Scanning**. |
| **`P1` (Trung bình)** | Các `NEW_ASSET` còn lại; sự kiện `STATE_CHANGED` đổi `is_live`; dịch vụ Web thiếu Security Headers bắt buộc (`HSTS`, `CSP`, `X-Frame-Options`); chứng chỉ TLS còn hạn **$\le 30$ ngày**; tên miền thiếu bản ghi DNS `SPF`/`DMARC` hoặc `DMARC` để `p=none`; tên miền chính chủ còn hạn `RDAP` **$\le 30$ ngày**; tên miền Phishing thụ động (`B2`). | Hiển thị nổi bật trên Dashboard (không gửi báo động khẩn); mục tiêu xử lý **24–72 giờ**. | **OWASP ASVS / Secure Headers Project**; **RFC 7208 (`SPF`) & RFC 7489 (`DMARC`)**; khuyến nghị gia hạn 30 ngày của **Let's Encrypt** và quản trị tên miền **RDAP**. |
| **`P2` (Thông tin)** | Sự kiện `REMOVED_ASSET` (đóng cổng hoặc thu hồi bản ghi cũ). | Ghi nhận vào lịch sử kiểm kê và báo cáo định kỳ. | Quản trị cấu hình và kiểm kê tài sản theo **NIST SP 800-61 Rev. 2**. |

*(Cơ chế loại trừ chống nhờn cảnh báo: mọi thực thể được nhà phân tích gán trạng thái `suppressed` kèm lý do hợp lệ sẽ không kích hoạt lại cảnh báo `P0`/`P1` ở các chu kỳ tiếp theo.)*

## 4. Hệ thống 7 chỉ số vận hành (`KPI-01` đến `KPI-07`) và thời điểm hiển thị

### 4.1. Bảng ánh xạ công thức, ngưỡng mặc định và nguồn dữ liệu SQLite

Các ngưỡng mục tiêu dưới đây là **ngưỡng mặc định khởi điểm (Configurable Baseline)** theo thông lệ vận hành SOC, có thể tùy biến trong `config.yaml`. Hệ thống phân định rõ **5 chỉ số tự tính 100% từ SQLite** và **2 chỉ số phụ thuộc dữ liệu đầu vào bổ sung**:

| Mã KPI | Tên chỉ số | Công thức tính toán | Ngưỡng mặc định | Khả năng tự tính & nguồn lưu trữ trong `platform/` |
| :---: | :--- | :--- | :--- | :--- |
| `KPI-01` | Thời gian phát hiện trung bình (`MTTD`) | $\text{Avg}(t_{\text{detected}} - t_{\text{published}})$ | $\le 15$ phút (`CT log`); $\le 24$ giờ (Git) | **Tự tính có điều kiện:** Tính chính xác khi nguồn có dấu thời gian gốc (`not_before` CT log, thời điểm `commit` Git); nguồn không có mốc gốc trả về độ trễ chu kỳ quét. |
| `KPI-02` | Thời gian ứng phó khẩn cấp (`MTTR`) | $\text{Avg}(\text{resolved\_at} - \text{detected\_at})$ trên nhóm `P0` | $\le 60$ phút | **Tự tính 100%** từ bảng `assets` (`detected_at` lúc `Diff` phát hiện và `resolved_at` lúc bấm `Resolved`). |
| `KPI-03` | Tỷ lệ cảnh báo giả (`FP Rate`) | $\frac{\text{count}(\text{rejected})}{\text{count}(\text{verified}) + \text{count}(\text{rejected})} \times 100\%$ | $\le 20\%$ | **Tự tính 100%** từ cột `review_status` trong bảng `assets`. |
| `KPI-04` | Độ phủ kiểm kê tài sản (`Coverage`) | $\frac{\text{count}(\text{verified\_assets})}{\text{known\_assets\_count}} \times 100\%$ | $\ge 95\%$ | **Cần số đối chứng:** Chỉ tính % khi quản trị viên nhập `known_assets_count` trong bảng `projects`; nếu bỏ trống, trả `null` kèm tổng số tài sản phát hiện được. |
| `KPI-05` | Tỷ lệ trùng lặp nguồn (`Overlap`) | $\frac{|S_A \cap S_B|}{|S_A \cup S_B|} \times 100\%$ | Theo dõi định kỳ | **Tự tính 100%** từ bảng `asset_sources` kết hợp `tool_runs`. |
| `KPI-06` | Tỷ lệ tài liệu sạch `metadata` | $\frac{\text{tệp không lộ tác giả/GPS}}{\text{tổng tệp đã quét exiftool}} \times 100\%$ | $100\%$ | **Tự tính 100%** từ kết quả chạy `exiftool` (qua `file_path` hoặc `/upload-scan`) trong `tool_runs` và `assets`. |
| `KPI-07` | Tỷ lệ xử lý rủi ro Cao đúng SLA 24h | $\frac{\text{số } P0 \text{ có } MTTR \le 24\text{h}}{\text{tổng số } P0 \text{ xác nhận}} \times 100\%$ | $100\%$ trong 24 giờ | **Tự tính 100%** từ bảng `assets` (`priority = 'P0'`, `resolved_at`). |

### 4.2. Thời điểm hiển thị KPI và cấu trúc `kpi_summary.json`

Chỉ số KPI được tính theo thời gian thực khi truy cập màn hình `Diff, KPI & Report` (`/scans/{id}/diff`), gọi `GET /api/projects/{id}/kpi` hoặc xuất báo cáo định kỳ:
- **Sau phiên $T_1$:** Có ngay `KPI-05` (`Overlap`) và `KPI-06` (`Tỷ lệ PDF sạch`).
- **Sau khi nhà phân tích bấm `Verify`/`Reject`:** Có `KPI-03` (`FP Rate`) và `KPI-04` (nếu đã nhập `known_assets_count`).
- **Sau phiên $T_2$ phát sinh `P0` và bấm `Resolved`:** Có đủ `KPI-02` (`MTTR`) và `KPI-07` (`SLA 24h`).

```json
{
  "project_id": 1,
  "generated_at_utc": "2026-12-31T08:00:00Z",
  "kpi_01_mttd_minutes": 11.5,
  "kpi_02_mttr_minutes": 32.5,
  "kpi_03_false_positive_rate_pct": 16.7,
  "kpi_04_coverage_pct": 96.0,
  "kpi_05_avg_overlap_pct": 42.3,
  "kpi_06_clean_docs_rate_pct": 90.0,
  "kpi_07_high_risk_sla_pct": 100.0,
  "notes": {
    "kpi_01_basis": "ct_log_and_git_timestamps",
    "kpi_04_known_assets_count": 25
  }
}
```

## 5. Quy tắc phân tách giữa thuật toán cố định và cấu hình động

Để doanh nghiệp dễ tinh chỉnh theo khẩu vị rủi ro mà không sửa mã nguồn Python, toàn bộ hệ thống chấm điểm và KPI tách làm hai lớp:

| Lớp | Thành phần | Vị trí lưu trữ | Lý do phân tách |
| :--- | :--- | :--- | :--- |
| **Thuật toán cố định** | Phép trừ tập hợp $A(S_t) \setminus A(S_{t-1})$, luật kiểm tra nguồn độc lập chống nâng điểm ảo, công thức `FP Rate` / `MTTR` / `Overlap`. | `normalizer/admiralty.py`, `diff_engine/comparator.py`, `storage/kpi.py` | Là quy tắc toán học và logic bảo toàn tính đúng đắn, không thay đổi theo từng doanh nghiệp. |
| **Tham số cấu hình động** | Hạng nguồn mặc định từng Adapter, ngưỡng `phishing_risk_threshold` (`50`), danh sách cổng/tiền tố `P0`, Security Headers bắt buộc, ngưỡng hạn TLS (`30` ngày) và ngưỡng SLA 7 KPI. | `platform/config.yaml` (mẫu tại [04-trien-khai-lab-va-doanh-nghiep.md](04-trien-khai-lab-va-doanh-nghiep.md#L82-L143)) | Mỗi tổ chức có SLA và mức độ chấp nhận rủi ro khác nhau; chỉ cần chỉnh tệp YAML rồi khởi động lại. |
