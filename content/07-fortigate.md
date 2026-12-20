---
id: forti
level: 1
port: FortiGate
title: FortiGate nền tảng
summary: Gói tin qua FortiGate phải vượt những chốt nào, và hỏng ở chốt nào thì log ra sao.
labs: forti
---

## Đường đi của gói đầu tiên

Thuộc thứ tự này là dò được phần lớn sự cố:

1. Vào interface
2. DNAT (VIP)
3. RPF check và routing
4. Firewall policy
5. Security profile
6. SNAT
7. Ra interface

Gói đầu tạo **session**. Các gói sau khớp session thì đi theo session đó. Khi bạn sửa policy, mặc định FortiGate xét lại mọi session đang dùng policy đó. Nếu `firewall-session-dirty` đặt là `check-new` thì chỉ session mới theo cấu hình mới, session cũ vẫn chạy như trước.

Thứ tự trên là bản rút gọn. Bản đầy đủ của Fortinet còn DoS policy, IPsec, NP offload...

[[hinh:fgt-goi-dau]]

## Firewall policy

- Khớp theo: interface vào, interface ra, source (kèm user), destination, service, schedule.
- Xét từ trên xuống, dừng ở dòng đầu khớp (policy có VIP là ngoại lệ, xem mục Deny policy và VIP). Không khớp gì thì rơi vào **implicit deny, policy 0**.
- **Policy ID không phải thứ tự.** Thứ tự là vị trí trong danh sách.
- Traffic tới **chính FortiGate** (GUI, SSH, ping, VPN) không đi qua firewall policy mà qua **local-in policy**, `allowaccess` và trusted host.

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

FortiGate kiểm tra có đường về source qua đúng interface gói đi vào hay không.

- **Feasible** (mặc định): chỉ cần **có một route active** về source qua interface đó.
- **Strict**: phải là đường về **tốt nhất**.

Case hay gặp: hai đường WAN, wan2 đặt **distance** cao hơn nên route không active, mọi gói từ Internet vào wan2 bị drop. Cách sửa: cùng distance, khác **priority**.

Nguồn: [FortiOS 7.6: Routing concepts, Reverse path look-up](https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/139692/routing-concepts)

[[hinh:fgt-vip-rpf]]

## Deny policy và VIP

Policy deny với destination `all` có thể **không chặn** được traffic vào VIP, vì policy có VIP, hoặc có bật `match-vip`, được **ưu tiên hơn** các policy khác dù nằm thấp hơn trong danh sách. Bật `set match-vip enable` trong policy deny đó. Từ FortiOS 7.2.4, tuỳ chọn này bật sẵn cho policy deny **tạo mới**.

Nguồn: [FortiOS: Best practices cho policy](https://docs.fortinet.com/document/fortigate/7.4.0/best-practices/862226/policies)

## Security profile và SSL inspection

- Profile (AV, IPS, web filter, application control, DNS filter) chỉ chạy trên policy **ACCEPT**.
- **Certificate inspection**: chỉ xem chứng chỉ và tên miền.
- **Deep inspection**: giải mã, xem được nội dung, cần cài CA của FortiGate lên máy client. Thiếu nó thì AV gần như không thấy gì trong HTTPS.
- **Flow-based**: quét khi gói đi qua, nhẹ hơn.
- **Proxy-based**: giữ lại để dựng đủ nội dung, có thêm tính năng, tốn tài nguyên hơn.

## Bộ lệnh debug phải thuộc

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

**Nguy hiểm:** `session clear` không có filter sẽ xoá toàn bộ session, cả công ty rớt kết nối. Ngoài ra, session đã offload xuống chip NP có thể không hiện trên sniffer.

## VDOM và phiên bản

- **VDOM**: chia một máy thành nhiều firewall ảo. Muốn hai VDOM nói chuyện thì cần VDOM link hoặc nối dây ngoài.
- **FortiOS 7.6.3** bỏ SSL VPN tunnel mode, thay bằng IPsec. Cấu hình cũ **không** tự chuyển khi nâng cấp, phải migrate trước.

# Quiz

### Debug flow báo "Denied by forward policy check (policy 0)". Nghĩa là?
- [x] Không policy nào khớp, rơi vào implicit deny
- [ ] Policy do admin tạo có ID 0 đang chặn
- [ ] Thiếu route
- [ ] RPF fail
> Policy 0 là implicit deny. Kiểm tra interface vào/ra, source, destination, service.

### Debug flow báo "reverse path check fail, drop". Xem chỗ nào?
- [x] Route về source qua interface gói đi vào
- [ ] Security profile
- [ ] NAT trong policy
- [ ] DNS
> RPF cần có route active về source qua đúng interface đó.

### DNAT của VIP xảy ra lúc nào?
- [x] Trước khi tra route và xét policy
- [ ] Sau khi xét policy
- [ ] Sau SNAT
- [ ] Chỉ ở gói trả lời
> Vì thế route và policy đều nhìn thấy địa chỉ đã đổi.

### Muốn giới hạn ai được SSH vào FortiGate, cấu hình ở đâu?
- [x] Trusted host hoặc local-in policy
- [ ] Firewall policy lan → wan
- [ ] Static route
- [ ] Web filter
> Traffic tới chính firewall không đi qua firewall policy.

### wan2 có distance 20, wan1 distance 10. Ping từ Internet vào IP của wan2 không được. Cách sửa?
- [x] Đặt cùng distance, cho wan2 số priority lớn hơn
- [ ] Tăng distance wan2 lên 30
- [ ] Bật NAT trên wan2
- [ ] Bật strict RPF
> Route wan2 phải active thì RPF mới qua. Số priority lớn hơn nghĩa là kém ưu tiên, wan1 vẫn là đường chính.

### Policy ID 50 nằm trên policy ID 3 trong danh sách. Cái nào được xét trước?
- [x] ID 50
- [ ] ID 3
- [ ] ID nhỏ hơn luôn xét trước
- [ ] Xét đồng thời
> Vị trí quyết định, ID chỉ là tên.

### AV profile đã bật nhưng không bắt được file độc tải qua HTTPS. Nguyên nhân hay gặp?
- [x] Chỉ dùng certificate inspection
- [ ] Policy bật NAT
- [ ] Thiếu VDOM
- [ ] Sai route priority
> Cần deep inspection mới thấy nội dung bên trong HTTPS.

### Trước khi gõ "diagnose sys session clear" phải làm gì?
- [x] Đặt session filter
- [ ] Tắt HA
- [ ] Xoá policy
- [ ] Khởi động lại
> Không filter là xoá toàn bộ session đang chạy.

### "iprope_in_check() check failed on policy 0, drop" thường nghĩa là gì?
- [x] FortiGate coi gói là gửi cho chính nó và không cho phép
- [ ] Policy lan → wan bị thiếu
- [ ] Route bị trùng
- [ ] IPS chặn
> Đây là chốt local-in. Xem trusted host, allowaccess, hoặc VIP chưa được áp dụng.
