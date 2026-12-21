---
id: vpn
level: 2
port: IPsec
title: IPsec VPN
summary: "Phase 1, Phase 2, route, policy: hỏng ở đâu thì sửa ở đó."
labs: vpn
---

## Hai phase

IPsec dựng tunnel qua hai bước, và biết tunnel kẹt ở bước nào là đã thu hẹp được nửa lỗi. Trước hết hai đầu cần tin nhau, sau đó mới thoả thuận cách mã hoá dữ liệu.

- **Phase 1 (IKE SA)**: hai gateway xác thực nhau và dựng kênh điều khiển an toàn. Cần khớp: IKE version, encryption, hash, DH group, PSK hoặc certificate.
- **Phase 2 (IPsec SA)**: kênh chở dữ liệu. Cần khớp: proposal, PFS, và **selector đối xứng**. Selector là cặp subnet nào được đi qua tunnel. IKEv2 có thể tự thu hẹp selector, nhưng đừng trông vào đó.

Chỗ này hay nhầm: "đối xứng" nghĩa là hai đầu là ảnh gương của nhau. Đầu A có local 10.0.1.0/24, remote 10.0.2.0/24 thì đầu B phải có local 10.0.2.0/24, remote 10.0.1.0/24. Chép y hệt sang đầu kia là sai.

**PFS lệch thì triệu chứng tuỳ IKE version:**

- IKEv1: Phase 2 không lên ngay từ đầu.
- IKEv2: tunnel vẫn lên và chạy bình thường, tới lần **rekey** (đổi khoá) mới rớt. Tunnel chập chờn đều đặn theo lifetime thì nghi chỗ này. Nếu khai nhiều selector, chỉ cặp đầu lên được.

Nguồn: [Fortinet: Tunnel IKEv2 rớt mỗi lần rekey](https://community.fortinet.com/fortigate-3/troubleshooting-tip-ikev2-ipsec-tunnel-flaps-at-every-ipsec-rekey-149843)

Lifetime lệch thường không làm tunnel chết ngay, nhưng nên đặt giống nhau.

[[hinh:ipsec-hai-phase]]

## Port và giao thức

Firewall nằm giữa hai đầu phải cho các thứ sau đi qua, nếu không Phase 1 cũng không lên:

- UDP **500**: IKE.
- UDP **4500**: khi có NAT ở giữa (NAT-T), ESP được bọc trong UDP.
- IP protocol **50**: ESP khi không có NAT.

## Route-based: tunnel là một interface

Đây là cách mặc định trên FortiGate. Tunnel được coi như một interface, nên muốn traffic đi vào tunnel thì bạn phải trỏ route vào nó như với mọi interface khác. Tunnel up chưa đủ, cần thêm:

1. Static route tới subnet bên kia, device là tunnel. Thiếu route này thì gói theo default route và ra thẳng wan1.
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

Đọc bộ đếm như sau: **encaps tăng, decaps đứng yên** nghĩa là mình gửi được nhưng không nhận được. Hỏng ở đầu kia hoặc trên đường về, nên đi kiểm tra route và policy ở đầu kia.

Ping được nhưng web, file bị treo: nghi MTU. Header IPsec chiếm chỗ, nên gói lớn bị rơi trong khi ping nhỏ vẫn qua. Hạ MSS bằng `set tcp-mss-sender` và `set tcp-mss-receiver` trong policy FortiGate, hoặc `ip tcp adjust-mss` trên Cisco.

# Quiz

### Phase 1 up, Phase 2 down. Kiểm tra gì?
- [x] Phase 2 proposal, PFS và selector
- [ ] Pre-shared key
- [ ] IKE version
- [ ] IP public của peer
> Phase 1 đã xong nghĩa là PSK, IKE version và peer đều đúng. Với IKEv2 thì PFS lệch chỉ lộ ra khi rekey hoặc ở cặp selector thứ hai trở đi.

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
> Không có route riêng trỏ vào tunnel nên gói theo default route ra wan1.

### encaps tăng đều, decaps bằng 0. Kết luận?
- [x] Gửi được nhưng không nhận được gói về
- [ ] PSK sai
- [ ] Đầu mình thiếu route đi
- [ ] Phase 1 down
> Mình đã mã hoá và gửi đi (encaps tăng), nhưng không có gì về. Kiểm tra route và policy ở đầu kia.

### Đầu A có local selector 10.0.1.0/24, remote 10.0.2.0/24. Đầu B phải là?
- [x] Local 10.0.2.0/24, remote 10.0.1.0/24
- [ ] Giống hệt đầu A
- [ ] Local và remote đều là 10.0.1.0/24
- [ ] Local và remote đều là 10.0.2.0/24
> Hai đầu là ảnh gương của nhau: local của bên này là remote của bên kia.

### Qua VPN ping được nhưng mở trang web bị treo. Nghi gì trước?
- [x] MTU/MSS
- [ ] PSK
- [ ] DH group
- [ ] Router ID
> Header IPsec chiếm chỗ nên gói lớn bị rơi, trong khi ping nhỏ vẫn qua. Hạ MSS là cách xử lý.
