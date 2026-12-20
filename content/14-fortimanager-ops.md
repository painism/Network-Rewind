---
id: fmg-ops
level: 2
port: FMG 2
title: "FortiManager: vận hành"
summary: Dùng chung object và template cho nhiều site, sao lưu, và lần ra lỗi.
labs:
---

## Object, dynamic mapping, biến meta, interface chuẩn hoá

Mọi object trong ADOM nằm trong một database, dùng chung cho các policy package. Một cảnh báo hay bị bỏ sót: package có thể nhân bản để giữ nhiều phiên bản rule, nhưng object chỉ có giá trị hiện tại. Quay về package cũ sẽ gỡ rule mới thêm, không trả lại giá trị object đã sửa. Muốn quay cả hai thì dùng **ADOM revision**, một snapshot toàn bộ Policy & Objects của ADOM (làm nặng file backup).

**Dynamic mapping**: một object logic, giá trị khác nhau theo thiết bị. Ví dụ address `BRANCH-LAN` có giá trị mặc định 172.16.0.0/16, riêng thiết bị Branch-A map thành 172.16.10.0/24. Thiết bị không có mapping dùng giá trị mặc định. Dùng được cho address, interface, VIP, IP pool.

[[hinh:fmg-mapping]]

**Biến meta (meta variable)**: giá trị theo từng thiết bị (ví dụ `branch_id`) đặt trong object, CLI template hay script. Khi install, FMG thay biến bằng giá trị của thiết bị đó. Bạn có thể đánh dấu meta field là bắt buộc để admin không bỏ sót. Template hay script dùng biến sẽ báo thiếu giá trị ở bước validate.

**Normalized interface**: tên interface chung trong policy. Ví dụ `LAN` map sang port2 trên máy nhỏ và port5 trên máy lớn. Policy cùng một package install được lên nhiều model. Khi install, tên chuẩn hoá được dịch thành interface thật. Zone đã có sẵn trên thiết bị thì giữ nguyên.

Một số thao tác cần thận trọng:

- Xoá một object đang được dùng: FMG cảnh báo và có nút *Where Used*. Nếu vẫn xoá, chỗ tham chiếu bị thay bằng object **none** (giá trị null), traffic khớp policy đó sẽ bị chặn, trừ khi có policy khác rộng hơn cho qua (tr. 214).
- *Find Unused Objects* và *Find Duplicate Objects* giúp dọn. Duplicate có thể gộp.
- *Policy Check* chỉ khuyến nghị (trùng lặp, bị che, chồng lấn, mồ côi), không tự sửa.
- *Install On* của từng policy cho phép dùng chung một package nhưng một số rule chỉ cài lên vài thiết bị.
- Đừng tự đặt object bắt đầu bằng chữ `g`: tên đó dành cho object global.
- Import hỏng một phần: nếu hai thiết bị có address cùng tên và khác giá trị, FMG tạo được dynamic mapping, nhưng interface gắn kèm không được khác nhau. Nếu khác, address đó và policy dùng nó không vào package. Package thiếu chúng, nên install sau đó xoá chúng khỏi firewall. Cách sửa: bỏ ràng buộc interface cho khớp, hoặc đổi tên address cho không trùng. Làm bằng script chạy trực tiếp trên firewall hoặc đăng nhập cục bộ.

Nguồn: FortiManager 7.2 Study Guide, tr. 39–42, 123–128, 204–217, 315–316.

## Template và script, và script chạy ở đâu

**Provisioning template** là cấu hình cấp thiết bị dùng lại cho nhiều máy: system, IPsec tunnel, SD-WAN, static route, certificate, threat weight, CLI, NSX-T, firmware. Template gắn với phiên bản ADOM nên một số tuỳ chọn có thể không có. System template tên `default` có DNS, alert email, admin settings. Bạn có thể tạo template từ một thiết bị có sẵn, gán cho nhiều thiết bị trong ADOM, và xuất/nhập sang ADOM khác cùng phiên bản. **CLI template** có nút validate (báo biến thiếu) và preview. Lỗi khi install báo số dòng, tên template, lý do.

Khi template và cấu hình cục bộ có giá trị giống nhau, install bỏ qua dòng đó và chỉ gửi dòng khác. Template system và thay đổi cấp ADOM không xuất hiện trong install preview cấp thiết bị.

**Script** gồm hai loại:

- **CLI script**: lệnh FortiOS như gõ trên console. Đi qua tunnel FGFM.
- **TCL script**: dòng đầu `#!`, không có `exit`. Phải bật `show_tcl_script`. TCL đi qua SSH nên cần user và mật khẩu đúng của thiết bị trong Device Manager.

Script chạy ở một trong ba nơi:

- **Device Database** (mặc định, nên dùng): thay đổi vào database của thiết bị, bạn xem preview rồi install bằng wizard.
- **Policy Package, ADOM Database**: cho thay đổi cấp ADOM (policy, object). Cũng phải install. Không đặt lịch được.
- **Remote FortiGate Directly (via CLI)**: chạy thẳng trên firewall, không có preview. FMG thấy thay đổi qua auto-update, tạo revision mới và cập nhật device database. Dùng cho script lấy thông tin (`show`, `get`), vì chạy lên database thì không ra thông tin gì.

Tóm lại: chạy vào database mà quên install thì firewall không đổi gì, dù script báo thành công.

Ghi chú khác: lịch chạy dùng cho script nhắm device; có Advanced Device Filter để chỉ chạy trên thiết bị khớp điều kiện; script history có execution log và nút chạy lại. Khi viết script, dùng lệnh đầy đủ, dòng `#` là comment, đặt console output của FortiGate ở `standard`. Lỗi hay gặp: `command parse error` (sai từ khoá hoặc định dạng), `unknown action` (dòng trước không chạy), `Device <name> failed-1` (thiếu hoặc sai dòng kết thúc, hoặc thiết bị chưa đồng bộ).

**Device group** gom thiết bị làm một đích cho script, nâng firmware và đổi cấu hình. Muốn xoá nhóm phải gỡ hết thiết bị khỏi nhóm trước.

Nguồn: FortiManager 7.2 Study Guide, tr. 106–109, 185–196.

## Global ADOM: policy header và footer

**Global ADOM** là nơi giữ object và policy dùng chung cho nhiều ADOM. Hai ứng dụng điển hình: nhà mạng muốn khách hàng đi xuyên mạng nhưng không được vào hạ tầng của nhà mạng, hoặc doanh nghiệp muốn một quy tắc bảo mật cấm mọi nơi (ví dụ chặn telnet).

- **Header policy** nằm đầu policy package của ADOM, **footer policy** nằm cuối, bao quanh policy của ADOM.
- Tạo trong *Global Database ADOM*, rồi gán (**Assignment**) cho ADOM và cho từng package trong ADOM.
- Sau khi thêm ADOM, trạng thái là *Pending changes*. Bấm **Assign** để đẩy package global và object dùng tới package của ADOM, hoặc **Assign Selected** để chọn thêm: chỉ object đang dùng hay tất cả, và có tự install lên thiết bị không. Sau đó trạng thái là *Up to date*.
- Một package ADOM chỉ nhận **một** global package. Gán cái thứ hai sẽ gỡ policy của cái trước.
- Admin của ADOM không sửa hay di chuyển được header và footer.
- Policy global chưa tới firewall khi chưa install package.
- Object global bắt đầu bằng chữ `g`, chỉ sửa và xoá ở global ADOM.

Nguồn: FortiManager 7.2 Study Guide, tr. 80, 254–259.

## HA, backup và FortiGuard nội bộ

**Backup**. Tạo từ widget System Information, hoặc đặt lịch bằng CLI. Mặc định mã hoá bằng mật khẩu và phải nhập lại đúng mật khẩu khi restore (bộ phận hỗ trợ của hãng thường xin bản không mã hoá). Backup không chứa log, cache FortiGuard và file firmware. Restore khởi động lại FMG, model và firmware phải khớp với file backup. Tuỳ chọn *Overwrite current IP, routing, and HA settings* mặc định bật: bỏ chọn nếu muốn giữ mạng và HA hiện tại. Restore tạm tắt FGFM tới mọi thiết bị, để tránh FMG thứ hai nhận quản lý nhầm. Có thể chuyển sang model khác bằng lệnh CLI migrate (FTP, SCP, SFTP). Cách này giữ danh sách thiết bị và task database nhưng không giữ system settings. Muốn xoá sạch: `reset all-settings` rồi `format disk`. Trước khi bán hoặc thay đĩa nên xoá sâu (deep-erase).

**HA của FMG**:

- Tối đa 5 máy cùng model và firmware: một primary, tối đa 4 secondary. Mỗi máy có IP riêng, heartbeat chạy trên **TCP 5199**.
- Hoạt động kiểu active-passive. Thay đổi chỉ làm trên primary và được đồng bộ sang secondary: cấu hình, device database, policy database. Vài thiết lập riêng, cơ sở dữ liệu FortiGuard và log không đồng bộ. Gói FortiGuard thì mỗi máy tự tải.
- Secondary chỉ đọc. Muốn sửa phải làm ở primary.
- **Manual failover**: primary chết thì bạn đổi tay một secondary lên primary và trỏ các secondary còn lại tới nó. Không cần khởi động lại.
- **VRRP failover (tự động)**: cần virtual IP (VIP), interface gắn VIP, priority 1–253 (cao hơn làm primary), monitored IP. Mặc định dùng multicast, có thể chọn unicast. FortiGate trỏ tới VIP, không trỏ tới IP thật.
- Phát hiện sự cố sau `heartbeat interval × failover threshold`, cấu hình trên primary.
- Primary cập nhật serial của mọi thành viên HA vào central management của FortiGate.
- Nâng firmware trên primary nâng cả cụm và khởi động lại tất cả, nên cần cửa sổ bảo trì.
- Kiểm tra: `Pending Module Data` phải bằng 0. Cần ép đồng bộ thì chạy lệnh resync trên primary (đồng bộ tất cả) hoặc trên một secondary (chỉ máy đó).

**FMG làm máy chủ FortiGuard**: FMG đồng bộ gói antivirus, IPS, web filter, antispam từ FortiGuard công cộng qua TCP 443 và phát lại cho thiết bị trong mạng. Phải bật *service access* theo từng interface, và bật từng dịch vụ. Lịch cập nhật mặc định 10 phút. *Allow Push Update* cho FDN báo tin khi có gói mới. Nếu FMG sau NAT, cấu hình IP và cổng (mặc định UDP 9443) của thiết bị NAT. Mạng kín thì tắt liên lạc với FortiGuard và tải gói lên thủ công. Firewall không do FMG quản lý vẫn dùng được FMG làm nguồn cập nhật qua `server-list` trong central management. Hợp đồng hết hạn hoặc trial hiển thị là 99, thiết bị đó không nhận được cập nhật.

Nguồn: FortiManager 7.2 Study Guide, tr. 88–92, 328–338, 342–349, 362–363, 367.

## Xử lý sự cố bằng lệnh

Đi theo triệu chứng, không chạy lệnh ngẫu nhiên.

**Thiết bị không lên hoặc mất kết nối**

- `execute ping` từ hai phía.
- `diagnose dvm device list`: thiết bị nằm ở danh sách managed hay unregistered, HA, trạng thái.
- `diagnose fgfm session-list`: tunnel còn sống bao lâu, IP kết nối, địa chỉ link-level.
- Sniffer trên FMG, lọc TCP 541, thấy gói hai chiều hay không.
- Trên FortiGate: `diagnose debug cli 8` và `diagnose debug enable` khi đang discover.
- Trên FMG: `diagnose debug application depmanager 255` rồi `diagnose debug enable`. Output dài, có lẫn các thiết bị khác. Reset mọi debug cũ trước khi bật cái mới.
- Nút *Refresh Device* thử kết nối một lần và kéo về serial, firmware, hợp đồng, thành viên HA. Khi có NAT, ai dựng lại tunnel phụ thuộc phía nào đứng sau NAT. FMG sau NAT: mặc định chỉ FMG dựng lại, vì FortiGate chưa biết địa chỉ đã NAT của FMG. Khai địa chỉ đó trong central management của FortiGate thì cả hai bên đều dựng lại được. FortiGate sau NAT: chỉ FortiGate chủ động dựng lại, FMG coi thiết bị là không tới được. Nút Refresh Device ép FMG thử một lần.

**Trạng thái sai so với kỳ vọng**

- So sánh bằng `execute fmpolicy print-device-database` (device database, gồm sửa cấp thiết bị từ FMG, không gồm system template và policy ADOM) và install preview. Policy mới sửa ở cấp ADOM chỉ xuất hiện ở device database sau khi install.
- Trên FortiGate, `get system mgmt-csum` hiển thị checksum cấu hình mà keepalive gửi đi.

**Install hoặc import hỏng**

- *View Install Log* và verification report: lệnh nào bị từ chối, khác biệt giữa kỳ vọng và thực tế.
- Nguyên nhân thường gặp: ADOM và FortiOS lệch phiên bản nên sai cú pháp; ADOM vừa nâng làm hỏng object; sai thứ tự thao tác, ví dụ đẩy policy dùng SD-WAN khi SD-WAN chưa bật.
- Lỗi **copy** (bước sao chép từ ADOM xuống device database) thường do object phụ thuộc thiếu hoặc database không nhất quán. Khi copy lỗi, device database trả về trạng thái trước đó.
- Lỗi **reload** khi lấy cấu hình: FMG tải file cấu hình và nạp lại device database. Thành công thì database cập nhật nhưng không có revision mới. Lỗi thì lệnh cho biết dòng nào nạp hỏng.
- Quy trình sửa của hãng: kiểm tra phiên bản FortiGate với ADOM; retrieve để database có cú pháp đúng; thử một thay đổi nhỏ cấp thiết bị rồi install để loại trừ lỗi device database; install lại. Bước cuối cùng: tạo ADOM mới đúng phiên bản, chuyển thiết bị sang, retrieve, import lại.

**FMG chậm hoặc task kẹt**

- `get system performance`, `execute top`, `execute iotop`, `diagnose system print df`, crash log.
- Task Monitor: huỷ hoặc xoá task kẹt. Không được thì `diagnose dvm task repair` (giữ log) hoặc `diagnose dvm task reset` (xoá sạch log). Cả hai khởi động lại FMG.
- Tắt máy đột ngột có thể hỏng file system và database. Backup trước khi sửa, dùng UPS, tắt máy đúng cách. Nâng firmware theo đúng đường nâng cấp, mọi admin đã đăng xuất. Lệnh kiểm tra tính toàn vẹn database sẽ sửa lỗi khi chạy, nên backup trước và chạy lại lần hai để xác nhận.

**Thay thiết bị hỏng (RMA)**: ghi tên thiết bị cũ, xoá bản ghi unregistered của máy mới nếu nó đã kịp gọi FMG, rồi chạy `execute device replace sn <tên> <serial mới>` trước khi máy mới liên lạc. Sau đó cho máy mới đăng ký và install lại cấu hình. Với thành viên cụm HA, FMG học serial mới qua tunnel.

Nguồn: FortiManager 7.2 Study Guide, tr. 120, 144–145, 159–161, 277–279, 283, 287–300, 306–310, 314–321.

# Quiz

### Script chạy với đích Device Database báo thành công nhưng firewall không đổi. Lý do?
- [x] Script chỉ thay đổi database trong FMG, chưa install
- [ ] Script TCL không chạy qua FGFM nên bị chặn
- [ ] FortiGate từ chối lệnh nhưng FMG không ghi log
- [ ] Đích Remote FortiGate Directly bị khoá bởi workspace
> Chạy lên database rồi install bằng wizard mới đẩy xuống. Chạy trực tiếp trên thiết bị thì không cần install nhưng không có preview.

### Địa chỉ BRANCH-LAN có giá trị mặc định 172.16.0.0/16 và mapping riêng cho Branch-A. Thiết bị Branch-B không có mapping. Nó nhận giá trị nào?
- [x] Giá trị mặc định 172.16.0.0/16
- [ ] Giá trị của Branch-A, vì map đầu tiên
- [ ] Không nhận gì, install báo lỗi
- [ ] Giá trị rỗng, policy dùng nó bị bỏ qua
> Dynamic mapping chỉ ghi đè cho thiết bị được map. Các thiết bị còn lại dùng giá trị mặc định của object.

### Bạn xoá một address đang được policy dùng, bỏ qua cảnh báo. Điều gì xảy ra với policy đó?
- [x] Tham chiếu thành object none, policy chặn traffic khớp nó
- [ ] Policy bị xoá cùng address
- [ ] Policy tự chuyển sang address `all`
- [ ] FMG từ chối xoá và giữ nguyên
> Object none là null. Dùng Where Used trước khi xoá để biết policy nào bị ảnh hưởng.

### Bạn gán global policy package thứ hai cho một policy package của ADOM đã có global package khác. Kết quả?
- [x] Policy header và footer của package trước bị thay bằng package sau
- [ ] Hai bộ header và footer cùng tồn tại
- [ ] Gán thất bại và báo lỗi
- [ ] Policy của ADOM bị xoá
> Mỗi package ADOM chỉ nhận một global package. Gán thêm sẽ gỡ policy đã gán trước đó.

### Cụm FMG HA có primary và hai secondary. Điều nào đúng?
- [x] Sửa cấu hình chỉ ở primary, secondary đồng bộ từ đó
- [ ] Sửa ở máy nào cũng được, cụm tự gộp
- [ ] Cơ sở dữ liệu FortiGuard được đồng bộ từ primary
- [ ] Heartbeat chạy trên TCP 541
> Secondary chỉ đọc. FortiGuard database và log không đồng bộ, mỗi máy tự tải. Heartbeat dùng TCP 5199.
