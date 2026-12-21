---
id: routing
level: 0
port: Routing
title: "Routing: chọn đường"
summary: Ba tầng quyết định là administrative distance, metric và longest prefix match.
labs: route
---

## Hai pha hay bị nhầm làm một

Router phải trả lời hai câu hỏi khác nhau, ở hai thời điểm khác nhau. Người mới hay gộp chúng làm một, rồi không hiểu vì sao route "tốt hơn" lại không được dùng.

**Pha 1, dựng bảng route.** Khi nhiều nguồn cùng biết *một prefix giống hệt nhau*, router so **administrative distance** (AD, độ tin cậy của nguồn route), thấp hơn thắng. Cùng nguồn thì so **metric**. Chỉ route thắng mới vào bảng.

**Pha 2, chuyển gói.** Router tra IP đích trong bảng và chọn prefix **dài nhất** còn khớp. Lúc này AD không còn vai trò gì.

Hệ quả: route OSPF `/24` thắng static `/16`, dù static có AD thấp hơn. Hai prefix khác nhau thì không bao giờ so AD với nhau.

[[hinh:route-longest-match]]

Nguồn: [Cisco: Route Selection](https://www.cisco.com/c/en/us/support/docs/ip/enhanced-interior-gateway-routing-protocol-eigrp/8651-21.html), [RFC 1812: longest match](https://www.rfc-editor.org/rfc/rfc1812.html)

## AD mặc định: Cisco và FortiGate

Bảng dưới là các giá trị mặc định. Bạn không cần thuộc hết, nhưng nên nhớ vài điểm lệch giữa hai hãng: static (1 so với **10**) và DHCP gateway (254 so với **5**).

| Nguồn route | Cisco IOS | FortiOS |
|---|---|---|
| Connected | 0 | 1 (theo handbook 6.0) |
| Static | 1 | **10** |
| DHCP gateway | 254 | **5** |
| eBGP | 20 | 20 |
| EIGRP nội bộ | 90 | không có |
| OSPF | 110 | 110 |
| RIP | 120 | 120 |
| iBGP | 200 | 200 |

Ở cả hai hãng, connected luôn thắng static mặc định. Bảng route của FortiGate không in distance cho route connected.

Nguồn: [Cisco: Administrative Distance](https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/15986-admin-distance.html), [Cisco: distance của route DHCP](https://www.cisco.com/c/en/us/support/docs/routers/sd-wan/221891-configure-administrative-distance-for-dh.html), [FortiOS 6.0 Handbook: Routing concepts](https://docs.fortinet.com/document/fortigate/6.0.0/handbook/691160/routing-concepts), [FortiOS 7.6: Routing concepts](https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/139692/routing-concepts)

## Floating static: đường dự phòng

Nếu có hai đường ra Internet, bạn muốn đường thứ hai chỉ chạy khi đường đầu hỏng. Cách làm: đặt AD của route dự phòng cao hơn route chính. Bình thường nó nằm ngoài bảng, route chính mất thì nó mới vào.

```
! Cisco: ISP2 dự phòng
ip route 0.0.0.0 0.0.0.0 203.0.113.1
ip route 0.0.0.0 0.0.0.0 198.51.100.1 250
```

Chỗ này hay nhầm: nếu next-hop chết nhưng interface vẫn up thì route chính không bị gỡ, và floating static không bao giờ kích hoạt. Muốn router phát hiện được, cần IP SLA với track (Cisco) hoặc `config system link-monitor` (FortiGate).

[[hinh:route-floating]]

Nguồn: [Cisco: IP SLA Tracking cho static route](https://www.cisco.com/assets/sol/sb/Switches_Emulators_v2_3_5_xx/help/350_550/tesla_350_550_olh/ts_sla_19_3.html), [FortiOS: config system link-monitor](https://docs.fortinet.com/document/fortigate/7.0.2/cli-reference/122620/config-system-link-monitor)

## FortiGate có thêm priority

Floating static dùng distance để chọn một đường, đường kia ẩn đi. FortiGate cho thêm một cách khác bằng **priority**.

Hai static route cùng prefix, **cùng distance** nhưng khác **priority**: cả hai đều nằm trong bảng route, đường có priority **thấp hơn** được dùng.

Khác với distance ở chỗ route phụ vẫn **active**, nên gói đi vào từ đường phụ vẫn qua được RPF check. Bài FortiGate sẽ dùng lại điểm này.

Các lệnh để xem bảng route:

```
get router info routing-table all        # bảng route đang dùng
get router info routing-table database   # cả route không được chọn
get router info routing-table details 8.8.8.8

! Cisco
show ip route 8.8.8.8
show ip cef 8.8.8.8
```

# Quiz

### Bảng có static 10.1.0.0/16 (AD 1) và OSPF 10.1.1.0/24 (AD 110). Gói tới 10.1.1.9 đi đường nào?
- [x] OSPF, vì prefix dài hơn
- [ ] Static, vì AD thấp hơn
- [ ] Chia tải cả hai
- [ ] Bị drop do xung đột
> /16 và /24 là hai prefix khác nhau, nên cả hai đều ở trong bảng và AD không được so. Khi tra gói, longest match quyết định, và /24 dài hơn.

### AD được dùng khi nào?
- [x] Nhiều nguồn cùng đưa ra đúng một prefix
- [ ] Mỗi lần chuyển một gói
- [ ] Khi hai prefix khác độ dài cùng khớp
- [ ] Chỉ khi chạy BGP
> AD chỉ dùng ở pha dựng bảng, để chọn giữa các nguồn đưa ra cùng một prefix, cùng độ dài.

### Static route trên FortiGate có distance mặc định là bao nhiêu?
- [x] 10
- [ ] 1
- [ ] 5
- [ ] 20
> FortiOS mặc định 10, còn Cisco IOS là 1. Đừng mang số của hãng này sang hãng kia.

### Floating static là gì?
- [x] Static có AD cao hơn route chính để làm dự phòng
- [ ] Static không có next-hop
- [ ] Static do OSPF quảng bá
- [ ] Static tự đổi metric theo tải
> AD cao hơn nên nó nằm ngoài bảng, chỉ vào khi route chính biến mất.

### FortiGate có hai default route cùng distance 10, priority 1 (wan1) và 5 (wan2). Điều nào đúng?
- [x] Cả hai trong bảng route, traffic đi wan1
- [ ] Chỉ wan1 trong bảng route
- [ ] Traffic đi wan2
- [ ] Chia tải đều hai đường
> Cùng distance 10 nên cả hai đều active trong bảng. Priority thấp hơn (1) được ưu tiên, nên traffic đi wan1.

### ISP1 hỏng ở phía xa, interface vẫn up. Floating static không chuyển. Vì sao?
- [x] Route chính vẫn hợp lệ vì interface còn up
- [ ] AD dự phòng quá thấp
- [ ] Thiếu OSPF
- [ ] Phải khởi động lại router
> Router chỉ nhìn thấy interface up nên không biết đường đã chết ở xa. Cần IP SLA kèm track, hoặc link-monitor trên FortiGate, để phát hiện.

### Route 0.0.0.0/0 được dùng khi nào?
- [x] Khi không có prefix nào dài hơn khớp
- [ ] Khi đích là Internet, kể cả có route cụ thể
- [ ] Luôn được dùng trước
- [ ] Khi AD bằng 0
> /0 là prefix ngắn nhất, khớp với mọi IP, nên chỉ được dùng khi không có route nào cụ thể hơn.
