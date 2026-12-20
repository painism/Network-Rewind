---
id: vpn
level: 2
port: IPsec
title: IPsec VPN
summary: "Phase 1, Phase 2, route, policy: hỏng ở đâu thì sửa ở đó."
labs: vpn
---

## Hai phase

- **Phase 1 (IKE SA)**: hai gateway xác thực nhau và dựng kênh điều khiển an toàn. Cần khớp: IKE version, encryption, hash, DH group, PSK hoặc certificate.
- **Phase 2 (IPsec SA)**: kênh chở dữ liệu. Cần khớp: proposal, PFS, và **selector đối xứng**.

Lifetime lệch thường không làm tunnel chết ngay, nhưng nên đặt giống nhau.

[[hinh:ipsec-hai-phase]]

## Port và giao thức

- UDP **500**: IKE.
- UDP **4500**: khi có NAT ở giữa (NAT-T), ESP được bọc trong UDP.
- IP protocol **50**: ESP khi không có NAT.

## Route-based: tunnel là một interface

Cách mặc định trên FortiGate. Tunnel up chưa đủ, cần thêm:

1. Static route tới subnet bên kia, device là tunnel.
2. Policy **hai chiều** lan ↔ tunnel nếu cả hai bên đều chủ động kết nối.
3. Thường **không** bật NAT trên policy VPN.
4. Nên thêm blackhole route cùng đích, distance 254, để lúc tunnel down traffic không rò ra default route.

## Debug

```
# FortiGate
diagnose vpn ike gateway list
diagnose vpn tunnel list
diagnose debug application ike -1
diagnose debug enable

! Cisco
show crypto ikev2 sa
show crypto ipsec sa      ! xem encaps / decaps
```

Đọc bộ đếm: **encaps tăng, decaps đứng yên** nghĩa là mình gửi được nhưng không nhận được. Hỏng ở đầu kia hoặc trên đường về.

Ping được nhưng web, file bị treo: nghi MTU. Hạ MSS bằng `set tcp-mss-sender` và `set tcp-mss-receiver` trong policy FortiGate, hoặc `ip tcp adjust-mss` trên Cisco.

# Quiz

### Phase 1 up, Phase 2 down. Kiểm tra gì?
- [x] Phase 2 proposal, PFS và selector
- [ ] Pre-shared key
- [ ] IKE version
- [ ] IP public của peer
> Phase 1 đã xong nghĩa là PSK, IKE version và peer đều đúng.

### Có thiết bị NAT giữa hai gateway. IPsec chở ESP qua port nào?
- [x] UDP 4500
- [ ] TCP 22
- [ ] UDP 53
- [ ] TCP 179
> NAT-T bọc ESP trong UDP 4500.

### Tunnel up, sniffer thấy gói tới subnet xa đi ra wan1. Thiếu gì?
- [x] Route tới subnet xa qua tunnel
- [ ] PSK
- [ ] PFS
- [ ] Certificate
> Không có route riêng nên gói theo default route.

### encaps tăng đều, decaps bằng 0. Kết luận?
- [x] Gửi được nhưng không nhận được gói về
- [ ] PSK sai
- [ ] Đầu mình thiếu route đi
- [ ] Phase 1 down
> Kiểm tra route và policy ở đầu kia.

### Đầu A có local selector 10.0.1.0/24, remote 10.0.2.0/24. Đầu B phải là?
- [x] Local 10.0.2.0/24, remote 10.0.1.0/24
- [ ] Giống hệt đầu A
- [ ] Local và remote đều là 10.0.1.0/24
- [ ] Local và remote đều là 10.0.2.0/24
> Hai đầu là ảnh gương của nhau.

### Qua VPN ping được nhưng mở trang web bị treo. Nghi gì trước?
- [x] MTU/MSS
- [ ] PSK
- [ ] DH group
- [ ] Router ID
> Header IPsec chiếm chỗ, gói lớn bị rơi trong khi ping nhỏ vẫn qua.
