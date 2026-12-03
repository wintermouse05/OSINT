# Sổ tay Kỹ thuật từ Gốc: Case Study 1 (`01-ke-hoach-va-thiet-lap.md` và `02-bao-cao-dieu-tra.md`)

> **Cách sử dụng:** Đọc song song từng mục của tài liệu này với `01-ke-hoach-va-thiet-lap.md` (Phần I) và `02-bao-cao-dieu-tra.md` (Phần II). Mọi mục đều mở đầu bằng **chức năng của phần đó trong tổng thể kịch bản**, sau đó giải nghĩa từng khái niệm từ nền tảng (**Bản chất -> Cơ chế hoạt động -> Ví dụ cụ thể -> Vai trò**). Các khái niệm hạ tầng lab đã có trong `lab_giaithich.md` (VirtualBox, Whonix Gateway, Tor, `UTC`, `SHA-256`, Snapshot `clean-baseline`) không lặp lại tại đây.

---

## BẢN ĐỒ TOÀN CẢNH CASE STUDY 1 (ĐỌC TRƯỚC KHI BẮT ĐẦU)

Case Study 1 mô phỏng sự cố một lập trình viên vô tình đăng công khai tệp cấu hình chứa thông tin đăng nhập lên Internet. Sau khi đặt dữ liệu mồi xong, nhóm thực nghiệm đóng **hai vai** song song:

1. **Vai Điều tra viên OSINT:** Dùng công cụ thụ động (`Dork`, `HIBP`, `Gitleaks`, `Sherlock`) đi tìm xem dữ liệu có bị lộ không, lộ khóa gì, và từ dấu vết đó lần ngược ra các tài khoản liên quan (`Pivot`).
2. **Vai Người đặt bẫy giám sát:** Nhúng bẫy `Canary DNS` vào tệp mồi để quan sát xem các hệ thống quét tự động (`bot`/`crawler`) ngoài Internet có tự động tải tệp về đọc và phân giải tên miền hay không.

```mermaid
flowchart LR
    S0["Bước 0: Đặt mồi\n(Pastebin + GitHub Gist)"] --> S1["Bước 1: Dork\n(Tìm trên Google/DDG)"]
    S0 --> S2["Bước 2: HIBP\n(Kiểm tra lộ email)"]
    S0 --> S3["Bước 3: Gitleaks\n(Quét repo Gist -> Ra khóa giả + username)"]
    S3 --> S4["Bước 4: Sherlock\n(Cầm username lần ra Pastebin)"]
    S0 --> S5["Bước 5: Canary DNS\n(Đo bot tự động quét lại mỗi 5 giờ)"]
```

---

# PHẦN I. ĐỌC SONG SONG VỚI `01-ke-hoach-va-thiet-lap.md`

## 1. Thông tin chung

**Chức năng trong tổng thể:** Cố định khung thời gian, múi giờ chuẩn `UTC` và môi trường máy ảo sạch trước khi chạy để mọi bằng chứng thu thập ở các bước sau đều có cùng một mốc đối chiếu thời gian và không bị nhiễu từ môi trường host.

---

## 2. Kịch bản và Thiết kế Dữ liệu Mồi (Mục 2 trong File `01`)

**Chức năng trong tổng thể:** Định nghĩa toàn bộ bài toán giả lập, giải thích cấu trúc bản rõ của tệp mồi và vai trò từng biến bên trong trước khi đi vào các bước thao tác tạo lập ở Mục 4.

### 2.1. Tệp `.env`, Rò rỉ bí mật (`Credential Exposure`), `Pastebin` và `GitHub Gist`

1. **Tệp `.env` và Rò rỉ bí mật xác thực (`Credential Exposure`):**
   - **Bản chất:** Trong lập trình phần mềm, các thông số nhạy cảm như địa chỉ cơ sở dữ liệu (`DB_HOST`), mật khẩu (`DB_PASS`), khóa API (`API_KEY`) được tách khỏi mã nguồn để lưu vào tệp biến môi trường `.env` (*Environment*).
   - **Cơ chế lộ lọt:** Khi lập trình viên sao chép nội dung tệp `.env` lên trang chia sẻ văn bản để hỏi lỗi hoặc quên thêm `.env` vào `.gitignore` khiến `git add . && git push` đẩy cả thông tin xác thực lên kho công khai, mọi chuỗi bí mật bên trong lập tức bị phơi bày trên Internet.
2. **`Pastebin`:**
   - **Bản chất:** Dịch vụ web cho phép người dùng dán một đoạn văn bản hoặc mã nguồn bất kỳ và tạo ngay một đường dẫn công khai để chia sẻ.
   - **Cơ chế:** Pastebin lưu nội dung như một trang văn bản phẳng đơn lẻ (`OSINT-LAB-CS1-env`).
   - **Ví dụ cụ thể:** Sau khi dán `lab.env` và nhấn `Create New Paste`, Pastebin sinh ra liên kết dạng `https://pastebin.com/<ma-paste>` (và bản thô `https://pastebin.com/raw/<ma-paste>`). Nếu sửa hoặc xóa bài, Pastebin không giữ lại lịch sử `git commit` hay lộ email cá nhân trong cấu hình Git.
3. **`GitHub Gist`:**
   - **Bản chất:** Dịch vụ chia sẻ đoạn mã nhanh của GitHub, nhưng bên dưới mỗi Gist là một **Git repository đầy đủ**.
   - **Cơ chế:** Khác với Pastebin, GitHub Gist lưu toàn bộ lịch sử thay đổi (`git commit`) kèm tên tác giả (`Author`), địa chỉ email (`Email`) và dấu thời gian (`Date`).
   - **Ví dụ cụ thể:** Với Gist công khai tại `https://gist.github.com/osinlab353/<gist-id>`, bất kỳ ai cũng có thể chạy `git clone https://gist.github.com/<gist-id>.git` về máy rồi chạy `git log -p` để đọc lại các phiên bản `config.env` cũ cùng email `osintlab123@protonmail.com` gắn trong metadata commit.

### 2.2. Bản rõ dữ liệu mồi và vai trò từng thành phần

Hai tệp mồi (`lab.env` trên Pastebin và `config.env` trên GitHub Gist) dùng chung phần lớn các biến giả lập nhưng khác nhau ở dòng `8` (`API_KEY`), phục vụ hai mục đích tách biệt:

- **`DB_HOST=db-sandbox.osint-lab.duckdns.org` (Mục tiêu giả — KHÔNG báo động):** Đóng vai máy chủ cơ sở dữ liệu nội bộ để tệp `.env` giống cấu hình thật, đồng thời làm **từ khóa tìm kiếm duy nhất** cho công cụ `Dork` (`site:pastebin.com "osint-lab.duckdns.org"`) không bị trùng với bài của người khác.
- **`CANARY_DNS=eey9unjzh3rvce4lqafzhpt0x.canarytokens.com` (Dây bẫy — CÓ báo động):** Khác hoàn toàn với `DuckDNS` ở trên, đây mới là thành phần phát sinh cảnh báo; hễ có bot ngoài Internet đọc tệp mồi và thử phân giải tên miền này, máy chủ Canarytokens sẽ ghi log và gửi email về hộp thư lab.
- **`API_KEY` (`AKIA_FAKE_LAB_KEY_01` so với `AKIA1234567890ABCDEF`):** Bản Pastebin dùng chuỗi giữ chỗ có dấu `_` để kiểm chứng `Dork` và bẫy DNS; bản Gist dùng chuỗi gồm tiền tố `AKIA` + `16` ký tự chữ hoa/số khớp đúng định dạng khóa AWS để kiểm chứng `Gitleaks` nhận diện bí mật bằng Regex và Entropy.
- **`DB_PASS` và `SMTP_PASS` (`LabTest!2025_Case01`):** Mật khẩu gán biến thông thường dùng để kiểm tra giới hạn độ phủ của các quy tắc quét mặc định.
- **OSINT Thụ động (`Passive OSINT`) và Xoay trục (`Pivot`):** Thay vì dùng `nmap` quét thẳng vào IP `45.87.213.227` (chủ động), điều tra viên chỉ truy vấn bộ máy tìm kiếm, repo công khai và DNS công cộng (thụ động), sau đó lấy `username: osinlab353` từ commit Gist để lần ngược sang tài khoản `https://pastebin.com/u/osinlab353` (`Pivot`).

---

## 3. Phạm vi và Quy tắc An toàn (Mục 3 trong File `01`)

**Chức năng trong tổng thể:** Khoanh vùng ranh giới pháp lý và đạo đức nghiên cứu (`ROE - Rules of Engagement`), bảo đảm toàn bộ tài sản kiểm thử đều thuộc sở hữu lab và mọi công cụ không xâm phạm tài khoản bên thứ ba.

- **Tài sản trong phạm vi (`In-Scope`):** Chỉ gồm `osintlab123@protonmail.com`, `osinlab353`, `osint-lab.duckdns.org` và hostname Canarytoken do lab tạo.
- **Dữ liệu Mồi giả lập (`Decoy Data`):** Gắn banner `# FAKE DATA - ACADEMIC LAB` để khẳng định không chứa bất kỳ khóa thật nào; cấm dùng thông tin tìm được để thử đăng nhập trái phép và cấm điều tra sâu vào tài khoản người lạ trùng tên trên Sherlock.

---

## 4. Quy trình Thiết lập Hiện trường (Mục 4 trong File `01`)

> *Số mục `4.1`, `4.2`, `4.3` dưới đây khớp 1-1 với Mục 4 trong `01-ke-hoach-va-thiet-lap.md`.*

### 4.1. Khởi tạo danh tính lab và tên miền mồi

**Chức năng trong tổng thể:** Tạo bộ danh tính giả lập sạch cho người đóng vai lập trình viên (chưa từng đăng bài nào) và dựng tên miền `osint-lab.duckdns.org` để chuẩn bị từ khóa mục tiêu cho giai đoạn Dork.

1. **Tạo danh tính sạch (`account-proton-email.png`, `account-pastebin.png`):**
   - Dùng hộp thư `osintlab123@protonmail.com` đăng ký cùng tên người dùng `osinlab353` trên Pastebin và GitHub để tạo liên kết nhất quán cho bước Pivot về sau.
   - Ảnh hộp thư ghi nhận mốc `09:47` ngày `01/11/2026`, còn ảnh hồ sơ Pastebin hiển thị `My Pastes: Nothing here yet...` nhằm chứng minh tài khoản sạch trước khi đặt mồi.
2. **Dịch vụ `DuckDNS` (`osint-lab.duckdns.org`), Bản ghi `A`, `TTL 60s` và Lệnh `dig`:**
   - **Tên miền & Bản ghi `A` (`Address Record`):** Hệ thống DNS dịch tên miền dễ nhớ sang địa chỉ IPv4 32-bit thông qua Bản ghi `A`.
   - **`DuckDNS`:** Dịch vụ Dynamic DNS miễn phí cho phép gán tên miền phụ `osint-lab.duckdns.org` về địa chỉ IPv4 bất kỳ (`45.87.213.227`) mà không cần mua tên miền thương mại.
   - **`TTL` (`Time To Live = 60 giây`):** Thời gian tối đa DNS Resolver được phép lưu đệm kết quả trước khi hỏi lại máy chủ gốc. Kiểm tra lặp lại lúc `12/11/2026 07:47:55 UTC` vẫn trả về `45.87.213.227` với `TTL 60s` chứng minh tên miền hoạt động liên tục suốt thời gian quan sát.
   - **Lệnh `dig osint-lab.duckdns.org A +noall +answer | tee ~/osint-cases/case-01/raw/duckdns_dig.txt`:**
     - `dig`: Công cụ dòng lệnh gửi truy vấn hỏi hệ thống DNS thông qua `DNSPort` của Whonix Gateway.
     - `osint-lab.duckdns.org A`: Tên miền cần hỏi và loại bản ghi IPv4 (`A`).
     - `+noall +answer`: Tắt các khối tiêu đề phụ (`HEADER`, `AUTHORITY`) và chỉ in phần `ANSWER SECTION` chứa kết quả IP.
     - `| tee <đường-dẫn>`: Đường ống (`|`) đưa kết quả qua `tee` để vừa in ra màn hình terminal chụp ảnh, vừa tạo mới (ghi đè nếu đã có) tệp văn bản lưu kết quả.
     - `~`: Ký hiệu viết tắt thư mục cá nhân (*home directory*) của người dùng hiện tại trên Linux (`/home/kali`).
     ```text
     osint-lab.duckdns.org.  60  IN  A  45.87.213.227
     ```
- **Hướng dẫn thực hành từng bước (`4.1`):**
  1. Mở Firefox ESR trong container `CS1`, đăng ký hộp thư `osintlab123@protonmail.com` trên `proton.me`.
  2. Dùng hộp thư này đăng ký tài khoản `osinlab353` trên `pastebin.com` và `github.com`, mở email xác minh lúc `09:47` rồi truy cập trang `My Profile` của Pastebin để chụp ảnh trạng thái `My Pastes: Nothing here yet...`.
  3. Đăng nhập `duckdns.org`, nhập tên miền phụ `osint-lab` vào ô `sub domain`, bấm `add domain` và kiểm tra ô `current ip` trỏ về `45.87.213.227`.
  4. Mở terminal trên Kali Linux chạy `dig osint-lab.duckdns.org A +noall +answer | tee ~/osint-cases/case-01/raw/duckdns_dig.txt` để xác nhận phân giải IP hoạt động.

### 4.2. Cấu hình DNS Canarytoken và dữ liệu mồi

**Chức năng trong tổng thể:** Tạo chuông báo động thụ động (`Canary DNS`), bắn thử một lần để xác nhận đường gửi email hoạt động, rồi soạn hai tệp `.env` mồi và lấy mã băm `SHA-256` gốc trước khi công khai.

1. **Luồng phân giải DNS bình thường vs Bẫy `Canary DNS`:**
   - Khi một chương trình hỏi IP của tên miền bất kỳ, truy vấn đi qua **DNS Resolver trung gian** (của nhà mạng, Google `8.8.8.8`, Cloudflare `1.1.1.1` hoặc AWS) rồi mới tới **Máy chủ DNS có thẩm quyền (`Authoritative DNS`)** quản lý tên miền đó.
   - Khi tạo token trên `canarytokens.org`, tên miền `eey9unjzh3rvce4lqafzhpt0x.canarytokens.com` được trỏ về máy chủ `Authoritative DNS` của Canarytokens. Nhúng chuỗi này vào tệp mồi mà không cần mở cổng web trên máy cá nhân.
   - **Ví dụ cụ thể cách kích hoạt:** Một bot chạy trên máy chủ AWS Ashburn (`AS14618`) tải tệp mồi về, trích xuất tên miền và gọi hàm phân giải DNS (như `socket.gethostbyname(...)`). Yêu cầu đi qua Resolver nội bộ của AWS (`3.239.157.88`) -> Canarytokens nhận truy vấn và gửi email báo `Source IP: 3.239.157.88`.

```mermaid
sequenceDiagram
    participant Bot as Bot / Scanner trên Internet
    participant Res as DNS Resolver (AWS / Google / Cloudflare)
    participant Auth as Máy chủ DNS của Canarytokens
    participant Mail as Hộp thư ProtonMail Lab

    Bot->>Res: Hỏi IP của eey9unjzh3rvce4lqafzhpt0x.canarytokens.com
    Res->>Auth: Chuyển tiếp truy vấn DNS
    Auth-->>Res: Trả lời giả
    Auth->>Mail: Ghi nhận IP của Resolver + Giờ UTC và gửi Alert
```

   - **Giới hạn cốt lõi (`create_token_canary.png`):** IP ghi nhận luôn là **IP của DNS Resolver**, không phải IP máy chủ gốc chạy bot; đồng thời dùng chung một token cho hai kênh nên không tách được bot lấy tệp từ Pastebin hay Gist.
2. **Hướng dẫn thực hành từng bước (`4.2` — tạo Canarytoken, kiểm thử và băm tệp mồi):**
   1. Truy cập `canarytokens.org/generate`, tại danh sách loại token chọn `DNS token`.
   2. Nhập `osintlab123@protonmail.com` vào ô email nhận cảnh báo, nhập `OSINT-LAB-CS1` vào ô `Reminder`, bấm `Create my Canarytoken` và sao chép hostname `eey9unjzh3rvce4lqafzhpt0x.canarytokens.com`.
   3. Mở terminal trên Kali Linux chạy `dig eey9unjzh3rvce4lqafzhpt0x.canarytokens.com` để bắn thử một truy vấn DNS, kiểm tra hộp thư ProtonMail nhận được email `alert-Canary.png` (`Source IP 45.87.213.228`, cùng dải `M247 Tokyo` với VPN lúc setup) rồi đánh dấu loại trừ email thử này khỏi tập `50` cảnh báo sau này.
   4. Soạn `lab.env` và `config.env` bằng trình soạn thảo `nano` hoặc `cat << 'EOF'`, sau đó chạy `sha256sum lab.env config.env > ~/osint-cases/case-01/raw/seed-files.sha256`:
      - `sha256sum`: Đọc từng byte của `lab.env` và `config.env` để tính chuỗi băm 64 ký tự hex.
      - Toán tử `>`: Chuyển hướng luồng xuất chuẩn (`stdout`) ghi trực tiếp vào tệp `seed-files.sha256` (nếu tệp đã tồn tại sẽ bị ghi đè hoàn toàn, khác với `>>` dùng để ghi nối tiếp).

### 4.3. Đăng tải dữ liệu mồi lên nền tảng công khai

**Chức năng trong tổng thể:** Công khai hai tệp mồi lên Pastebin (`01/11/2026`) và GitHub Gist (`07/11/2026 14:26:31Z`) để tạo dữ liệu thực nghiệm cho giai đoạn thu thập ở File `02`.

- **Cơ chế `Git Commit` trên `GitHub Gist`:** Khi chạy `git commit` và `git push`, Git đóng gói `config.env` cùng `Author Name` (`osinlab353`), `Author Email` (`osintlab123@protonmail.com`) và dấu thời gian `UTC` thành đối tượng commit bất biến (`b94dae719c8ff948bbd8104d17c187325d256216`). Dù có xóa tệp ở commit sau, lịch sử commit cũ vẫn còn nguyên để `Gitleaks` đọc được.
- **Hướng dẫn thực hành từng bước (`4.3` — đăng Pastebin và đẩy GitHub Gist):**
  1. Trên Pastebin (trong container `CS1`), nhấn `+ paste`, dán nội dung `lab.env`, đặt `Paste Name / Title` là `OSINT-LAB-CS1-env`, chọn `Paste Expiration = Never`, `Paste Exposure = Public` rồi bấm `Create New Paste`.
  2. Trên GitHub Gist, tạo một Gist công khai mới, sao chép đường dẫn clone (`.git`) và chạy chuỗi lệnh đẩy `config.env` từ Kali Linux:
     - `mkdir -p ~/osint-cases/case-01/raw/gist_repo`: Tạo thư mục làm việc; cờ `-p` (*parents*) tự động tạo luôn các thư mục cha còn thiếu và không báo lỗi nếu thư mục đã tồn tại.
     - `cd ~/osint-cases/case-01/raw/gist_repo`: Lệnh *change directory* chuyển thư mục làm việc hiện tại của terminal vào `gist_repo`.
     - `git init`: Khởi tạo kho Git cục bộ (tạo thư mục ẩn `.git/`) để bắt đầu theo dõi lịch sử phiên bản.
     - `git config user.name` và `git config user.email`: Gắn tên `osinlab353` và email `osintlab123@protonmail.com` vào cấu hình cục bộ của repo để ghi vào metadata commit.
     - `cp ../config.env .`: Lệnh *copy* sao chép tệp `config.env` từ thư mục cha (`..` là `raw/`) vào thư mục hiện tại (`.` là `gist_repo/`).
     - `git add config.env`: Đưa tệp `config.env` vào vùng đệm (*staging area*) chuẩn bị đóng gói commit.
     - `git commit -m "Add initial lab config"`: Tạo đối tượng commit bất biến; cờ `-m` (*message*) cho phép nhập thông điệp mô tả ngay trên dòng lệnh thay vì mở trình soạn thảo.
     - `git remote add origin <GIST_REMOTE_URL>`: Liên kết kho cục bộ với kho từ xa trên GitHub và đặt tên bí danh mặc định cho đường dẫn từ xa đó là `origin`.
     - `git push -u origin main`: Đẩy các commit từ nhánh `main` cục bộ lên `origin`; cờ `-u` (*--set-upstream*) lưu liên kết theo dõi nhánh để các lần sau chỉ cần gõ `git push`.
     - `git log -1 --format=fuller > .../gist_commit_metadata.txt`: Hiển thị đầy đủ metadata của `1` commit gần nhất (`-1`) và ghi đè ra tệp log bằng toán tử `>`:
       ```text
       commit b94dae719c8ff948bbd8104d17c187325d256216
       Author:     osinlab353 <osintlab123@protonmail.com>
       AuthorDate: Sat Nov 7 14:26:31 2026 +0000
       ```

---

## 5. Kế hoạch Công cụ Dự kiến (Mục 5 trong File `01`)

**Chức năng trong tổng thể:** Liệt kê trước bộ công cụ OSINT và đầu ra mong đợi sẽ thực thi ở File `02`, tách bạch giữa giai đoạn lập kế hoạch (`01`) và giai đoạn báo cáo kết quả (`02`).

---

# PHẦN II. ĐỌC SONG SONG VỚI `02-bao-cao-dieu-tra.md`

## 6. Cơ chế từng Công cụ và Nhiệm vụ trong Đồ án

**Chức năng trong tổng thể:** Giải thích nguyên lý hoạt động bên dưới của từng công cụ khi điều tra sự cố đã đặt mồi ở Phần I, đồng thời định vị vai trò của từng công cụ khi tích hợp vào kiến trúc `Automated OSINT Platform` (`platform/`).

### 6.1. Nhóm quét bí mật và bề mặt (`Gitleaks`, `Dork` và `HaveIBeenPwned` — Mục `2.2.1` File `02`)

**Chức năng trong tổng thể:** Thực thi bước phát hiện tự động đầu tiên (`gitleaks` và `scan_lab.py`) để kiểm chứng khả năng nhận diện bí mật trên kho mã nguồn, đánh giá độ trễ của bộ máy tìm kiếm công cộng và ghi nhận trung thực trạng thái kiểm tra email.

1. **Giải nghĩa từng tham số lệnh `2.2.1`:**
   - `mkdir -p ~/osint-cases/case-01/{raw,logs,screenshots}`: Cú pháp mở rộng ngoặc nhọn `{...}` của Bash giúp tạo cùng lúc `3` thư mục con `raw/`, `logs/`, `screenshots/` chỉ bằng một lệnh duy nhất.
   - `date -u +"%Y-%m-%dT%H:%M:%SZ" | tee ...`: Cờ `-u` ép đồng hồ xuất theo múi giờ chuẩn `UTC`; chuỗi định dạng `ISO 8601` (`T` ngăn cách ngày-giờ, `Z` biểu thị Zulu/UTC+0). Dùng `| tee` (không có `-a`) để tạo mới tệp log ở đầu phiên chạy.
   - `gitleaks detect --source . --report-path ... --report-format json -v 2>&1 | tee -a ...`:
     - `detect`: Chế độ quét phát hiện bí mật của Gitleaks.
     - `--source .`: Quét thư mục Git repository hiện hành (`.` là `gist_repo`).
     - `--report-path` và `--report-format json`: Xuất kết quả có cấu trúc JSON để làm bằng chứng máy đọc được.
     - `-v` (`verbose`): In chi tiết tiến trình quét ra màn hình.
     - `2>&1 | tee -a`: Gộp luồng lỗi chuẩn (`stderr` = kênh `2`) vào luồng xuất chuẩn (`stdout` = kênh `1`), rồi đẩy qua `tee -a` (*append*) để ghi nối tiếp vào cuối tệp log đã tạo ở lệnh `date -u` mà không làm mất dòng timestamp đầu tệp.
   - `python3 scan_lab.py --target osint-lab.duckdns.org --out raw/scan_log.json 2>&1 | tee logs/scan_lab.log`: Gọi trình thông dịch `python3` chạy script `scan_lab.py`, truyền tên miền mục tiêu qua `--target`, đường dẫn lưu JSON qua `--out` (đường dẫn tương đối bên trong `case-01/`), và lưu log bằng `2>&1 | tee`.
2. **`Gitleaks` (`SecretScanner Adapter` trong đồ án):**
   - **Cơ chế 2 lớp lọc (`Regex` + `Shannon Entropy`):**
     - **Biểu thức chính quy (`Regex`):** Mẫu ký tự dùng để nhận diện cấu trúc chuỗi (ví dụ rule `aws-access-token` bắt tiền tố `AKIA` kèm đúng `16` ký tự chữ hoa/số viết liền `AKIA[A-Z0-9]{16}`). Do đó `AKIA1234567890ABCDEF` khớp hoàn toàn, còn `AKIA_FAKE_LAB_KEY_01` có dấu `_` nên trượt rule.
     - **Đo độ ngẫu nhiên (`Shannon Entropy`):** Tính độ bất định thông tin của chuỗi ký tự theo công thức:
       $$H(X) = -\sum_{i=1}^{n} P(x_i) \log_2 P(x_i)$$
       Với chuỗi `AKIA1234567890ABCDEF` dài `20` ký tự gồm chữ hoa và chữ số phân bố đều, giá trị đo được đạt `Entropy = 4.0841837` (vượt ngưỡng lọc mật khẩu thông thường, trong khi các từ tiếng Anh lặp chữ có Entropy thấp hơn).
   - **Trường `Fingerprint` và Cầu nối Pivot:** Chuỗi `Fingerprint` (`<CommitHash>:<File>:<RuleID>:<Line>`) là định danh duy nhất giúp hệ thống khử trùng lặp nếu quét lại cùng repo nhiều lần. Về độ phủ, `DB_PASS` và `SMTP_PASS` không khớp rule mặc định nên bị bỏ sót (gợi ý `platform/` cần bổ sung rule `.env` tùy chỉnh). Bù lại, `gitleaks_report.json` trích xuất được `Author: osinlab353` và `Email: osintlab123@protonmail.com`, cấp đầu vào cho `Sherlock`.
3. **`Dork` qua `scan_lab.py` (`Passive Search Adapter` trong đồ án):**
   - **Cơ chế hoạt động:** Không truy cập thẳng tới Pastebin hay GitHub mà hỏi **cơ sở dữ liệu chỉ mục (Index)** của DuckDuckGo/Google bằng toán tử `site:`.
   - **Cấu trúc `scan_log_2026-11-07_14-27-22.json` (`Hình 2.1`):** Gồm `timestamp` (mốc chạy script), `hibp_check` (trạng thái HIBP), `dorks.pastebin` (trả về mảng rỗng `[]`), `dorks.gist` (trả về `03` liên kết Wikipedia không liên quan) và `gitleaks_findings` (mảng kết quả Gitleaks). Cảnh báo `RuntimeWarning` trong nền terminal xuất hiện do thư viện `duckduckgo_search` đã đổi tên gói sang `ddgs`.
4. **`HaveIBeenPwned` (`Breach Check Adapter` trong đồ án):**
   - API v3 kiểm tra địa chỉ email của HIBP yêu cầu khóa thương mại trả phí (`API Key`), khác với API kiểm tra mật khẩu miễn phí. Khi không nạp key trả phí, `scan_lab.py` ghi `"hibp_check": "Skipped (No API Key)"`. Trạng thái `Skipped` (chưa kiểm tra được) không được gộp thành lỗi phần mềm và không được diễn giải là "email an toàn".

### 6.2. `Sherlock` — Tìm kiếm tài khoản theo username (Mục `2.2.2` File `02`)

- **Chức năng trong tổng thể:** Từ `username` lấy được ở Gitleaks, rà soát sự tồn tại của tài khoản cùng tên trên hơn `400` nền tảng trực tuyến để mở rộng dấu vết (`UsernameEnum Adapter` trong tầng Pivot của đồ án).
- **Giải nghĩa từng tham số lệnh `sherlock osinlab353 --timeout 10 --output ~/osint-cases/case-01/raw/sherlock.txt`:**
  - `osinlab353`: Tên người dùng cần truy vấn.
  - `--timeout 10`: Giới hạn tối đa `10 giây` chờ phản hồi cho mỗi trang web để tránh treo tiến trình khi đi qua mạng Tor có độ trễ cao.
  - `--output`: Đường dẫn lưu toàn bộ danh sách URL tìm thấy ra tệp văn bản thô.
- **Phân biệt `True Positive`, `False Positive` và `Unverified` (`Chưa có Ground Truth`):**
  - **Dương tính thật (`True Positive`):** Kết quả công cụ báo tồn tại và đã xác minh đúng thuộc đối tượng (`GitHub` và `Pastebin` của lab, tử số = `2`).
  - **Dương tính giả (`False Positive`):** Kết quả công cụ báo tồn tại nhưng thực chất không tồn tại (do trang web trả về mã `200 OK` giả kèm chữ "User not found" trong nội dung HTML).
  - **Chưa có Ground Truth (`Unverified`):** Không có dữ liệu gốc để kiểm chứng chủ sở hữu thật của `42` đường link ngoài lab; trong tỷ lệ `2 / 44 = 4,5%`, mẫu số `44` là tổng số URL Sherlock trả về, còn `42` trường hợp kia không được tự ý quy kết là `False Positive` đã chứng minh.

### 6.3. Dữ liệu `canary_alerts.csv`, `ASN`, `GeoIP` và Hai Giai đoạn (Mục `2.2.3` File `02`)

- **Chức năng trong tổng thể:** Định lượng tốc độ và chu kỳ các trình quét tự động ngoài Internet phản ứng sau khi tệp mồi bị công khai.
- **Giải nghĩa các trường trong `canary_alerts.csv` (ví dụ dòng đầu lúc `2026-11-08 14:29:39.415403`):**
  - `src_ip`: IP của DNS Resolver (`3.239.157.88` của Amazon AWS).
  - `geo_info`: Vị trí địa lý suy ra từ GeoIP (`Hoa Kỳ 48`, `Singapore 2`).
  - `is_tor_relay='False`: Cờ kiểm tra xem `src_ip` có nằm trong danh sách Tor Exit Node công khai hay không (`False` nghĩa là không đi qua mạng Tor).
  - `input_channel='DNS`: Kích hoạt qua tầng phân giải DNS.
  - **Mạng `Hosting` vs `Residential ISP` (`50/50` thuộc mạng hosting):** Người dùng cá nhân truy cập Internet tại nhà sử dụng IP do nhà mạng dân dụng (`Residential ISP` như Viettel, VNPT, Comcast) cấp; ngược lại, toàn bộ `50` cảnh báo đều xuất phát từ dải IP trung tâm dữ liệu (`Hosting` như Amazon AWS, DigitalOcean), củng cố nhận định đây là các máy chủ thuê chạy trình quét tự động.
- **Giải thích các con số thống kê:**
  - **`50` cảnh báo từ `41` IP khác nhau:** Có `50 - 41 = 9` lượt truy vấn trùng lặp từ các IP resolver đã từng xuất hiện trước đó (ví dụ một IP của AWS bị kích hoạt nhiều lần ở các chu kỳ khác nhau).
  - **`35 / 50 = 70%` từ AWS `AS14618` và `14` cụm cách đều `4h37–5h41` (~`5 giờ`):** Nhịp lặp đều đặn theo chu kỳ ~`5 giờ` từ `28` IP cùng trung tâm dữ liệu Ashburn, VA là dấu hiệu định lượng đặc trưng của tiến trình lập lịch tự động (`cron`/`bot`) chứ không phải người thao tác thủ công.
  - **`Giai đoạn A` (`08` alert trong `2 giây`):** Nhiều resolver công cộng (`Google`, `Cloudflare`, `Packet Clearing House`, `i3D`, `WoodyNet`) cùng kích hoạt gần như đồng thời là mẫu của một lượt tra cứu đa resolver/kiểm tra thủ công nên tách riêng.

### 6.4. Đóng gói toàn vẹn bằng chứng và khôi phục Lab (Mục `2.3` File `02`)

- **Chức năng trong tổng thể:** Khóa dấu vân tay `SHA-256` cho toàn bộ tệp thu thập được trước khi đưa ra khỏi máy ảo và đưa môi trường về trạng thái sạch (`clean-baseline`) để chuẩn bị cho Case Study 2.
- **Giải nghĩa từng thành phần lệnh đóng gói:**
  - `find raw/ logs/ screenshots/ -type f`: Quét toàn bộ tệp tin thông thường (`-type f`, bỏ qua tên thư mục) trong 3 thư mục bằng chứng.
  - `| sort`: Sắp xếp danh sách đường dẫn theo thứ tự bảng chữ cái cố định để `evidence.sha256` đồng nhất khi đối chiếu lại.
  - `| xargs sha256sum > evidence.sha256`: Truyền từng đường dẫn tệp làm đối số cho lệnh `sha256sum` rồi ghi kết quả ra `evidence.sha256`.
  - `tar -czvf case-01-evidence.tar.gz ...`: Tạo kho lưu trữ (`-c`), nén bằng `gzip` (`-z`), hiển thị tiến trình (`-v`) ra tệp đầu ra (`-f`).

---

## 7. Đánh giá Độ tin cậy (`Admiralty Code`) và Đóng góp cho Platform

**Chức năng trong tổng thể:** Chuẩn hóa độ tin cậy cho từng phát hiện trước khi đưa vào báo cáo và chuyển các bài học thực nghiệm thành yêu cầu thiết kế cho `platform/` và khuyến nghị vận hành.

### 7.1. Hệ thống chấm điểm `Admiralty Code` (`A–F` và `1–6`)

Chuẩn đánh giá tình báo hai trục độc lập: **Trục Nguồn (`A–F`)** và **Trục Thông tin (`1–6`)**:
- `F-01` (**`A1`**): Tệp Gist do lab tự tạo và đầu ra Gitleaks được xác minh trực tiếp qua hash commit.
- `F-02` (**`B2`**): Sherlock là công cụ uy tín nhưng hay sinh nhiễu `200 OK`; `02` tài khoản lab đã xác nhận thủ công.
- `F-03` (**`B3`**): Log CSV Canarytokens chính xác ở tầng DNS Resolver, nhưng kết luận về tiến trình quét tự động chỉ đạt mức `3` do thiếu token đối chứng và dùng chung token cho hai kênh.

### 7.2. Khái niệm nền tảng trong Khuyến nghị (`Pre-commit hook` và `Secret Rotation`)

- **`Pre-commit hook`:** Đoạn script tự động chạy ngay tại máy lập trình viên khi gõ lệnh `git commit`. Nếu Gitleaks phát hiện chuỗi khóa bí mật trong phần thay đổi, `pre-commit hook` chặn ngay lệnh commit trước khi mã nguồn kịp đẩy lên GitHub.
- **`Secret Rotation / Revoke` (Xoay vòng / Thu hồi khóa):** Quy trình vô hiệu hóa ngay lập tức khóa API/mật khẩu cũ và cấp khóa mới ngay khi phát hiện rò rỉ, bởi vì dữ liệu công khai thường đã bị bot bên ngoài sao chép trước khi người dùng kịp xóa bài đăng.
- **Chuẩn `Chain of Custody` và `Evidence Index` (`EV-01` đến `EV-10`):** Chuỗi lưu giữ bằng chứng ghi nhận đầy đủ tên tệp, giai đoạn phát sinh và mã băm `SHA-256` để chứng minh toàn bộ ảnh chụp và dữ liệu thô không bị thay đổi từ lúc thu thập đến khi nộp báo cáo.
