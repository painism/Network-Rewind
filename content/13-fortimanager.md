---
id: fmg
level: 2
port: FMG
title: "FortiManager: đồng bộ và install"
summary: Quản lý nhiều FortiGate từ một chỗ, và đọc trạng thái để không ghi đè nhầm.
labs: fmg
---

## FortiManager dùng để làm gì, khi nào đáng dùng

Hình dung bạn phải quản lý hàng trăm firewall ở hàng trăm chi nhánh. Vào từng máy sửa từng policy thì vừa chậm vừa dễ lệch cấu hình giữa các máy. **FortiManager (FMG)** sinh ra để giải quyết chuyện đó: một máy chủ quản lý tập trung cho thiết bị Fortinet. Bạn sửa cấu hình và policy ở FMG, FMG đẩy xuống các **FortiGate** (firewall của Fortinet). FMG cũng lưu lịch sử cấu hình của từng thiết bị.

Tài liệu hãng nhắm FMG vào hai nhóm:

- Doanh nghiệp nhiều chi nhánh (retail, chuỗi cửa hàng): rất nhiều FortiGate nhỏ, có khi hàng trăm. Kỹ thuật viên chỉ nạp một cấu hình tối thiểu đủ để firewall liên lạc về FMG. Phần còn lại do trung tâm vận hành đẩy xuống.
- MSSP (nhà cung cấp dịch vụ bảo mật): mỗi khách hàng một vùng riêng, cần lưu revision và dọn object không còn dùng.

Việc FMG làm được:

- Cấp phát firewall policy hàng loạt, đặt lịch đẩy thay đổi.
- Lưu **revision history**: mỗi lần cấu hình đổi đều có một bản, so sánh và quay lại được.
- Dựng IPsec VPN dạng mesh hoặc star.
- Làm máy chủ FortiGuard nội bộ để thiết bị tải signature từ FMG thay vì ra Internet.
- Nâng firmware theo lịch, chạy script, có JSON API cho portal hoặc tự động hoá.

FMG và **FortiAnalyzer (FAZ)** chạy trên cùng nền phần cứng và phần mềm. FMG cũng nhận log và làm báo cáo, nhưng bị giới hạn tốc độ log và phải chia tài nguyên với việc quản lý cấu hình. Log ít thì dùng FMG được. Log nhiều thì dùng FAZ riêng. FMG có thể hiển thị log lấy từ FAZ trong cùng giao diện, còn dữ liệu và cấu hình log vẫn nằm ở FAZ.

Vậy khi nào nên dùng? Nếu chỉ có 2–3 firewall và ít người sửa, FMG chỉ thêm một hệ thống phải vận hành. Nếu cần kiểm toán thay đổi, rollout theo lịch hoặc cùng một policy cho nhiều site thì FMG bắt đầu đáng tiền. Đây là nhận định của người viết bài này, không phải số liệu của hãng.

FMG giữ cấu hình của mọi firewall, nên nó phải nằm trong mạng riêng, sau một firewall, chỉ mở những cổng cần thiết. Quản trị qua HTTPS hoặc SSH, giới hạn bằng trusted host. Cổng quản lý mặc định là port1, địa chỉ 192.168.1.99/24, tài khoản `admin` mật khẩu trống. Chỗ này hay quên: đổi mật khẩu ngay lần đầu đăng nhập.

Nguồn: FortiManager 7.2 Study Guide, tr. 7–8, 13–14, 21–24, 26, 32–33.

## Kiến trúc: FGFM, ba tầng dữ liệu

Trước khi bấm gì trên FMG, bạn cần biết dữ liệu nằm ở đâu. Không biết thì sẽ không hiểu vì sao sửa xong mà firewall chưa đổi. FMG tổ chức dữ liệu thành ba tầng:

1. **Tầng device manager**: cấu hình cấp thiết bị (interface, route, DNS, HA, VDOM), revision history và trạng thái của từng FortiGate. Dữ liệu này nằm trong **device database**.
2. **Tầng ADOM**: **policy package** và một **object database** dùng chung cho cả ADOM (address, service, security profile). ADOM là nhóm thiết bị, mục sau sẽ giải thích.
3. **Tầng global ADOM**: object và policy dùng chung cho nhiều ADOM, gồm cả policy header và footer.

Policy package là bộ chứa firewall policy. Policy trong đó tham chiếu object trong database của ADOM. Khi bạn install, FMG sao chép phần ADOM (policy và object) xuống device database, rồi mới đẩy xuống thiết bị. Vì vậy nếu bạn nhìn ở tầng thiết bị trước khi install, sẽ chưa thấy policy mới.

[[hinh:fmg-ba-tang]]

Kênh nói chuyện giữa FMG và FortiGate là **FGFM** (FortiGate to FortiManager protocol). Những điều cần nắm:

- Chạy trên **TCP 541**, tiến trình `fgfmd` bên FortiGate và `fgfmsd` bên FMG.
- Tunnel dựng được từ phía nào cũng được, nên một trong hai bên đứng sau NAT theo cổng vẫn chạy.
- Lần đầu cần user và mật khẩu FortiGate. Sau đó FMG và FortiGate xác thực nhau bằng serial number.
- FortiGate gửi keepalive định kỳ. Trong keepalive có **checksum** cấu hình, FMG dựa vào đó để biết cấu hình thật có khác bản mới nhất mình lưu không.
- Hai tham số thời gian: `fgfm-sock-timeout` (thời gian socket im lặng tối đa) và `fgfm_keepalive_itvl` (chu kỳ keepalive). Im quá timeout thì tunnel sập và cả hai bên thử dựng lại.
- Trên FortiGate phải bật truy cập **FMG-Access** ở interface hướng về FMG.
- Offline mode trên FMG tắt FGFM. Restore backup cũng làm việc này tạm thời.

Có một cơ chế tự cứu đáng biết. Giả sử bạn đẩy một thay đổi làm FortiGate mất liên lạc với FMG, lúc đó bạn không còn đường nào để sửa từ xa. Vì vậy FMG gửi cả lệnh `set` (áp thay đổi) lẫn lệnh `unset` (để gỡ). FortiGate áp lệnh `set` chỉ trong bộ nhớ, rồi thử lại FGFM. Nếu tunnel không lên lại, sau 15 phút (cố định, không chỉnh được) nó chạy `unset`. Nếu `rollback-allow-reboot` bật trên FMG (mặc định tắt) mà tunnel vẫn chết, FortiGate khởi động lại để lấy cấu hình cũ từ file. Tài liệu 7.6 vẫn ghi 900 giây, tức 15 phút ([FGFM: ví dụ rollback](https://docs.fortinet.com/document/fortimanager/7.6.0/fortigate-fortimanager-communications-protocol-guide/679515/example)).

Nguồn: FortiManager 7.2 Study Guide, tr. 16–17, 91, 142, 280–281, 306.

## ADOM, workspace và khoá

**ADOM** (administrative domain) là một nhóm thiết bị có database riêng, dùng để chia quyền quản trị. Ví dụ mỗi khách hàng của MSSP một ADOM, admin của khách này không thấy thiết bị của khách kia. ADOM tắt mặc định. Chỉ `admin` hoặc profile Super_User bật được, và bật xong bạn bị đăng xuất.

Mấy điểm cần nhớ khi dùng ADOM:

- **Loại và phiên bản**: ADOM FortiGate gắn với một phiên bản FortiOS. Phiên bản này quyết định cú pháp CLI và schema database. Không sửa trực tiếp được sau khi tạo, chỉ nâng lên bằng ADOM upgrade. Đừng đưa FortiGate phiên bản cao vào ADOM thấp.
- **Cách chia**: ưu tiên loại thiết bị, rồi phiên bản firmware, sau đó mới tới vùng địa lý, khách hàng, người quản trị, production hay test.
- **Hai phiên bản trong một ADOM** (ví dụ 7.0 và 7.2) chỉ là cách tạm khi đang nâng cấp, không phải trạng thái lâu dài. Nâng FMG không tự nâng ADOM.
- **Nâng ADOM**: mỗi lần một phiên bản. Trước khi nâng, install hết thay đổi đang chờ cho đồng bộ. Sau khi nâng, chạy install preview để xem upgrade đã đổi gì. Nếu ADOM dùng object từ global ADOM thì nâng cả global ADOM cùng phiên bản, không thì mất cấu hình.
- **Chuyển thiết bị sang ADOM khác**: policy và object không đi theo, phải chạy Import Policy lại. VPN Manager phải cấu hình lại. Hãng khuyên tránh, ưu tiên nâng ADOM tại chỗ.
- **Backup mode**: ADOM chỉ đọc, dành cho trường hợp mọi thay đổi vẫn làm trực tiếp trên firewall và FMG chỉ lưu revision. Không có device-level install.
- **Auto-Push-Policy**: nếu bật, thiết bị offline sẽ được install policy package và device settings khi online lại.

**Workspace mode** giải quyết chuyện hai người sửa cùng lúc. Mặc định nó tắt (`workspace-mode disabled`), nên hai admin sửa cùng thiết bị thì người lưu sau ghi đè người trước, và không ai được báo. Khi bật chế độ normal:

- ADOM ở trạng thái chỉ đọc cho tới khi bạn **khoá** ADOM, device hoặc policy package.
- Icon khoá: xám là chưa ai khoá, xanh là bạn đang giữ, đỏ là người khác đang giữ.
- Khoá ADOM tự gỡ các khoá device và policy package nhỏ hơn mà bạn đã giữ trong ADOM đó.
- Phải **save** thay đổi trước khi install.
- Khoá policy package cho phép hai người làm hai package khác nhau trong cùng ADOM. Khoá được cả từng policy riêng, trừ policy đang nằm trong policy block.
- Khoá nhả khi logout hoặc timeout. Nếu trình duyệt chết giữa chừng, ADOM vẫn khoá tới khi phiên hết hạn hoặc ai đó xoá phiên đó.
- Không khoá từng device được nếu ADOM ở device mode Advanced.

**Workflow mode** thêm một bước phê duyệt, giống review trước khi merge code. Người sửa tạo session và submit. Người trong approval group duyệt (approve, reject, discard, xem diff) rồi mới install được. Bật workflow đăng xuất mọi admin. Chỗ này hay nhầm: profile Super_Admin không đủ để duyệt, phải nằm trong approval group.

Nguồn: FortiManager 7.2 Study Guide, tr. 49–55, 62–64, 70–74, 78–84, 239–247.

## Đăng ký thiết bị vào FMG

Muốn FMG quản lý một FortiGate, trước hết FMG phải biết thiết bị đó. Có hai hướng:

- **FMG đi tìm**: trong Device Manager bấm Add Device. Chọn *Discover Device* nếu firewall đang online, hoặc *Add Model Device* nếu chưa có máy.
- **FortiGate tự gọi**: bạn khai địa chỉ FMG trên FortiGate (mục central management). Thiết bị xuất hiện trong **Unauthorized Devices** của root ADOM. Admin kiểm tra rồi authorize, và có thể chọn ADOM khác root nếu ADOM đó cùng loại FortiGate.

```
config system central-management
    set type fortimanager
    set fmg 198.51.100.10
end
```

Khi discover, mặc định FMG dùng đăng nhập OAuth qua cửa sổ trình duyệt. Nếu firewall sau NAT mà trình duyệt không tới được địa chỉ trong, hoặc FortiOS là 6.4 trở xuống, dùng *legacy device login* với user và mật khẩu có quyền đọc-ghi đầy đủ.

Quá trình add gồm hai bước. **Discovery**: lấy thông tin tối thiểu (model, firmware, serial, HA mode). **Adding**: lấy toàn bộ cấu hình và lưu thành revision đầu tiên, gồm cả object không dùng. Sau đó bạn chọn:

- **Import Now**: chạy Import Policy wizard ngay, tạo một policy package mới và nạp object vào database của ADOM.
- **Import Later**: chỉ nạp cấu hình cấp thiết bị. Policy và object phải import sau.

Thiết bị đi qua đường unauthorized hoặc add-multiple thì không tự có policy package. Bạn phải chạy Import Policy.

Trong wizard, có mấy chỗ cần để ý:

- **Interface mapping**: đặt tên chung cho interface (ví dụ port1 thành WAN) để một package dùng được cho nhiều thiết bị. Tên phân biệt hoa thường: `WAN` và `wan` là hai interface khác nhau.
- Chọn import tất cả policy hay chỉ một số, tất cả object hay chỉ object được policy tham chiếu (mặc định: tất cả policy, chỉ object phụ thuộc).
- **Object conflict**: cùng tên khác giá trị. Cột Use Value From mặc định chọn giá trị của FortiGate. Chọn FortiManager thì lần install tới ghi giá trị của FMG xuống firewall.
- Cuối cùng tải **import report**. Báo cáo chỉ tải được ở trang cuối này, bỏ qua là mất.

**Model device** là thiết bị khai trước khi máy tới. Liên kết bằng serial number (bắt buộc với FortiGate) hoặc pre-shared key nếu khai nhiều máy. Firewall phải có địa chỉ FMG trong central management. Dùng pre-shared key thì còn phải chạy **lệnh register trên CLI của FortiGate**, kèm serial của FMG và key đó (tr. 131). Khi máy lên mạng, FMG tự nhận và bạn install cấu hình đã chuẩn bị. Device blueprint (7.2) gói trước firmware, device group, template và policy package cho từng model để onboarding nhanh.

Về giấy phép: một cụm HA tính là một thiết bị, còn mỗi VDOM tính là một thiết bị. FMG xem cụm HA như một thiết bị, không kiểm tra HA có đồng bộ không. Cấu hình HA được đọc về nhưng không bị ghi đè khi install, và thay đổi HA không làm checksum đổi nên không gây out-of-sync.

Nếu discover không thành, kiểm lần lượt: hai bên ping được nhau; offline mode đang tắt; cả hai chiều gói tin tới nơi (sniffer cả hai máy); user và mật khẩu đúng; FMG-Access bật ở interface hướng FMG; thiết bị đang nằm ở danh sách unauthorized; đồng hồ hai máy khớp.

Nguồn: FortiManager 7.2 Study Guide, tr. 113–134, 137–138, 142–145.

## Các trạng thái: đọc đúng để biết phải làm gì

Màn hình Device Manager có nhiều cột trạng thái, và người mới hay đọc lẫn chúng. Lý do là FMG so sánh ba thứ với nhau: **running config** trên FortiGate, **revision mới nhất** FMG lưu cho thiết bị đó, và **device database** hay **policy package** trong FMG. Mỗi phép so sánh ra một trạng thái riêng. Đừng gộp chúng làm một.

**Config Status** (running config so với revision mới nhất):

- **Synchronized**: bản revision mới nhất (do install, retrieve hay auto-update tạo ra) khớp với cấu hình đang chạy.
- **Out-of-Sync**: không khớp, do ai đó sửa trực tiếp trên FortiGate mà FMG chưa lấy, hoặc do một lần install hỏng giữa chừng. Nên **retrieve**.
- **Conflict**: vừa có sửa cục bộ chưa lấy về, vừa có sửa trên FMG. Cũng có thể là dấu hiệu install lỗi. Tuỳ thay đổi mà retrieve hoặc install.
- **Unknown**: FMG không xác định được, vì thiết bị không liên lạc được, hoặc install lỗi một phần, hoặc đây là model device chưa có revision.

**Device Settings Status** (device database so với revision mới nhất):

- **Modified**: bạn đã sửa cấu hình cấp thiết bị trên FMG, chưa install. Install xong thì về trạng thái đồng bộ.
- **Auto-Updated**: thay đổi làm trực tiếp trên FortiGate và FMG đã tự lấy về database.
- **Modified (recent auto-updated)**: FMG có thay đổi chưa install, và đồng thời FMG cũng vừa tự lấy một thay đổi cục bộ.

**Policy Package Status**:

- **Imported**: package được import thành công cho thiết bị.
- **Synchronized** (sau khi install hiện là Installed): policy và object khớp giữa FMG và thiết bị.
- **Never Installed**: thiết bị chưa có package nào được import hay install.
- **Modified**: bạn đã sửa package trên FMG, chưa đẩy.
- **Out-of-sync**: package không còn khớp với cấu hình policy và object trong revision mới nhất, vì có sửa cục bộ hoặc một lần install hỏng giữa chừng. Cách xử lý của hãng: retrieve, rồi import policy.
- **Conflict**: sửa policy cục bộ chưa import, và cũng sửa trên FMG. Import package hoặc install, tuỳ thay đổi nào cần giữ.
- **Unknown**: FMG không xác định được. Tài liệu 7.6 nêu một ca hay gặp: cấu hình được retrieve về sau khi đã import hoặc install, ví dụ sau khi nâng FortiOS ([FortiManager 7.6: Policy package status](https://docs.fortinet.com/document/fortimanager/7.6.0/administration-guide/641479/viewing-policy-package-status)).

Chỗ này hay nhầm: trạng thái policy package độc lập với Config Status. Bạn có thể thấy config đồng bộ mà package là Modified, nghĩa là chỉ policy cần đẩy.

Trên CLI, `diagnose dvm device list` cho từng thiết bị hoặc VDOM: serial, IP kết nối, firmware, HA mode và trạng thái. Trường `db` cho biết device database có thay đổi chưa đẩy không (`modified` hoặc `not modified`). Trường `cond` là `pending` khi có thay đổi chờ và `OK` sau khi install. Cùng dòng đó có trạng thái policy package. Muốn kiểm tunnel thì dùng `diagnose fgfm session-list`.

[[hinh:fmg-man-hinh]]

Nguồn: FortiManager 7.2 Study Guide, tr. 155–160, 221–222.

## Luồng install và khi có người sửa tại chỗ

Quy tắc đầu tiên: sửa trong Device Manager hoặc Policy & Objects chưa tác động lên firewall. Chỉ khi install, firewall mới đổi.

Luồng chuẩn:

1. Sửa trên FMG (và save nếu workspace bật).
2. Mở **Install Wizard**. Chọn *Install Device Settings (only)* để đẩy cấu hình cấp thiết bị, hoặc *Install Policy Package & Device Settings* để đẩy cả policy.
3. Chọn thiết bị đích. Preview được tối đa 10 thiết bị một lần.
4. Validation: package phải hợp với thiết bị đích (ví dụ interface mapping phải tồn tại trên thiết bị).
5. **Install Preview**: xem đúng các lệnh sẽ gửi. Có thể tải file txt. Thấy khác ý định thì huỷ ở đây, đừng bỏ qua bước này.
6. Install. Xem **install log**: lệnh nào FortiGate nhận, lệnh nào từ chối. FMG tạo một revision mới.

Ngoài luồng chuẩn còn hai lối tắt. *Quick Install* chỉ cài cấu hình **cấp thiết bị**, không cài policy. Nó bỏ qua preview và không huỷ được sau khi bắt đầu, nên chỉ dùng khi chắc chắn. *Re-install Policy* cài lại package đã gán, không hỏi gì nhưng vẫn xem trước được thay đổi. Nó không dùng được khi trạng thái là Never Installed. Lần install policy đầu tiên thường có nhiều thay đổi, vì object bị đổi tên lúc import và object thừa bị gỡ. Có thể tạo ADOM revision hoặc đặt lịch install ngay trong wizard.

Hai điểm dễ gây thiệt hại:

- Nếu lúc import bạn chỉ chọn một phần policy, phần không import sẽ **bị xoá khỏi firewall** ở lần install sau, vì package không chứa chúng. Object thừa không gắn policy cũng bị gỡ.
- Mỗi thiết bị chỉ có một policy package đang hoạt động. Gán package mới thì wizard cảnh báo tên package cũ.

### Khi ai đó sửa trực tiếp trên FortiGate

Chuyện này xảy ra thường xuyên: một đồng nghiệp đang xử lý sự cố và vào thẳng firewall thêm một policy. FMG phản ứng thế nào tuỳ vào auto-update.

- Mặc định **auto-update** bật: FMG thấy checksum đổi, kéo cấu hình về, tạo revision mới và cập nhật device database. Chỉ phần cấp thiết bị được cập nhật. Policy và object thì không tự vào package.
- Hệ quả: FMG không còn chắc package khớp với policy đang chạy, nên **Policy Package Status chuyển Out-of-sync**. Chạy **Import Policy** để đồng bộ, nếu không install lần sau có thể xoá thay đổi cục bộ đó.
- Tắt auto-update thì thay đổi cục bộ không tự về. Admin FMG chọn chấp nhận hoặc từ chối, và trong lúc chờ Config Status là Out-of-Sync.
- **Retrieve Config** tạo revision mới từ running config nếu có khác biệt. Nó chỉ kéo từ thiết bị về, không đẩy gì xuống. Policy vẫn cần Import Policy.
- **Revert** trong revision history đặt device database về bản cũ. Bạn vẫn phải install thì mới tác động firewall, và install đó lại sinh revision mới là bản sao của bản cũ. Revert chỉ quay lại cấp thiết bị, không quay lại policy package.
- Revision Diff so hai revision (hoặc với factory default), xuất toàn bộ, chỉ phần khác, hoặc thành script. Cột Installation và Created by cho biết ai hay quy trình nào tạo revision.
- Chỉ nhập lại được file cấu hình đã tải từ chính FMG.

Nguồn: FortiManager 7.2 Study Guide, tr. 165–170, 174–181, 188, 224–229, 281.

# Quiz

### FMG nhận log từ rất nhiều firewall với tốc độ cao. Hướng nào hợp với tài liệu hãng?
- [x] Dùng một FortiAnalyzer riêng cho log, FMG lo cấu hình
- [ ] Giữ FMG làm nơi nhận log chính, vì cùng phần cứng
- [ ] Tắt báo cáo trên FMG và để thiết bị tự lưu
- [ ] Đặt FMG ở chế độ Backup ADOM để chịu tải
> FMG nhận log được nhưng bị giới hạn tốc độ, lại phải chia tài nguyên với việc quản lý cấu hình. Log nhiều thì tách ra FAZ riêng.

### Tunnel quản lý giữa FMG và FortiGate dùng gì, và ai dựng được?
- [x] TCP 541, một trong hai bên đều dựng được
- [ ] UDP 541, chỉ FortiGate dựng
- [ ] TCP 5199, chỉ FMG dựng
- [ ] TCP 443, chỉ FMG dựng
> FGFM chạy trên TCP 541. Hai cổng còn lại có việc khác: 5199 là heartbeat HA của FMG, 443 dùng để tải gói FortiGuard.

### Bạn thêm một static route cho FortiGate ngay trong Device Manager. Điều gì đúng?
- [x] Device Settings Status là Modified, firewall chưa đổi gì
- [ ] Route có hiệu lực ngay vì FGFM đang kết nối
- [ ] Config Status chuyển Conflict
- [ ] Policy Package Status chuyển Out-of-sync
> Thay đổi mới nằm trong device database trên FMG. Chỉ khi install, FMG mới gửi lệnh xuống thiết bị.

### Config Status của một FortiGate là Out-of-Sync. Nguyên nhân nào hợp lý nhất?
- [x] Ai đó sửa trên firewall mà FMG chưa lấy, hoặc một lần install hỏng giữa chừng
- [ ] Bạn vừa sửa policy package trên FMG và chưa install
- [ ] FortiGate đang là model device chưa online
- [ ] ADOM đang bật workspace mode
> Out-of-Sync nghĩa là running config không khớp revision mới nhất. Sửa package mà chưa install thì package là Modified, còn model device chưa online thì là Unknown.

### Auto-update đang bật. Một kỹ sư thêm policy trực tiếp trên FortiGate. Sau đó bạn mở FMG, trạng thái nào là hệ quả?
- [x] Revision mới được tạo, policy package chuyển Out-of-sync
- [ ] Policy mới tự vào package, mọi thứ Synchronized
- [ ] Revision mới được tạo, FMG xoá policy khỏi firewall ngay
- [ ] Không có gì thay đổi, vì auto-update chỉ chạy lúc install
> Auto-update chỉ kéo phần cấp thiết bị về. Policy và object cần Import Policy, nếu không thì lần install sau có thể xoá policy đó.

### Chọn Install Device Settings (only) trong wizard sẽ làm gì?
- [x] Chỉ đẩy thay đổi cấp thiết bị, policy package giữ nguyên trạng thái
- [ ] Đẩy cả policy package và object
- [ ] Chỉ tạo revision, không gửi lệnh nào
- [ ] Cài lại toàn bộ cấu hình từ factory default
> Muốn đẩy cả policy phải chọn Install Policy Package & Device Settings. Chọn nhầm kiểu này là lý do hay gặp khiến rule mới chưa tới firewall.

### Bạn Revert một revision cũ trong revision history rồi install. Điều gì đúng?
- [x] Chỉ cấu hình cấp thiết bị quay lại, và có thêm một revision mới là bản sao
- [ ] Policy package cũng tự quay về bản tại thời điểm đó
- [ ] Revert có hiệu lực ngay trên firewall, không cần install
- [ ] Các revision sau bản đó bị xoá
> Revert đặt device database về bản cũ, vẫn phải install, và không đụng tới policy package. Muốn quay lại policy thì phải import hoặc dùng ADOM revision.

### Lúc import bạn chỉ chọn 40 trong 60 policy của firewall. Sau đó bạn install package. Kết quả?
- [x] 20 policy không import bị xoá khỏi firewall
- [ ] 20 policy giữ nguyên vì FMG không biết chúng
- [ ] Install bị chặn cho tới khi import đủ
- [ ] 20 policy chuyển sang disabled
> Package không chứa 20 policy đó, nên install làm firewall khớp với package và chúng bị xoá. Vì vậy lần install đầu phải xem install preview.

### Một install xong, tunnel FGFM không lên lại. Điều gì xảy ra trên FortiGate nếu không ai can thiệp?
- [x] Sau 15 phút nó chạy lệnh unset, và có thể reboot nếu rollback-allow-reboot bật
- [ ] Giữ cấu hình mới vĩnh viễn vì đã áp xong
- [ ] Hoàn tác ngay lập tức khi tunnel mất
- [ ] Chờ đúng bằng fgfm-sock-timeout rồi hoàn tác
> Lệnh set chỉ áp trong bộ nhớ nên còn đường lui. Mốc 15 phút là cố định, không phụ thuộc sock timeout.
