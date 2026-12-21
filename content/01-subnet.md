---
id: subnet
level: 0
port: Subnet
title: IP và subnet
summary: Đọc được mask, network, broadcast và wildcard mà không cần máy tính.
labs: subnet
---

## Prefix chia địa chỉ làm hai phần

Router cần biết một IP nằm ở "nhà" nào và là "căn" nào trong nhà đó. Prefix là thứ cho nó biết ranh giới giữa hai phần ấy.

Địa chỉ IPv4 có 32 bit. Prefix **/n** nghĩa là n bit đầu là phần **network** (số nhà), phần còn lại là phần **host** (số căn).

Số địa chỉ trong subnet là 2 mũ (32 − n). Số host dùng được thì trừ 2, vì một địa chỉ là network và một địa chỉ là broadcast.

Hai trường hợp đặc biệt bạn sẽ gặp:

- /31 dùng cho link point-to-point (nối thẳng hai thiết bị). Cả 2 địa chỉ đều dùng được, không bị trừ (RFC 3021).
- /32 là đúng một host, hay gặp ở loopback và host route.

Nguồn: [RFC 4632: CIDR](https://www.rfc-editor.org/rfc/rfc4632.html), [RFC 1122: địa chỉ broadcast](https://www.rfc-editor.org/rfc/rfc1122.html), [RFC 3021: prefix /31](https://www.rfc-editor.org/rfc/rfc3021.html)

## Tính nhanh bằng block size

Không ai ngồi đổi sang nhị phân mỗi lần cần tính. Có một cách tắt: tìm octet mà mask bị cắt giữa chừng, rồi lấy **block = 256 − giá trị mask**. Network luôn là bội số của block.

Ví dụ `192.168.1.77/27`: mask là .224, nên block = 32. Bội số của 32 gần nhất mà không vượt quá 77 là 64. Vậy network là .64, broadcast là .95, host từ .65 đến .94.

Chỗ này hay nhầm: broadcast là địa chỉ ngay trước network kế tiếp (64 + 32 = 96, trừ 1 ra 95), không phải network cộng block.

[[hinh:subnet-cung-khac]]

## Wildcard mask

Một số lệnh không dùng mask thường mà dùng wildcard, nên bạn cần đọc được nó. Wildcard là mask đảo ngược: bit **0 = phải khớp**, bit **1 = bỏ qua**. /24 có wildcard `0.0.0.255`, /27 có `0.0.0.31`.

ACL và lệnh `network` của OSPF trên Cisco IOS dùng wildcard. FortiGate dùng mask thường hoặc prefix.

Nguồn: [Cisco: Configure IP Access Lists](https://www.cisco.com/c/en/us/support/docs/security/ios-firewall/23602-confaccesslists.html), [Cisco: OSPF Configuration Guide](https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr3-fwd/ospf/ospf-configuration-guide/ospf.html)

## Địa chỉ private

Private là dải IP dùng trong mạng nội bộ, không route ra Internet. Có ba dải:

- `10.0.0.0/8`
- `172.16.0.0/12` (đến hết 172.31.255.255)
- `192.168.0.0/16`

Chỗ này hay nhầm: dải 172 chỉ private từ 172.16 đến 172.31, không phải mọi IP bắt đầu bằng 172.

Khi xử lý sự cố, bạn còn gặp thêm hai dải nữa. `169.254.0.0/16` là địa chỉ máy tự đặt khi không xin được DHCP. `100.64.0.0/10` là CGNAT của nhà mạng.

Nguồn: [RFC 1918: dải private](https://www.rfc-editor.org/rfc/rfc1918.html), [RFC 3927: link-local](https://www.rfc-editor.org/rfc/rfc3927.html), [RFC 6598: dải cho CGN](https://www.rfc-editor.org/rfc/rfc6598.html)

# Quiz

### 192.168.10.130/26 thuộc network nào?
- [x] 192.168.10.128
- [ ] 192.168.10.64
- [ ] 192.168.10.0
- [ ] 192.168.10.192
> /26 có block 64, nên các network là 0, 64, 128, 192. IP .130 rơi vào khoảng 128–191, tức network .128.

### Một subnet /28 có bao nhiêu host dùng được?
- [x] 14
- [ ] 16
- [ ] 30
- [ ] 12
> /28 chừa 4 bit host, nên có 2 mũ 4 = 16 địa chỉ. Trừ network và broadcast còn 14.

### Wildcard của 255.255.255.240 là gì?
- [x] 0.0.0.15
- [ ] 0.0.0.16
- [ ] 0.0.0.240
- [ ] 0.0.0.31
> Wildcard là mask đảo ngược, tính bằng 255 − 240 = 15 ở octet cuối.

### Máy trạm nhận IP 169.254.8.20. Nguyên nhân hay gặp nhất?
- [x] Không nhận được trả lời từ DHCP server
- [ ] DNS sai
- [ ] Trùng default gateway
- [ ] Không có lỗi, đây là IP bình thường
> Dải 169.254.0.0/16 là APIPA: máy tự đặt IP cho mình khi DHCP không phản hồi. Gặp IP này thì đi kiểm tra DHCP trước.

### Cần subnet nhỏ nhất chứa 50 host. Chọn prefix nào?
- [x] /26
- [ ] /27
- [ ] /25
- [ ] /28
> /26 có 62 host, đủ cho 50. /27 chỉ có 30 host nên thiếu.

### 172.32.5.1 có phải địa chỉ private không?
- [x] Không, dải private 172.x chỉ đến 172.31.255.255
- [ ] Có, mọi 172.x đều là private
- [ ] Có, vì thuộc 172.16.0.0/12
- [ ] Chỉ private khi dùng mask /16
> Dải private 172.16.0.0/12 chỉ bao từ 172.16.0.0 đến 172.31.255.255. 172.32.x.x nằm ngoài dải đó nên không phải private.

### Route tổng hợp gọn nhất cho 10.1.4.0/24 đến 10.1.7.0/24?
- [x] 10.1.4.0/22
- [ ] 10.1.4.0/23
- [ ] 10.1.0.0/21
- [ ] 10.1.4.0/24
> Bốn subnet /24 liên tiếp (4, 5, 6, 7) bắt đầu ở bội số của 4, nên gộp được thành một /22.
