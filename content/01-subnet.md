---
id: subnet
level: 0
port: Subnet
title: IP và subnet
summary: Đọc được mask, network, broadcast và wildcard mà không cần máy tính.
labs: subnet
---

## Prefix chia địa chỉ làm hai phần

Địa chỉ IPv4 có 32 bit. Prefix **/n** nghĩa là n bit đầu là phần **network**, còn lại là phần **host**.

- Số địa chỉ trong subnet: 2 mũ (32 − n). Số host dùng được: trừ 2 (network và broadcast).
- /31 dùng cho link point-to-point: cả 2 địa chỉ đều dùng được (RFC 3021).
- /32 là đúng một host, hay gặp ở loopback và host route.

Nguồn: [RFC 4632: CIDR](https://www.rfc-editor.org/rfc/rfc4632.html), [RFC 1122: địa chỉ broadcast](https://www.rfc-editor.org/rfc/rfc1122.html), [RFC 3021: prefix /31](https://www.rfc-editor.org/rfc/rfc3021.html)

## Tính nhanh bằng block size

Lấy octet mà mask bị cắt giữa chừng: **block = 256 − giá trị mask**. Network luôn là bội số của block.

Ví dụ `192.168.1.77/27`: mask .224, block = 32. Bội số 32 gần nhất không vượt quá 77 là 64. Vậy network .64, broadcast .95, host .65 đến .94.

[[hinh:subnet-cung-khac]]

## Wildcard mask

Wildcard là mask đảo ngược: bit **0 = phải khớp**, bit **1 = bỏ qua**. /24 có wildcard `0.0.0.255`, /27 có `0.0.0.31`.

ACL và lệnh `network` của OSPF trên Cisco IOS dùng wildcard. FortiGate dùng mask thường hoặc prefix.

Nguồn: [Cisco: Configure IP Access Lists](https://www.cisco.com/c/en/us/support/docs/security/ios-firewall/23602-confaccesslists.html), [Cisco: OSPF Configuration Guide](https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr3-fwd/ospf/ospf-configuration-guide/ospf.html)

## Địa chỉ private

- `10.0.0.0/8`
- `172.16.0.0/12` (đến hết 172.31.255.255)
- `192.168.0.0/16`

Thêm hai dải hay gặp khi xử lý sự cố: `169.254.0.0/16` (máy không xin được DHCP) và `100.64.0.0/10` (CGNAT của nhà mạng).

Nguồn: [RFC 1918: dải private](https://www.rfc-editor.org/rfc/rfc1918.html), [RFC 3927: link-local](https://www.rfc-editor.org/rfc/rfc3927.html), [RFC 6598: dải cho CGN](https://www.rfc-editor.org/rfc/rfc6598.html)

# Quiz

### 192.168.10.130/26 thuộc network nào?
- [x] 192.168.10.128
- [ ] 192.168.10.64
- [ ] 192.168.10.0
- [ ] 192.168.10.192
> /26 có block 64: 0, 64, 128, 192. 130 nằm trong khoảng 128–191.

### Một subnet /28 có bao nhiêu host dùng được?
- [x] 14
- [ ] 16
- [ ] 30
- [ ] 12
> 2 mũ 4 = 16 địa chỉ, trừ network và broadcast còn 14.

### Wildcard của 255.255.255.240 là gì?
- [x] 0.0.0.15
- [ ] 0.0.0.16
- [ ] 0.0.0.240
- [ ] 0.0.0.31
> 255 − 240 = 15.

### Máy trạm nhận IP 169.254.8.20. Nguyên nhân hay gặp nhất?
- [x] Không nhận được trả lời từ DHCP server
- [ ] DNS sai
- [ ] Trùng default gateway
- [ ] Không có lỗi, đây là IP bình thường
> 169.254.0.0/16 là APIPA: máy tự đặt IP khi DHCP không phản hồi.

### Cần subnet nhỏ nhất chứa 50 host. Chọn prefix nào?
- [x] /26
- [ ] /27
- [ ] /25
- [ ] /28
> /26 có 62 host. /27 chỉ có 30.

### 172.32.5.1 có phải địa chỉ private không?
- [x] Không, dải private 172.x chỉ đến 172.31.255.255
- [ ] Có, mọi 172.x đều là private
- [ ] Có, vì thuộc 172.16.0.0/12
- [ ] Chỉ private khi dùng mask /16
> 172.16.0.0/12 bao từ 172.16.0.0 đến 172.31.255.255.

### Route tổng hợp gọn nhất cho 10.1.4.0/24 đến 10.1.7.0/24?
- [x] 10.1.4.0/22
- [ ] 10.1.4.0/23
- [ ] 10.1.0.0/21
- [ ] 10.1.4.0/24
> Bốn subnet /24 liên tiếp, bắt đầu ở bội số của 4, gộp thành /22.
