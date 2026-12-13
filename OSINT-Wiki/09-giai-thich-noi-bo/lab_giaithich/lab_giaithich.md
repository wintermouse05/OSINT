# Sổ tay Kỹ thuật: Phòng Lab OSINT (`setup-lab.md`)

> **Cách sử dụng:** Đọc song song với `deliverables/huong-dan-lab/setup-lab.md`. Cấu trúc từ **Mục 1 đến Mục 5** khớp **1-1** với tài liệu gốc; các khái niệm đã giải thích ở mục trước sẽ không lặp lại ở mục sau.

---

## 1. Mục tiêu và Yêu cầu Kỹ thuật

1. **Cô lập (Isolation):**
   - **Bản chất:** Tách biệt không gian bộ nhớ RAM, tiến trình xử lý và hệ thống tệp tin của máy ảo khỏi máy chủ vật lý.
   - **Cơ chế hoạt động:** Phần mềm ảo hóa cấp phát vùng nhớ và đĩa ảo riêng biệt cho hệ điều hành khách; mọi lệnh chạy bên trong bị giới hạn trong môi trường ảo.
   - **Tác dụng:** Ngăn chặn mã độc hoặc tệp tải về trong quá trình điều tra tiếp cận dữ liệu cá nhân trên máy chủ vật lý.
2. **Ẩn danh (Anonymity) và Footprinting ngược:**
   - **Bản chất:** Che giấu địa chỉ IP thực và thông tin định danh của người điều tra khi truy vấn nguồn công khai.
   - **Cơ chế hoạt động:** Máy chủ web đích luôn ghi lại IP nguồn, chuỗi `User-Agent`, thời điểm và tần suất truy vấn vào `access.log`. Định tuyến lưu lượng qua nhiều lớp mã hóa khiến `access.log` chỉ ghi nhận IP của điểm thoát cuối cùng.
   - **Tác dụng:** Hạn chế rủi ro đối tượng nhận diện được người đang điều tra mình (*footprinting ngược*).
3. **Tái lập (Reproducibility):**
   - **Bản chất:** Khả năng khôi phục máy ảo về trạng thái sạch ban đầu trước mỗi kịch bản điều tra.
   - **Cơ chế hoạt động:** Sử dụng cơ chế Snapshot để loại bỏ toàn bộ cookie, cache, lịch sử truy vấn và tệp rác phát sinh từ kịch bản trước.
   - **Tác dụng:** Bảo đảm kết quả thực nghiệm của các Case Study không bị nhiễu chéo lẫn nhau.
4. **Toàn vẹn dữ liệu (`UTC` và `SHA-256`):**
   - **`UTC` (Coordinated Universal Time):** Múi giờ chuẩn quốc tế (`+00:00`), dùng làm mốc thời gian thống nhất khi đối chiếu log giữa nhiều hệ thống phân tán (GitHub, Pastebin, Canarytoken) mà không bị lệch bởi múi giờ địa phương (`UTC+07:00`).
   - **`SHA-256`:** Hàm băm mật mã tạo ra chuỗi 64 ký tự thập lục phân cố định (256-bit) đại diện cho từng byte của tệp tin. Nhờ hiệu ứng thác đổ (*Avalanche Effect*), chỉ cần 1 bit trong tệp thay đổi thì toàn bộ chuỗi băm sẽ biến đổi, chứng minh bằng chứng không bị chỉnh sửa sau khi thu thập.

---

## 2. Cấu hình Hệ thống và Nguồn Cài đặt

### 2.1. Thông số phần cứng và tài nguyên

- **Kiến trúc `64-bit` (`x86_64`):** Tập lệnh xử lý cho phép quản lý không gian bộ nhớ vượt quá giới hạn `4 GB` của hệ thống `32-bit`, bắt buộc đối với máy ảo và công cụ phân tích hiện đại.
- **Ảo hóa phần cứng (`VT-x` đối với Intel và `AMD-V` đối với AMD):** Tập lệnh mở rộng ở tầng CPU cho phép Hypervisor tạo chế độ vận hành đặc quyền để hệ điều hành khách thực thi trực tiếp chỉ lệnh trên nhân CPU vật lý thay vì giả lập bằng phần mềm.
- **Whonix Gateway CLI (`Base Memory = 1280 MB`, `Processors = 1`):** Phiên bản dòng lệnh loại bỏ giao diện đồ họa, chỉ chạy nhân Linux tối giản, tiến trình Tor và tường lửa `nftables`; mức `1,25 GB` RAM và `1 vCPU` đủ để định tuyến ổn định lưu lượng OSINT.
- **Kali Linux VM (`Base Memory = 3584 MB`, `Processors = 2`, `60 GB` đĩa động):** Chạy giao diện đồ họa XFCE, trình duyệt và công cụ đa luồng. Tổng RAM hai máy ảo là `4,75 GB`, giữ cho máy host `16 GB RAM` đang chạy Windows 11 không bị cạn bộ nhớ. Đĩa động (*Dynamically allocated*) chỉ chiếm dung lượng thật trên ổ cứng theo lượng dữ liệu thực tế ghi vào, tối đa `60 GB`.

### 2.2. Định dạng gói cài đặt và kiểm tra toàn vẹn (`Get-FileHash`)

- **`.exe`:** Tệp thực thi cài đặt ứng dụng trực tiếp trên Windows.
- **`.ova` (Open Virtualization Appliance):** Gói lưu trữ chuẩn (dạng `tar`) đóng gói sẵn tệp XML mô tả phần cứng ảo (`.ovf`) và tệp đĩa cứng ảo (`.vmdk`), tự động chuyển sang `.vdi` khi nhập vào VirtualBox.
- **`.7z`:** Tệp nén thuật toán LZMA tỷ lệ nén cao, chứa sẵn thư mục máy ảo Kali Linux (`.vbox` và `.vdi`).
- **Kiểm tra `SHA-256` trên PowerShell:** Mở thư mục `D:\VMs\Downloads\`, chuột phải vào khoảng trống chọn **Open in Terminal** và chạy:
  ```powershell
  Get-FileHash .\<ten-tep-cai-dat> -Algorithm SHA256
  ```
  - `Get-FileHash`: Cmdlet của PowerShell đọc từng byte của tệp để tính mã băm.
  - `-Algorithm SHA256`: Chỉ định thuật toán SHA-256 để so khớp với chuỗi hash công bố trên trang chủ nhà phát hành, phòng ngừa tệp lỗi hoặc tấn công chuỗi cung ứng.

---

## 3. Kiến trúc Hệ thống Lab và Luồng đi Dữ liệu

### 3.1. Khái niệm nền tảng về mạng và hệ điều hành

1. **IP Công cộng (Public IP) và IP Riêng (Private IP - RFC 1918):**
   - *Public IP* là địa chỉ duy nhất trên Internet do nhà mạng (ISP) cấp cho modem.
   - *Private IP* (như `192.168.x.x`, `172.16.x.x`, `10.x.x.x`) chỉ dùng trong mạng nội bộ và không được định tuyến trực tiếp ngoài Internet.
2. **Subnet Mask (Mặt nạ mạng) và Default Gateway:**
   - Mặt nạ mạng xác định phạm vi một mạng con. Ví dụ với `10.152.152.11/18`, 18 bit đầu xác định phần mạng (`10.152.128.0` – `10.152.191.255`), 14 bit cuối đặt địa chỉ cho tối đa `16.382` máy trạm.
   - **Default Gateway:** Địa chỉ bộ định tuyến mặc định nhận mọi gói tin gửi ra ngoài mạng nội bộ.
3. **Giao thức `TCP`, `UDP` và `DNS` (Cổng `53`):**
   - **TCP:** Giao thức truyền tin có bắt tay 3 bước, bảo đảm dữ liệu đến đủ và đúng thứ tự (dùng cho Web HTTP/HTTPS, SSH). Mạng Tor chỉ vận chuyển được giao thức TCP.
   - **UDP:** Giao thức gửi gói tin trực tiếp không bắt tay (dùng cho WebRTC, QUIC, hoặc truy vấn DNS thông thường ở cổng `53`).
   - **DNS:** Hệ thống phân giải tên miền sang địa chỉ IP trước khi thiết lập kết nối tới máy chủ đích.
4. **Thư viện `libc`, `LD_PRELOAD` và `syscall`:**
   - Các chương trình C/Python liên kết động gọi hàm mạng chuẩn qua thư viện hệ thống `libc`. Công cụ `proxychains4` dùng biến `LD_PRELOAD` để chèn thư viện trung gian đè lên `libc`, bẻ lái kết nối qua cổng `9050`.
   - Các công cụ viết bằng **Go** (`subfinder`, `amass`, `httpx`, `gitleaks`) mặc định biên dịch tĩnh (`static binary`), tự tích hợp bộ phân giải DNS thuần Go và gọi thẳng **System Call (`syscall`)** xuống nhân Linux, bỏ qua hoàn toàn `libc` nên `proxychains4` không thể đánh chặn.
5. **Network Adapter và phân bổ cổng mạng trong Lab:**
   - **Bản chất:** Network Adapter là card mạng ảo do VirtualBox giả lập (tối đa 4 Adapter từ `Adapter 1` đến `Adapter 4` cho mỗi máy ảo), tương đương cổng cắm cáp LAN trên máy thật.
   - **Phân bổ thực tế:** Mô hình hoạt động giống một bộ định tuyến Router nối với một máy trạm: **Whonix Gateway dùng `2 Adapter`** (`Adapter 1` hướng ra ngoài đóng vai trò cổng WAN; `Adapter 2` hướng vào trong đóng vai trò cổng LAN nội bộ), còn **Kali Linux chỉ dùng `1 Adapter`** (`Adapter 1` nối vào mạng nội bộ, tắt toàn bộ `Adapter 2–4` để triệt tiêu lối đi tắt).

### 3.2. Sơ đồ luồng dữ liệu và cơ chế Transparent Proxy

```mermaid
graph TD
    subgraph HostLayer ["1. Máy Host (Windows / Linux)"]
        AppHost["Proton VPN + Kill Switch"]
        VBox["Oracle VirtualBox 7.1"]
        NAT["VirtualBox NAT Engine (10.0.2.0/24)"]
    end

    subgraph GatewayVM ["2. Whonix Gateway (CLI)"]
        Eth0["Adapter 1: NAT (10.0.2.15)"]
        TorDaemon["Tor Daemon: TransPort 9040 / DNSPort 5300 / SocksPort 9050"]
        Eth1["Adapter 2: Internal Network 'Whonix' (10.152.152.10/18)"]
    end

    subgraph KaliVM ["3. Kali Linux VM"]
        KaliEth0["Adapter 1: Internal Network 'Whonix' (10.152.152.11/18)"]
        Tools["Công cụ OSINT & Firefox ESR"]
    end

    Tools -->|"Mọi gói tin TCP và DNS"| KaliEth0
    KaliEth0 -->|"Cô lập trong Internal Network"| Eth1
    Eth1 --> TorDaemon
    TorDaemon -->|"Định tuyến 3 node Tor"| Eth0
    Eth0 --> NAT
    NAT -->|"Đường hầm mã hóa VPN"| AppHost
    AppHost --> Internet["Internet"]
```

- **Cơ chế Transparent Proxy (`TransPort 9040`, `DNSPort 5300`, `SocksPort 9050`):** Tường lửa `nftables` bên trong Whonix Gateway tự động chuyển hướng mọi kết nối TCP tới `10.152.152.10` vào cổng **`TransPort 9040`** và mọi truy vấn DNS cổng `53` vào cổng **`DNSPort 5300`** của tiến trình Tor (`SocksPort 9050/9150` dành cho ứng dụng cấu hình SOCKS5 trực tiếp).
- **Cơ chế hủy gói tin UDP (`DROP`):** Vì mạng Tor không vận chuyển các giao thức UDP ngoài DNS (như WebRTC STUN/TURN, QUIC/HTTP3), tường lửa Whonix hủy toàn bộ các gói tin UDP khác ngay tại Gateway để ngăn chặn rò rỉ ra ngoài đường hầm Tor.
- **Đánh giá khách quan giữa Whonix Gateway và `proxychains4`:** Nếu chỉ bật Proton VPN trên host mà không dùng Whonix, công cụ Go bỏ qua `proxychains4` vẫn đi qua VPN (không lộ IP nhà mạng thật, chỉ mất lớp Tor). Whonix Gateway khắc phục triệt để lỗ hổng `LD_PRELOAD` của công cụ Go ở tầng mạng và khớp với Đề cương, nhưng tiêu tốn thêm `1,25 GB RAM` và làm tăng độ trễ mạng.

---

## 4. Quy trình Cài đặt và Cấu hình

### 4.1. Chuẩn bị phần mềm và lớp VPN trên Host

#### Phần A — Kiến thức kỹ thuật
- **Hypervisor Type 2 (Oracle VirtualBox 7.1):**
  - **Bản chất:** Phần mềm ảo hóa chạy trên nền hệ điều hành có sẵn (Windows 11), khác với Type 1 chạy trực tiếp trên phần cứng.
  - **Cơ chế hoạt động:** Quản lý vòng đời máy ảo, giả lập thiết bị mạng và lưu trữ trạng thái đĩa ảo `.vdi`.
  - **Tác dụng:** Tạo môi trường cô lập an toàn trên máy tính cá nhân.
- **Proton VPN và giao diện `TUN/TAP`:**
  - **Bản chất:** Dịch vụ mạng riêng ảo tạo một card mạng ảo (`TUN/TAP`) trên Windows 11.
  - **Cơ chế hoạt động:** Mã hóa toàn bộ gói tin rời khỏi máy thật và máy ảo trước khi đi qua modem ISP tới máy chủ VPN; chọn **`WireGuard`** khi cần tốc độ cao và độ trễ thấp, hoặc **`OpenVPN`** (TCP `443`) khi mạng bị tường lửa lọc gói tin UDP.
  - **Tác dụng:** Ẩn lưu lượng Tor khỏi ISP và ẩn IP nhà riêng thật khỏi nút đầu vào của mạng Tor (*Tor Entry Guard*).
- **Tính năng `Kill Switch`:**
  - **Bản chất:** Cơ chế tường lửa cưỡng bức tại máy Host.
  - **Cơ chế hoạt động:** Chặn toàn bộ tuyến đường mạng đi ra ngoài giao diện `TUN/TAP` của VPN.
  - **Tác dụng:** Ngắt kết nối Internet ngay lập tức khi đường hầm VPN bị rớt, không cho máy ảo rơi về IP thật.
- **Lưu trữ tại `D:\VMs\`:** Đặt đĩa ảo trên phân vùng `D:` (trống `97,2 GB`) thay vì `C:` (trống `26 GB`) để tránh làm đầy phân vùng hệ điều hành Windows.

#### Phần B — Thao tác thực hiện
1. Bấm `Ctrl + Shift + Esc` mở **Task Manager** > tab **Performance** > **CPU** > kiểm tra dòng **Virtualization**. Nếu là **Disabled**, khởi động lại máy vào BIOS (`F2`/`F10`/`Del`) > bật **Intel Virtualization Technology** (`VT-x`) hoặc **SVM Mode** (`AMD-V`) > bấm `F10` lưu.
2. Tạo `D:\VMs\` và `D:\VMs\Downloads\`, kiểm tra SHA-256 các bộ cài bằng `Get-FileHash`.
3. Chạy bộ cài VirtualBox `.exe` > **Next** giữ mặc định > **Yes** ở cảnh báo ngắt mạng tạm thời > **Install > Finish**.
4. Chạy bộ cài Proton VPN `.exe` > **Next > Install > Finish** > đăng nhập tài khoản lab > mở **Settings > Connection** > bật **Kill Switch** (nếu gói tài khoản hỗ trợ) > chọn `WireGuard` hoặc `OpenVPN` > bấm **Connect** > chụp ảnh **`01-protonvpn-killswitch.png`**.

---

### 4.2. Cài đặt và kiểm tra Whonix Gateway

#### Phần A — Kiến thức kỹ thuật
- **`MAC Address Policy` và loại bỏ `Whonix-Workstation`:** Chọn *Generate new MAC addresses for all network adapters* khi nhập `.ova` để thay thế địa chỉ MAC mặc định của tác giả bản dựng. Xóa máy ảo `Whonix-Workstation` đi kèm để tiết kiệm đĩa vì Kali Linux đóng vai trò máy trạm thay thế.
- **`Adapter 1: NAT` (VirtualBox NAT Engine):**
  - **Bản chất:** Chế độ mạng biến VirtualBox thành một bộ định tuyến ảo cho máy ảo.
  - **Cơ chế hoạt động:** Cấp IP nội bộ `10.0.2.15` (mạng con `10.0.2.0/24`, gateway `10.0.2.2`) cho `Adapter 1` của Whonix Gateway; khi gửi gói tin ra ngoài, NAT Engine thay thế IP nguồn thành IP của máy Host (đang qua Proton VPN) và dùng bảng *NAT Table* để trả gói phản hồi về đúng máy ảo.
  - **Tác dụng:** Cho phép Whonix Gateway truy cập Internet qua VPN của Host, đồng thời chặn mọi kết nối chủ động từ bên ngoài vào máy ảo.
- **`Adapter 2: Internal Network 'Whonix'`:**
  - **Bản chất:** Mạng LAN ảo khép kín hoàn toàn trong RAM của VirtualBox.
  - **Cơ chế hoạt động:** Chỉ các máy ảo khai báo đúng cùng tên mạng (`Whonix`) mới giao tiếp được với nhau; máy Host và Internet hoàn toàn không chạm tới được mạng này.
  - **Tác dụng:** Tạo đường kết nối độc quyền giữa Whonix Gateway (`10.152.152.10`) và Kali Linux (`10.152.152.11`).
- **Đồng bộ thời gian trong `whonixcheck`:** Giao thức Tor yêu cầu đồng hồ hệ thống chính xác để xác thực tài liệu đồng thuận (*Tor Consensus*) và chứng chỉ TLS; dịch vụ `sdwdate` của Whonix tự động đồng bộ thời gian an toàn qua Tor.

#### Phần B — Thao tác thực hiện và giải thích lệnh
1. Mở VirtualBox > **File > Import Appliance...** > chọn `Whonix-CLI-*.ova` > **Next** > đổi **Machine Base Folder** thành `D:\VMs\Whonix-Gateway\` > ở **MAC Address Policy** chọn **Generate new MAC addresses for all network adapters** > **Finish**.
2. Chuột phải vào `Whonix-Workstation` (nếu có) > **Remove > Delete all files**.
3. Chuột phải vào `Whonix-Gateway-CLI` > **Settings**:
   - **System > Motherboard:** `Base Memory = 1280 MB`; **Processor:** `1 CPU`.
   - **Network > Adapter 1:** tích bật > chọn **NAT**.
   - **Network > Adapter 2:** tích bật > chọn **Internal Network** > gõ tên `Whonix` > **OK**.
4. Bấm **Start** > bấm **Enter** qua màn hình chào > đăng nhập mặc định (`user` / `changeme`, đổi mật khẩu bằng `passwd`) và chạy:
   ```bash
   sudo apt update && sudo apt full-upgrade -y
   whonixcheck
   ```
   - `apt update`: Cập nhật danh sách gói từ kho Debian/Whonix; `&&`: chỉ chạy lệnh sau khi lệnh trước thành công (`exit code = 0`); `apt full-upgrade -y`: nâng cấp toàn bộ hệ thống (`-y` tự xác nhận *Yes*).
   - `whonixcheck`: Kiểm tra Tor Daemon, đồng bộ thời gian và xác nhận không rò rỉ cấu hình > chụp ảnh **`02-whonix-gateway-check.png`**.

---

### 4.3. Cài đặt Kali Linux và cô lập qua mạng nội bộ

#### Phần A — Kiến thức kỹ thuật
- **Tệp `.vbox`:** Tệp XML lưu toàn bộ cấu hình phần cứng ảo, đường dẫn đĩa cứng `.vdi` và cây Snapshot của một máy ảo VirtualBox.
- **`Shared Clipboard` (Bật tạm lúc cài, tắt trước khi chụp Snapshot):**
  - **Bản chất:** Bộ nhớ đệm dùng chung cho phép copy chữ từ Windows dán vào Kali và ngược lại thông qua dịch vụ VirtualBox Guest Additions.
  - **Cơ chế hoạt động:** Giai đoạn cài đặt ban đầu (Mục 4.3–4.6) bật tạm `Bidirectional` để sao chép chính xác các câu lệnh dài từ Windows sang Kali; trước khi chụp Snapshot `clean-baseline`, chuyển về `Disabled` để cắt hoàn toàn kênh đồng bộ này.
  - **Tác dụng:** Vừa tránh gõ sai lệnh lúc cài, vừa ngăn mã độc trong Kali đọc trộm mật khẩu hoặc API key trong clipboard Windows Host khi thực nghiệm.
- **`Drag'n'Drop = Disabled`:**
  - **Bản chất:** Vô hiệu hóa cơ chế kéo thả tệp trực tiếp bằng chuột giữa màn hình Host và màn hình VM.
  - **Tác dụng:** Đóng kênh truyền tệp tự do, tránh lây nhiễm chéo mã độc giữa hai hệ điều hành.
- **`Shared Folders` để trống:**
  - **Bản chất:** Không gắn kết bất kỳ thư mục thật nào trên ổ cứng Windows làm ổ đĩa dùng chung trong Kali Linux.
  - **Tác dụng:** Ngăn ransomware hoặc mã độc chạy trong Kali truy cập, đọc hoặc mã hóa dữ liệu trên ổ `C:` và `D:` của máy Host.
- **Mạng đơn tuyến (`Internal Network 'Whonix'`, không gắn `NAT`) và `Generate New MAC Address`:**
  - Cắt bỏ hoàn toàn tuyến đường ra Internet trực tiếp của Kali Linux, ép mọi gói tin đi qua Whonix Gateway.
  - Địa chỉ **MAC** là mã định danh phần cứng 48-bit ở tầng Layer 2; tạo MAC ngẫu nhiên mới giúp xóa dấu vết MAC mặc định của ảnh Kali dựng sẵn.

#### Phần B — Thao tác thực hiện
1. Chuột phải vào tệp `.7z` của Kali > **7-Zip > Extract to "D:\VMs\Kali-OSINT\"** > mở thư mục và nháy đúp tệp `.vbox`.
2. Chuột phải vào Kali Linux VM > **Settings**:
   - **General > Advanced:** đặt *Shared Clipboard* = **Bidirectional** (tạm thời trong lúc cài đặt), *Drag'n'Drop* = **Disabled**.
   - **Shared Folders:** bảo đảm danh sách trống.
   - **System:** `Base Memory = 3584 MB`, `Processors = 2`.
   - **Network > Adapter 1:** chọn **Internal Network**, tên `Whonix` > mở **Advanced** > bấm nút xoay tròn cạnh **MAC Address** để sinh MAC mới. Bỏ tích Adapter 2, 3, 4.
   - Chụp ảnh cửa sổ Settings lưu thành **`03-kali-vm-isolation.png`** > bấm **OK**.

---

### 4.4. Cấu hình định tuyến tĩnh trên Kali Linux và kiểm tra rò rỉ

#### Phần A — Kiến thức kỹ thuật
- **Thứ tự khởi động máy ảo:** Phải khởi động Whonix Gateway trước Kali Linux vì Whonix Gateway đóng vai trò là Default Gateway và DNS Server duy nhất của mạng `Whonix`.
- **Cấu trúc IP `10.152.152.11/18` và `10.152.152.10`:**
  - Cả hai địa chỉ thuộc dải Private IPv4 `10.0.0.0/8` với mặt nạ mạng `/18` (`255.255.192.0`, `16.382` IP khả dụng từ `10.152.128.1` đến `10.152.191.254`).
  - `10.152.152.10` là IP cố định của `eth1` trên Whonix Gateway; `10.152.152.11` là IP tĩnh gán cho `eth0` trên Kali Linux (do mạng nội bộ không chạy DHCP từ router ngoài).
- **`NetworkManager` và `"Wired connection 1"`:** Dịch vụ quản lý cấu hình mạng mặc định trên Kali Linux; `"Wired connection 1"` là tên hồ sơ kết nối của giao diện mạng có dây `eth0`.
- **Kiểm tra `dnsleaktest.com` (Extended Test):** Gửi nhiều vòng truy vấn phân giải tên miền ngẫu nhiên để xác nhận toàn bộ yêu cầu DNS đi qua Tor Exit Node, không lọt về máy chủ DNS của nhà mạng.

#### Phần B — Thao tác thực hiện và giải thích lệnh
1. Giữ Whonix Gateway chạy nền, bấm **Start** khởi động Kali Linux (đăng nhập `kali / kali`, mở Terminal gõ `passwd` đổi mật khẩu).
2. Gán IP tĩnh bằng `nmcli` (*NetworkManager Command-Line Interface*):
   ```bash
   sudo nmcli con mod "Wired connection 1" ipv4.method manual ipv4.addresses 10.152.152.11/18 ipv4.gateway 10.152.152.10 ipv4.dns 10.152.152.10
   sudo nmcli con up "Wired connection 1"
   ```
   - `con mod`: Sửa đổi cấu hình hồ sơ kết nối mạng; `ipv4.method manual`: chuyển sang chế độ IP tĩnh.
   - `ipv4.addresses`, `ipv4.gateway`, `ipv4.dns`: Gán IP máy trạm, cổng ra mặc định và DNS Server trỏ về Whonix Gateway (`10.152.152.10`).
   - `con up`: Kích hoạt lại kết nối mạng với thông số mới.
3. Kiểm tra hệ điều hành và IP Tor:
   ```bash
   uname -a
   curl -s https://check.torproject.org/api/ip
   ```
   - `uname -a`: In tên nhân Linux, hostname, phiên bản kernel và kiến trúc `x86_64`.
   - `curl -s`: Gửi HTTP GET ở chế độ im lặng (`-s` ẩn thanh tiến trình), kiểm tra API của Tor Project phải trả về `{"IsTor":true,"IP":"..."}`.
4. Mở Firefox vào `https://dnsleaktest.com` > bấm **Extended Test** > chụp ảnh **`04-kali-ip-dns-leak.png`**.

---

### 4.5. Cấu hình trình duyệt và tài khoản Sock Puppet

#### Phần A — Kiến thức kỹ thuật
- **Sử dụng Profile mặc định sạch của Firefox ESR:** Do toàn bộ máy ảo Kali Linux chỉ phục vụ duy nhất đồ án OSINT và đã có Snapshot sạch kèm `Multi-Account Containers`, không cần tạo thêm Profile riêng qua `firefox -P`; chỉ cần bảo đảm không đăng nhập tài khoản cá nhân và không bật `Firefox Sync`.
- **WebRTC (`media.peerconnection.enabled = false`):**
  - **Bản chất:** Giao thức truyền thông thời gian thực trên trình duyệt.
  - **Cơ chế hoạt động:** Khi thiết lập kết nối ngang hàng, WebRTC gửi truy vấn tới máy chủ STUN/TURN có thể bỏ qua thiết lập proxy trình duyệt để đọc IP nội bộ hoặc IP thật.
  - **Tác dụng:** Đặt khóa thành `false` trong `about:config` giúp vô hiệu hóa hoàn toàn kênh rò rỉ WebRTC.
- **Firefox Multi-Account Containers:**
  - **Bản chất:** Tiện ích của Mozilla chia một cửa sổ trình duyệt thành nhiều vùng lưu trữ độc lập gắn nhãn màu sắc (`CS1`, `CS2`, `CS3`).
  - **Cơ chế hoạt động:** Firefox gán cho mỗi Container một mã định danh nội bộ (`userContextId`), sau đó gắn mã này vào khóa lưu trữ của `Cookies`, `localStorage`, `sessionStorage` và `IndexedDB`. Nhờ vậy trang web mở ở Container Đỏ (`CS1`) không thể đọc cookie hay phiên đăng nhập của Container Xanh (`CS2`). Tuy nhiên, **Lịch sử duyệt web (History), Bookmark, Add-ons, địa chỉ IP và vân tay trình duyệt vẫn dùng chung** giữa các Container trong cùng một Profile.
  - **Cách áp dụng và hành vi tab mới:** Tạo 3 Container tương ứng cho 3 Case Study (`CS1 - Data Leak`, `CS2 - Attack Surface`, `CS3 - Phishing`). Khi bấm `Ctrl + T` bình thường, tab mới mở ở chế độ không màu và không tự động vào Container cũ; cần bấm giữ nút `+` để chọn đúng Container, hoặc bật tùy chọn **Always Open in This Container** cho các trang cố định (như `pastebin.com` tự mở trong `CS1`). Khi nhấp liên kết mở tab mới từ một tab đang mang màu Container, tab mới sẽ kế thừa màu Container đó. Không bật `Firefox Sync` hay lưu mật khẩu trên trình duyệt để tránh đồng bộ dữ liệu lab lên đám mây.
- **Browser Fingerprinting và quy tắc cửa sổ:** Trang web dùng JavaScript (`screen.width`, `window.innerWidth`) để đo độ phân giải màn hình làm dấu vân tay trình duyệt; giữ kích thước cửa sổ mặc định giúp ẩn độ phân giải màn hình thật của Host.
- **Sock Puppet và giải pháp khi bị Tor chặn đăng ký:** Tài khoản giả lập đăng ký bằng hộp thư ProtonMail riêng của lab, có thông tin nhân vật nhất quán, tách biệt từng nền tảng và tuân thủ điều khoản dịch vụ. Nếu nền tảng lớn (GitHub, DuckDNS, Pastebin) chặn đăng ký từ Tor Exit Node bằng CAPTCHA hoặc đòi SMS, tài khoản được khởi tạo qua lớp **Proton VPN** bằng hộp thư lab trước khi đưa vào sử dụng trong môi trường Whonix và Kali.

#### Phần B — Thao tác thực hiện
1. Mở Firefox ESR mặc định trên Kali Linux, gõ `about:config` > **Accept the Risk and Continue** > tìm `media.peerconnection.enabled` > nháy đúp đổi thành **`false`**.
2. Mở Add-ons (`Ctrl + Shift + A`) cài **Firefox Multi-Account Containers** > tạo 3 nhóm màu `CS1`, `CS2`, `CS3` > giữ kích thước cửa sổ mặc định > chụp ảnh **`05-firefox-webrtc-profile.png`**.

---

### 4.6. Cài đặt công cụ OSINT và tạo Snapshot gốc

#### Phần A — Kiến thức kỹ thuật
- **Kho `kali-rolling`:** Kho phần mềm phát hành liên tục của Kali Linux, cung cấp phiên bản công cụ mới nhất đã kiểm thử tương thích.
- **Chức năng từng công cụ cài đặt:**
  - `gitleaks`: Quét chuỗi bí mật trong lịch sử commit Git.
  - `subfinder`, `amass`: Thu thập subdomain thụ động từ nhiều nguồn API và Certificate Transparency.
  - `httpx-toolkit`: Tên gói trên Kali của công cụ dò HTTP của ProjectDiscovery (tránh trùng thư viện Python `httpx`), kiểm tra trạng thái sống và công nghệ web.
  - `dnstwist`: Sinh biến thể tên miền typosquatting và kiểm tra trạng thái đăng ký.
  - `libimage-exiftool-perl`: Tên gói chính thức của `ExifTool` trên Debian/Kali dùng trích xuất metadata tệp tài liệu và hình ảnh.
  - `whois`, `dnsutils` (`dig`, `nslookup`): Tra cứu thông tin đăng ký tên miền và các bản ghi DNS.
  - `macchanger`: Công cụ dòng lệnh thay đổi địa chỉ MAC của card mạng ảo.
- **`pipx` và chuẩn `PEP 688`:** Kali Linux mới chặn `pip install` trực tiếp vào Python hệ thống để tránh hỏng thư viện của hệ điều hành. `pipx` tạo môi trường ảo (`venv`) riêng cho `sherlock-project`, còn `pipx ensurepath` đưa lệnh `sherlock` vào biến môi trường `PATH`.
- **`sudo apt clean` và `sudo poweroff`:** `apt clean` xóa các tệp `.deb` tải tạm trong `/var/cache/apt/archives` giúp giảm kích thước đĩa ảo `.vdi`. `sudo poweroff` tắt hẳn máy ảo trước khi chụp Snapshot để tránh lưu kèm trạng thái RAM đang chạy dở.
- **Cơ chế Snapshot (`Differencing Disk`):** VirtualBox khóa đĩa `.vdi` gốc thành **chỉ đọc** và ghi mọi thay đổi mới vào tệp sai khác (*Differencing Disk*). Khi khôi phục `clean-baseline`, VirtualBox chỉ cần xóa tệp sai khác đó để quay lại trạng thái sạch.

#### Phần B — Thao tác thực hiện
1. Chạy lệnh cài đặt và kiểm tra phiên bản công cụ theo Mục `4.6` của `cai-dat-lab.md`.
2. Cài bổ sung `3` gói dùng chung cho `CS2` và `CS3` trước khi chụp snapshot `clean-baseline`:
   ```bash
   sudo apt install -y jq python3-requests
   pipx install shodan
   ```
   - `jq`: Trình lọc dữ liệu JSON trên dòng lệnh (dùng ở `CS2` và `CS3`).
   - `python3-requests`: Thư viện Python gửi yêu cầu HTTP/HTTPS cho kịch bản `phishing_monitor.py` ở `CS3`.
   - `pipx install shodan`: Cài công cụ CLI `shodan` trong môi trường ảo riêng (dùng tra cứu `port` phơi lộ ở `CS2` và `CS3` sau khi chạy `shodan init`).
3. Chạy `sudo apt clean` và `sudo poweroff` trên cả hai máy ảo. Chỉnh **Settings > General > Advanced > Shared Clipboard** của Kali về **Disabled**.
4. Trong VirtualBox, chọn từng máy ảo > bấm biểu tượng menu ba gạch > **Snapshots > Take** > đặt tên `clean-baseline` > chụp ảnh **`06-clean-snapshot.png`**.

---

## 5. Quản lý Dữ liệu, Xuất Bằng chứng và Khôi phục Snapshot

```bash
mkdir -p ~/osint-cases/case-01/{raw,logs,screenshots}
cd ~/osint-cases/case-01
find raw/ logs/ screenshots/ -type f | sort | xargs sha256sum > evidence.sha256
tar -czvf case-01-evidence.tar.gz raw/ logs/ screenshots/ evidence.sha256
```

- `mkdir -p ~/osint-cases/case-01/{raw,logs,screenshots}`: Các công cụ OSINT không tự tạo cấu trúc này mà xuất dữ liệu theo tham số `-o` hoặc chuyển hướng `>`; lệnh tạo sẵn bộ khung thư mục quy ước cho từng Case Study.
- `find raw/ logs/ screenshots/ -type f`: Tìm tất cả tệp thường (`-type f`, bỏ qua thư mục) trong ba thư mục bằng chứng.
- `| sort`: Sắp xếp đường dẫn theo thứ tự bảng chữ cái cố định, bảo đảm tệp `.sha256` luôn nhất quán giữa các lần đối chiếu.
- `| xargs sha256sum > evidence.sha256`: Tính mã băm SHA-256 từng tệp và lưu vào `evidence.sha256` (kiểm chứng lại bằng `sha256sum -c evidence.sha256`).
- `tar -czvf`: Tạo lưu trữ (`-c`), nén gzip (`-z`), hiển thị tiến trình (`-v`) thành tệp (`-f`) `.tar.gz`.
- **Truyền dữ liệu ra ngoài VM (Ngắt mạng + `Shared Folders` tạm thời):** Vì Kali chỉ dùng `Internal Network`, `scp` từ Windows Host không thông mạng được. Do đó, sau khi đóng gói `.tar.gz`, bỏ tích **Cable Connected** ở `Adapter 1` để ngắt mạng hoàn toàn → gắn tạm `Shared Folders` trỏ vào `D:\VMs\Exchange\` → copy tệp `.tar.gz` ra → xóa ngay `Shared Folders`.
- **Quy tắc khôi phục Snapshot:** Trong lúc đang làm dở cùng một Case Study, giữ nguyên máy ảo để làm việc liên tục. Chỉ khôi phục về `clean-baseline` khi kết thúc hẳn một Case Study để chuyển sang Case mới, sau khi mở trang nghi ngờ chứa mã độc ở CS3, hoặc khi máy ảo gặp lỗi cấu hình.
