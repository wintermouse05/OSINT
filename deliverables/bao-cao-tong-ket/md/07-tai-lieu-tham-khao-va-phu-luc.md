# Tài liệu Tham khảo và Phụ lục

## Danh mục Tài liệu Tham khảo

### Tiếng Việt

1. Chính phủ Việt Nam, *Nghị định 13/2023/NĐ-CP về Bảo vệ Dữ liệu Cá nhân*, 2023. Địa chỉ trực tuyến: `https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-dinh-13-2023-nd-cp-bao-ve-du-lieu-ca-nhan-119230516104357809.htm`.
2. Quốc hội Việt Nam, *Bộ Luật Hình sự số 100/2015/QH13 (sửa đổi, bổ sung 2017), Điều 288*, 2015. Địa chỉ trực tuyến: `https://thuvienphapluat.vn/van-ban/Trach-nhiem-hinh-su/Bo-luat-hinh-su-2015-296661.aspx`.
3. Quốc hội Việt Nam, *Luật An ninh mạng số 24/2018/QH14*, 2018. Địa chỉ trực tuyến: `https://thuvienphapluat.vn/van-ban/Cong-nghe-thong-tin/Luat-an-ninh-mang-2018-351416.aspx`.

### Tiếng Anh

4. R. Azevedo, I. Medeiros, and A. Bessani, "PURE: Generating Quality Threat Intelligence by Clustering and Correlating OSINT," in *2019 18th IEEE International Conference on Trust, Security and Privacy in Computing and Communications (TrustCom)*, pp. 483–490, IEEE, 2019.
5. M. Bazzell, *OSINT Techniques: Resources for Searching and Analyzing Online Information*, 10th ed. IntelTechniques, 2023.
6. Bellingcat, *Online Investigation Toolkit*. Địa chỉ trực tuyến: `https://docs.google.com/spreadsheets/d/18rtqh8EG2q1xBo2cLNyhIDuK9jrPGwYr9DI2UncoqJQ`.
7. European Parliament, *General Data Protection Regulation (GDPR), Regulation (EU) 2016/679*, 2016. Địa chỉ trực tuyến: `https://gdpr-info.eu/`.
8. N. A. Hassan and R. Hijazi, *Open Source Intelligence Methods and Tools: A Practical Guide to Online Intelligence*. New York, NY: Apress, 2018.
9. Maltego Technologies, *Maltego Basic (formerly Community Edition)*. Địa chỉ trực tuyến: `https://www.maltego.com/pricing/`.
10. S. Micallef, *SpiderFoot: Open Source Intelligence Automation*, GitHub Repository. Địa chỉ trực tuyến: `https://github.com/smicallef/spiderfoot`.
11. NATO, *NATO Open Source Intelligence Handbook*, 2001. Địa chỉ trực tuyến: `https://archive.org/details/nato-osint-handbook`.
12. OWASP Foundation, *OWASP Amass: In-Depth Attack Surface Mapping and Asset Discovery*. Địa chỉ trực tuyến: `https://github.com/owasp-amass/amass`.
13. OWASP Foundation, *OWASP Web Security Testing Guide (WSTG)*. Địa chỉ trực tuyến: `https://owasp.org/www-project-web-security-testing-guide/`.
14. Palo Alto Networks, *Cortex Xpanse: Active Attack Surface Management*. Địa chỉ trực tuyến: `https://www.paloaltonetworks.com/cortex/cortex-xpanse`.
15. J. Pastor-Galindo, P. Nespoli, F. G. Mármol, and G. M. Pérez, "The Not Yet Exploited Goldmine of OSINT: Opportunities, Open Challenges and Future Trends," *IEEE Access*, vol. 8, pp. 10282–10304, 2020.
16. ProjectDiscovery, *httpx: Fast and Multi-Purpose HTTP Toolkit*. Địa chỉ trực tuyến: `https://github.com/projectdiscovery/httpx`.
17. ProjectDiscovery, *Subfinder: Fast Passive Subdomain Enumeration Tool*. Địa chỉ trực tuyến: `https://github.com/projectdiscovery/subfinder`.
18. Z. Rice, *Gitleaks: Detect and Prevent Hardcoded Secrets in Git Repositories*. Địa chỉ trực tuyến: `https://github.com/gitleaks/gitleaks`.
19. SANS Institute, *SEC487: Open-Source Intelligence (OSINT) Gathering and Analysis*. Địa chỉ trực tuyến: `https://www.sans.org/cyber-security-courses/open-source-intelligence-gathering/`.
20. K. Scarfone, M. Souppaya, A. Cody, and A. Orebaugh, *Technical Guide to Information Security Testing and Assessment (NIST Special Publication 800-115)*, National Institute of Standards and Technology, 2008. Địa chỉ trực tuyến: `https://csrc.nist.gov/pubs/sp/800/115/final`.
21. Shodan, *Shodan Developer API Documentation*. Địa chỉ trực tuyến: `https://developer.shodan.io/api`.
22. T. Tomes, *Recon-ng: Full-Featured Web Reconnaissance Framework*. Địa chỉ trực tuyến: `https://github.com/lanmaster53/recon-ng`.
23. Whonix Project, *Whonix: Anonymizing Operating System Documentation*. Địa chỉ trực tuyến: `https://www.whonix.org/wiki/Documentation`.

## Phụ lục A: Quy tắc tác nghiệp và bảng kiểm trước phiên

Mọi phiên thực nghiệm tại phòng lab phải tuân thủ khung giới hạn tại `deliverables/pham-vi-roe/roe-va-pham-vi.md` và vượt qua đủ sáu mục kiểm tra trước khi chạy lệnh như trình bày tại Bảng A.1.

**Bảng A.1:** Bảng kiểm an toàn bắt buộc trước mỗi phiên thực nghiệm.

| STT | Hạng mục kiểm tra trước phiên | Trạng thái |
| :--- | :--- | :--- |
| 01 | Máy host đã bật Proton VPN giao thức WireGuard và kích hoạt Kill Switch | Bắt buộc |
| 02 | Whonix Gateway và máy ảo Kali Linux đã khôi phục về snapshot `clean-baseline` | Bắt buộc |
| 03 | Trình duyệt Firefox ESR mở đúng hồ sơ Container riêng cho kịch bản và tắt WebRTC | Bắt buộc |
| 04 | Đồng hồ ghi nhật ký sử dụng chuẩn UTC qua lệnh `date -u` | Bắt buộc |
| 05 | Mục tiêu thực thi nằm đúng trong hồ sơ phạm vi của nghiên cứu tình huống tương ứng | Bắt buộc |
| 06 | Không lưu cứng khóa API trong mã nguồn; chuẩn bị lệnh `sha256sum` đóng gói | Bắt buộc |

Việc đối chiếu đầy đủ sáu hạng mục tại Bảng A.1 giúp ngăn chặn rò rỉ địa chỉ IP thật qua kênh DNS hoặc WebRTC, đồng thời bảo đảm môi trường thu thập sạch giữa các kịch bản. Nếu bất kỳ mục nào không đạt trạng thái bắt buộc, phiên thực nghiệm phải dừng lại để khắc phục trước khi khởi tạo truy vấn ra mạng bên ngoài.

## Phụ lục B: Cấu trúc bộ ba biểu mẫu chuẩn OSINT

Bộ biểu mẫu chuẩn hóa tại `deliverables/bieu-mau/` gồm ba thành phần liên kết chặt chẽ với nhau nhằm đồng bộ quy trình ghi nhận thủ công và tự động:
- **`mau-bao-cao-osint.md`:** Gồm 7 mục chuẩn hóa từ thông tin hồ sơ (phân loại chia sẻ thông tin TLP, mốc UTC), tóm tắt kết quả, phạm vi và công cụ, sơ đồ liên kết, bảng phát hiện gắn Admiralty Code, chỉ số định lượng, khuyến nghị theo mức độ ưu tiên và phụ lục danh mục bằng chứng kèm mã băm SHA-256.
- **`mau-nhat-trinh-dieu-tra.md`:** Chuẩn hóa cấu trúc ghi nhật ký từng phiên thao tác gồm mốc bắt đầu và kết thúc UTC, lệnh chạy, tham số đã che khóa API, mã thoát và đường dẫn tệp đầu ra thô.
- **`mau-so-do-pivot.md`:** Quy định ký hiệu chuẩn phân tách nút thực thể đã xác minh (viền liền) với nút đang ở dạng giả thuyết (viền đứt) nhằm loại trừ sai sót khi diễn giải liên kết.

## Phụ lục C: Lược đồ cơ sở dữ liệu SQLite và mẫu JSON Adapter

Lược đồ SQLite trong tệp `platform/db/schema.sql` định nghĩa sáu bảng chính cùng bốn chỉ mục kết hợp phục vụ lưu trữ bất biến và đối chiếu biến động cho công cụ điều phối Orchestrator:

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    target_scope TEXT NOT NULL, -- JSON array cac pham vi cho phep
    roe_ref TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    tools_selected TEXT NOT NULL, -- JSON array danh sach Adapter
    started_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    finished_at TEXT
);

CREATE TABLE IF NOT EXISTS tool_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scan_id INTEGER NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
    tool_name TEXT NOT NULL,
    version TEXT,
    exit_code INTEGER,
    duration_ms INTEGER,
    status TEXT NOT NULL,
    error_msg TEXT
);

CREATE TABLE IF NOT EXISTS raw_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tool_run_id INTEGER NOT NULL REFERENCES tool_runs(id) ON DELETE CASCADE,
    raw_path TEXT NOT NULL,
    sha256 TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    captured_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scan_id INTEGER NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
    asset_type TEXT NOT NULL,
    value TEXT NOT NULL,
    is_live INTEGER NOT NULL DEFAULT 0,
    admiralty_score TEXT NOT NULL DEFAULT 'F6',
    review_status TEXT NOT NULL DEFAULT 'unverified',
    UNIQUE (scan_id, asset_type, value)
);

CREATE TABLE IF NOT EXISTS asset_sources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id INTEGER NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    tool_run_id INTEGER NOT NULL REFERENCES tool_runs(id) ON DELETE CASCADE,
    discovered_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    raw_snippet TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_assets_scan_type_val
    ON assets (scan_id, asset_type, value);
CREATE INDEX IF NOT EXISTS idx_assets_review_score
    ON assets (scan_id, review_status, admiralty_score);
CREATE INDEX IF NOT EXISTS idx_asset_sources_tool
    ON asset_sources (tool_run_id, asset_id);
CREATE INDEX IF NOT EXISTS idx_scans_project_started
    ON scans (project_id, started_at DESC);
```

Lược đồ SQLite trên sử dụng khóa ngoại liên kết tầng kèm tùy chọn `ON DELETE CASCADE` để bảo đảm tính toàn vẹn tham chiếu khi dọn dẹp dự án thử nghiệm, đồng thời ép chuẩn dấu thời gian UTC dạng ISO 8601 thông qua hàm `strftime`. Ràng buộc duy nhất `UNIQUE (scan_id, asset_type, value)` kết hợp bảng trung gian `asset_sources` cho phép gộp trùng lặp tài sản mà không mất dấu vết công cụ phát hiện.

Mẫu bản ghi chuẩn hóa thống nhất đầu ra giữa các Adapter trước khi nạp vào bảng `assets`:

```json
{
  "case_id": 2,
  "scan_id": 14,
  "asset_type": "subdomain",
  "value": "dev.osint-lab-cs2.tech",
  "source_tool": "subfinder",
  "captured_at": "2027-01-12T08:15:30Z",
  "raw_artifact_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "admiralty_score": "A1"
}
```

## Phụ lục D: Danh mục bằng chứng Case Study 1

Bảng D.1 liệt kê các bằng chứng hiện có của Case Study 1; cột mã băm SHA-256 được chốt đầy đủ vào tệp `evidence.sha256` khi hoàn tất đối chiếu và đóng gói bộ tệp thô gốc gồm `scan_lab.py`, `gitleaks_report.json` và thư mục `gist_repo/`.

**Bảng C.1:** Danh mục mã nguồn, nhật ký và tệp bằng chứng lưu trữ.

| Mã | Tên tệp | Giai đoạn | Nội dung minh chứng |
| :--- | :--- | :--- | :--- |
| EV-01 | `account-proton-email.png` | Thiết lập | Hộp thư xác minh đăng ký Pastebin |
| EV-02 | `account-pastebin.png` | Thiết lập | Hồ sơ Pastebin sạch trước đặt mồi |
| EV-03 | `duck-dns.png`, `duckdns_dig.txt` | Thiết lập | Cấu hình DuckDNS đã che và bản ghi A |
| EV-04 | `create_token_canary.png`, `alert-Canary.png` | Thiết lập | Tạo DNS Canarytoken và cảnh báo thử |
| EV-05 | `fake-data.png`, `lab.env` | Thiết lập | Nội dung tệp cấu hình giả lập |
| EV-06 | `post-pastebin.png` | Đặt mồi | Bài đăng `OSINT-LAB-CS1-env` trên Pastebin |
| EV-07 | `scan_log.png` | Thu thập | Nhật ký chạy `scan_lab.py` |
| EV-08 | `gitleaksRp.png` | Thu thập | Kết quả quét Gitleaks phát hiện khóa giả |
| EV-09 | `sherlock.png`, `sherlock` | Thu thập | Kết quả Sherlock 44 liên kết |
| EV-10 | `canary_alerts.csv`, `canary_alerts_map.png` | Phân tích | Dữ liệu 50 cảnh báo DNS và bản đồ phân bố |

Mười mã bằng chứng trong Bảng D.1 bao phủ xuyên suốt bốn pha thực nghiệm từ lúc tạo tài khoản sạch, đặt dữ liệu mồi cho tới thu thập và phân tích chuỗi truy vấn Canarytoken. Việc đánh mã định danh duy nhất cho từng nhóm tệp tạo thuận lợi cho bước tham chiếu chéo trong bảng đánh giá Admiralty Code.

## Phụ lục E: Cam kết đạo đức nghiên cứu và minh chứng sở hữu hạ tầng

### E.1. Năm điều khoản cam kết đạo đức và tuân thủ pháp lý

Nhóm sinh viên thực hiện đề tài *Nghiên cứu bộ công cụ OSINT: Các kỹ thuật thu thập và phân tích thông tin nguồn mở phục vụ điều tra và phòng thủ an ninh mạng* cam kết tuân thủ nghiêm ngặt năm điều khoản đạo đức và pháp lý xuyên suốt quá trình nghiên cứu và bảo vệ đồ án:

1. **Tuân thủ tuyệt đối phạm vi ROE:** Mọi công cụ thu thập chủ động ở mức nhẹ (`httpx-toolkit`, `curl`, `onionscan`) chỉ được thực thi trên hạ tầng, tài khoản thử nghiệm hoặc dịch vụ ẩn do chính nhóm khởi tạo và sở hữu; tuyệt đối không quét cổng, dò tìm lỗ hổng (`nmap`, `masscan`, `nuclei`, `hydra`, `sqlmap`) lên máy chủ hoặc dải mạng bên ngoài chưa được ủy quyền.
2. **Bảo vệ dữ liệu cá nhân và tuân thủ pháp luật Việt Nam:** Nghiêm chỉnh chấp hành Luật An ninh mạng số 24/2018/QH14, Điều 288 Bộ luật Hình sự 2015 và Nghị định 13/2023/NĐ-CP. Dữ liệu thu thập chỉ giới hạn ở thông tin công khai phục vụ mục tiêu phòng thủ; toàn bộ tên người, email ngoài phạm vi, khóa API, số thẻ thanh toán và đường dẫn hệ điều hành thật đều được che mờ trước khi đưa vào báo cáo.
3. **Không khai thác vượt quyền và không giữ danh tính giả danh bên thứ ba:** Không sử dụng mật khẩu, token hoặc điểm yếu cấu hình phát hiện từ kho dữ liệu mở để đăng nhập hoặc trích xuất dữ liệu; không tạo tài khoản giả danh bên thứ ba trong các kịch bản tự động.
4. **An toàn gián tiếp với liên kết độc hại:** Trong nghiên cứu tình huống phòng thủ lừa đảo (Case Study 3), mọi quan sát giao diện nghi ngờ đều thực hiện gián tiếp qua sandbox `urlscan.io` trong môi trường trình duyệt cô lập trên Whonix và Kali Linux, không truy cập trực tiếp từ mạng máy host cá nhân.
5. **Trung thực dữ liệu và bảo toàn chuỗi lưu vết SHA-256:** Tách bạch minh bạch giữa số liệu thật đã thực nghiệm (Case Study 1) với các bộ số liệu thiết kế phục vụ kiểm chứng (Case Study 2, Case Study 3, 15 công cụ và Orchestrator); bảo toàn dữ liệu thô kèm dấu thời gian UTC và mã băm SHA-256.

### E.2. Danh mục theo dõi minh chứng quyền sở hữu hạ tầng

Để phục vụ đối chiếu tính hợp pháp trước hội đồng bảo vệ, Bảng E.1 theo dõi trạng thái hồ sơ sở hữu đối với toàn bộ hạ tầng thử nghiệm của đồ án; thông tin thanh toán cá nhân trên bản gốc hóa đơn được che mờ theo quy tắc trong ROE và lưu riêng tại `_local/raw_unredacted/`.

**Bảng D.1:** Danh mục tài sản thử nghiệm tự sở hữu phục vụ thực nghiệm.

| Mã | Tài sản thử nghiệm | Hình thức sở hữu | Minh chứng và trạng thái |
| :--- | :--- | :--- | :--- |
| OWN-01 | `osint-lab.duckdns.org` và `osinlab353` | Tên miền động DuckDNS, tài khoản Gist/Pastebin lab | Ảnh cấu hình đã che token (`duck-dns.png`, đã có) |
| OWN-02 | Tên miền `osint-lab-cs2.tech` | Tên miền đăng ký riêng thuộc quyền sở hữu nhóm | Biên nhận đăng ký và minh chứng cấu hình bản ghi DNS tại trang quản trị tên miền đã ẩn danh thông tin tài khoản |
| OWN-03 | Máy chủ đám mây `203.0.113.10` | Máy chủ đám mây thuộc quyền quản trị nhóm | Hóa đơn dịch vụ đã che số thẻ và ảnh màn hình quản trị máy chủ |
| OWN-04 | Dịch vụ ẩn `.onion` thử nghiệm | Container cô lập trong mạng nội bộ Whonix | Tệp cấu hình cục bộ phục vụ kiểm tra `onionscan` ngoại tuyến |

Danh mục sở hữu tại Bảng E.1 bảo đảm mọi mục tiêu kiểm thử chủ động mức nhẹ đều có hồ sơ chứng minh quyền kiểm soát hợp pháp trước khi thực thi. Các bản sao biên nhận và tệp ảnh cấu hình đã ẩn danh thông tin cá nhân được lưu đồng bộ cùng gói bằng chứng của từng tình huống.

### E.3. Xác nhận cam kết thực hiện

Bảng E.2 ghi nhận thông tin thành viên nhóm thực hiện và giảng viên hướng dẫn tham gia phê duyệt phạm vi nghiên cứu của đề tài.

**Bảng D.2:** Xác nhận trách nhiệm thực hiện của nhóm sinh viên.

| Vai trò | Họ và tên / Mã số | Ghi chú xác nhận |
| :--- | :--- | :--- |
| Sinh viên thực hiện 1 | Nguyễn Phan Hùng Linh (23127081) | Cam kết tuân thủ ROE |
| Sinh viên thực hiện 2 | Đỗ Duy Đông (23127171) | Cam kết tuân thủ ROE |
| Sinh viên thực hiện 3 | Lương Văn Dũng (23127353) | Cam kết tuân thủ ROE |
| Sinh viên thực hiện 4 | Trần Hữu Nghĩa (23127437) | Cam kết tuân thủ ROE |
| Giảng viên hướng dẫn 1 | ThS. Đỗ Hoàng Cường | Phê duyệt phạm vi thực nghiệm |
| Giảng viên hướng dẫn 2 | ThS. Huỳnh Thụy Bảo Trân | Phê duyệt phạm vi thực nghiệm |

Bản xác nhận tại Bảng E.2 là cơ sở trách nhiệm pháp lý và học thuật chung cho toàn bộ thành viên nhóm thực hiện xuyên suốt giai đoạn xây dựng phòng lab, vận hành công cụ và công bố kết quả nghiên cứu.
