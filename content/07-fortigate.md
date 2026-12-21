---
id: forti
level: 1
port: FortiGate
title: FortiGate nền tảng
summary: Gói tin qua FortiGate phải vượt những chốt nào, và hỏng ở chốt nào thì log ra sao.
labs: forti
---

## Đường đi của gói đầu tiên

Khi một kết nối "không thông", việc khó nhất là không biết nó chết ở đâu. FortiGate xử lý gói theo một thứ tự cố định. Thuộc thứ tự này thì bạn biết nên soi chốt nào trước, và dò được phần lớn sự cố:

1. Vào interface
2. DNAT (VIP)
3. RPF check và routing
4. Firewall policy
5. Security profile
6. SNAT
7. Ra interface

Gói đầu tiên của một kết nối tạo ra một **session**, tức một dòng ghi nhớ "kết nối này đã được phép". Các gói sau khớp session thì đi theo session đó, không phải xét lại từ đầu. Khi bạn sửa policy, mặc định FortiGate xét lại mọi session đang dùng policy đó. Nếu `firewall-session-dirty` đặt là `check-new` thì chỉ session mới theo cấu hình mới, session cũ vẫn chạy như trước.

Thứ tự trên là bản rút gọn. Bản đầy đủ của Fortinet còn DoS policy, IPsec, NP offload...

[[hinh:fgt-goi-dau]]

## Firewall policy

Policy là chỗ bạn quyết định ai được đi đâu. Mỗi policy khớp theo: interface vào, interface ra, source (kèm user), destination, service, schedule.

FortiGate đọc danh sách từ trên xuống và dừng ở dòng đầu tiên khớp. Policy có VIP là ngoại lệ, xem mục Deny policy và VIP bên dưới. Không dòng nào khớp thì gói rơi vào **implicit deny, policy 0**.

Chỗ này hay nhầm: **policy ID không phải thứ tự**. ID chỉ là cái tên. Thứ tự là vị trí của policy trong danh sách, nên policy ID 50 nằm trên policy ID 3 thì ID 50 được xét trước.

Có một loại traffic không đi qua firewall policy: traffic tới **chính FortiGate** (GUI, SSH, ping, VPN). Nó đi qua **local-in policy**, `allowaccess` và trusted host. Vì vậy muốn giới hạn ai được SSH vào firewall thì bạn cấu hình ở các chỗ này, không phải ở policy lan → wan.

Một policy cơ bản cho LAN ra Internet:

```
config firewall policy
  edit 0
    set name "LAN-Internet"
    set srcintf "lan"
    set dstintf "wan1"
    set srcaddr "LAN-NET"
    set dstaddr "all"
    set action accept
    set schedule "always"
    set service "HTTP" "HTTPS" "DNS"
    set nat enable
    set logtraffic all
  next
end
```

`edit 0` nghĩa là tạo mới với ID trống kế tiếp.

## RPF check (chống giả mạo nguồn)

Vì sao cần nó: kẻ xấu có thể gửi gói với source giả. RPF (reverse path forwarding) check chặn việc này bằng cách hỏi ngược lại: "nếu tôi muốn trả lời source này, tôi có đi qua đúng interface gói vừa vào không?". Không có thì gói bị drop.

Có hai mức:

- **Feasible** (mặc định): chỉ cần **có một route active** về source qua interface đó.
- **Strict**: phải là đường về **tốt nhất**.

Case hay gặp: bạn có hai đường WAN và đặt **distance** của wan2 cao hơn. Route của wan2 khi đó không active, nên mọi gói từ Internet vào wan2 đều bị drop vì RPF. Ví dụ: wan1 distance 10, wan2 distance 20, ping từ Internet vào IP của wan2 sẽ không được. Cách sửa: đặt cùng distance, khác **priority**.

Nguồn: [FortiOS 7.6: Routing concepts, Reverse path look-up](https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/139692/routing-concepts)

[[hinh:fgt-vip-rpf]]

## Deny policy và VIP

VIP là cách FortiGate làm DNAT, tức đổi địa chỉ đích để đưa traffic từ ngoài vào máy bên trong. Policy nào có VIP, hoặc có bật `match-vip`, được **ưu tiên hơn** các policy khác dù nằm thấp hơn trong danh sách.

Hệ quả: một policy deny với destination `all` có thể **không chặn** được traffic vào VIP. Muốn chặn thật, bạn bật `set match-vip enable` trong policy deny đó. Từ FortiOS 7.2.4, tuỳ chọn này bật sẵn cho policy deny **tạo mới**.

Nguồn: [FortiOS: Best practices cho policy](https://docs.fortinet.com/document/fortigate/7.4.0/best-practices/862226/policies)

## Security profile và SSL inspection

Security profile (AV, IPS, web filter, application control, DNS filter) là các lớp kiểm tra nội dung gắn vào policy. Chúng chỉ chạy trên policy **ACCEPT**, vì policy chặn thì gói đã bị bỏ, không còn gì để quét.

Với HTTPS, nội dung bị mã hoá nên profile cần biết bạn cho nó nhìn tới đâu:

- **Certificate inspection**: chỉ xem chứng chỉ và tên miền.
- **Deep inspection**: giải mã để xem nội dung, và cần cài CA của FortiGate lên máy client. Thiếu nó thì AV gần như không thấy gì trong HTTPS.

Ngoài ra còn hai kiểu quét:

- **Flow-based**: quét khi gói đi qua, nhẹ hơn.
- **Proxy-based**: giữ lại để dựng đủ nội dung, có thêm tính năng, tốn tài nguyên hơn.

## Bộ lệnh debug phải thuộc

Ba nhóm lệnh dưới đây trả lời ba câu hỏi: gói có tới không, vì sao nó bị drop, và session đang thế nào.

```
# 1. Gói có tới không, ra cổng nào
diagnose sniffer packet any 'host 8.8.8.8 and icmp' 4 10

# 2. Vì sao bị drop
diagnose debug reset
diagnose debug flow filter addr 8.8.8.8
diagnose debug flow show function-name enable
diagnose debug flow trace start 10
diagnose debug enable
#   ...thử lại kết nối...
diagnose debug disable

# 3. Session: LUÔN đặt filter trước khi clear
diagnose sys session filter src 10.0.1.20
diagnose sys session list
diagnose sys session clear
```

**Nguy hiểm:** `session clear` không có filter sẽ xoá toàn bộ session, cả công ty rớt kết nối. Một lưu ý nữa: session đã offload xuống chip NP có thể không hiện trên sniffer, nên đừng vội kết luận "gói không tới".

## VDOM và phiên bản

**VDOM** chia một máy vật lý thành nhiều firewall ảo, mỗi cái có cấu hình riêng. Muốn hai VDOM nói chuyện với nhau thì cần VDOM link hoặc nối dây ngoài.

Về phiên bản: **FortiOS 7.6.3** bỏ SSL VPN tunnel mode, thay bằng IPsec. Cấu hình cũ **không** tự chuyển khi nâng cấp, nên bạn phải migrate trước.

# Quiz

### Debug flow báo "Denied by forward policy check (policy 0)". Nghĩa là?
- [x] Không policy nào khớp, rơi vào implicit deny
- [ ] Policy do admin tạo có ID 0 đang chặn
- [ ] Thiếu route
- [ ] RPF fail
> Policy 0 không phải policy bạn tạo, mà là implicit deny của FortiGate. Soát lại interface vào/ra, source, destination, service của traffic.

### Debug flow báo "reverse path check fail, drop". Xem chỗ nào?
- [x] Route về source qua interface gói đi vào
- [ ] Security profile
- [ ] NAT trong policy
- [ ] DNS
> RPF cần có route active về source, và route đó phải đi qua đúng interface gói vừa vào.

### DNAT của VIP xảy ra lúc nào?
- [x] Trước khi tra route và xét policy
- [ ] Sau khi xét policy
- [ ] Sau SNAT
- [ ] Chỉ ở gói trả lời
> DNAT nằm ở bước 2 trong đường đi của gói, nên route và policy phía sau đều nhìn thấy địa chỉ đã đổi.

### Muốn giới hạn ai được SSH vào FortiGate, cấu hình ở đâu?
- [x] Trusted host hoặc local-in policy
- [ ] Firewall policy lan → wan
- [ ] Static route
- [ ] Web filter
> Traffic tới chính firewall không đi qua firewall policy, nên phải chặn ở trusted host hoặc local-in policy.

### wan2 có distance 20, wan1 distance 10. Ping từ Internet vào IP của wan2 không được. Cách sửa?
- [x] Đặt cùng distance, cho wan2 số priority lớn hơn
- [ ] Tăng distance wan2 lên 30
- [ ] Bật NAT trên wan2
- [ ] Bật strict RPF
> Route wan2 phải active thì RPF mới qua, nên không được để distance cao hơn. Priority lớn hơn nghĩa là kém ưu tiên, nên wan1 vẫn là đường chính.

### Policy ID 50 nằm trên policy ID 3 trong danh sách. Cái nào được xét trước?
- [x] ID 50
- [ ] ID 3
- [ ] ID nhỏ hơn luôn xét trước
- [ ] Xét đồng thời
> Vị trí trong danh sách quyết định thứ tự, ID chỉ là tên.

### AV profile đã bật nhưng không bắt được file độc tải qua HTTPS. Nguyên nhân hay gặp?
- [x] Chỉ dùng certificate inspection
- [ ] Policy bật NAT
- [ ] Thiếu VDOM
- [ ] Sai route priority
> Certificate inspection chỉ xem chứng chỉ. Phải dùng deep inspection mới thấy nội dung bên trong HTTPS.

### Trước khi gõ "diagnose sys session clear" phải làm gì?
- [x] Đặt session filter
- [ ] Tắt HA
- [ ] Xoá policy
- [ ] Khởi động lại
> Không đặt filter thì lệnh xoá toàn bộ session đang chạy, cả công ty rớt kết nối.

### "iprope_in_check() check failed on policy 0, drop" thường nghĩa là gì?
- [x] FortiGate coi gói là gửi cho chính nó và không cho phép
- [ ] Policy lan → wan bị thiếu
- [ ] Route bị trùng
- [ ] IPS chặn
> Đây là chốt local-in, tức gói gửi tới chính FortiGate. Kiểm tra trusted host, allowaccess, hoặc VIP chưa được áp dụng.
