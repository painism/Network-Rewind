---
id: sdwan
level: 2
port: SD-WAN
title: "SD-WAN: chọn đường"
summary: FortiGate đo chất lượng từng đường WAN và chọn đường cho traffic ra sao.
labs: sdwan
---

## SD-WAN là gì, gồm những mảnh nào

Công ty nào cũng có nhiều đường ra ngoài: vài đường Internet, có khi thêm MPLS. Nếu không có gì điều phối, traffic cứ đi theo routing table, đường tốt nằm không còn đường xấu vẫn bị dùng. SD-WAN sinh ra để giải bài này: chọn đường ra theo **chính sách**, trên nhiều kết nối WAN cùng lúc. Bản của Fortinet gọi là **secure SD-WAN** vì chạy ngay trên FortiOS, dùng chung IPsec, ADVPN, ISDB, traffic shaping, UTM với phần firewall.

[[hinh:sdwan-underlay]]

Chỗ này hay nhầm: SD-WAN chỉ điều khiển chiều **đi ra**. Gói trả lời có thể về qua link khác, đừng mong nó tự đối xứng.

SD-WAN trên FortiGate gồm các mảnh sau:

1. **Member**: interface (hoặc tunnel) được đưa vào SD-WAN.
2. **Zone**: nhóm member, dùng trong firewall policy.
3. **Performance SLA**: đo trạng thái và chất lượng từng member. CLI gọi là `health-check`.
4. **Rule**: traffic nào dùng chiến lược chọn member nào. CLI gọi là `service`.
5. **Route** và **firewall policy**: SD-WAN chỉ chọn đường, không mở đường và không cho phép traffic. Thiếu route hoặc policy thì SD-WAN có chọn đúng cũng vô nghĩa.

Toàn bộ cấu hình SD-WAN nằm dưới `config system sdwan`.

Bạn sẽ gặp bốn tình huống dùng phổ biến:

- **DIA** (direct internet access, còn gọi local breakout): mỗi site ra Internet trực tiếp qua nhiều đường ISP. Các đường ISP này gọi là **underlay**.
- **Site-to-site**: các site nối nhau bằng tunnel IPsec chạy trên underlay (Internet, MPLS). Tunnel gọi là **overlay**. Thường là hub-and-spoke.
- **RIA** (remote internet access): traffic Internet của spoke đi qua overlay về hub rồi mới ra ngoài. Dùng để kiểm tra tập trung ở hub, hoặc làm đường dự phòng cho DIA.
- **Cloud on-ramp**: dựng overlay tới điểm gần nhất của nhà cung cấp cloud, hoặc tới một FortiGate VM trong cloud.

Lợi ích chính: dùng nhiều đường Internet rẻ cho phần lớn traffic, để đường đắt như MPLS cho traffic quan trọng hoặc làm dự phòng.

Nguồn: SD-WAN 7.0 Study Guide, tr. 6–15, 22.

## Member và zone

Muốn SD-WAN chọn giữa các đường thì trước hết phải khai báo "các đường" là gì. Đó là việc của member và zone.

**Member** là interface có sẵn của FortiOS: cổng vật lý, VLAN, LAG, USB modem, FortiExtender hoặc tunnel IPsec. Tối đa 512 member mỗi VDOM.

- Muốn thêm interface làm member, phải gỡ mọi tham chiếu tới nó (policy, route, DHCP...) trước. Với cấu hình lớn, dùng **Integrate Interface** trên GUI: FortiGate tự thay tham chiếu bằng zone, chỗ nào không thay được thì để nguyên.
- Một member thuộc đúng một zone.

**Zone** là nhóm member cần cùng bộ policy. Hai zone có sẵn, không xoá được:

- `virtual-wan-link`: nơi member mới rơi vào. Khi nâng cấp từ bản chưa có zone, mọi member cũng vào đây.
- `SASE`: dành cho tích hợp với FortiSASE.

Vì sao cần zone: firewall policy **chỉ tham chiếu được zone, không tham chiếu member**. Nếu không có zone, mỗi lần thêm một đường bạn phải viết lại policy. Thường tách underlay và overlay thành hai zone: underlay bật NAT và kiểm tra chặt vì traffic rời hẳn khỏi công ty, overlay tắt NAT vì đầu kia còn kiểm tra tiếp. Muốn một member có policy riêng, đặt nó vào một zone riêng.

Mỗi member có các thông số sau:

- **Gateway**: next hop của member, mỗi member một gateway. Đặt `0.0.0.0` với interface DHCP, PPPoE hoặc IPsec thì FortiGate tự lấy. Với IPsec, từ 7.0 FortiGate dùng **tunnel ID** (thường là địa chỉ `remote-gw` của phase 1) thay cho gateway.
- **Cost**: mặc định 0. Là tie-breaker của chiến lược Lowest cost.
- **Priority**: mặc định 0, số càng lớn càng kém ưu tiên. Nó chỉ là priority của các static route sinh ra từ zone. Chỗ này hay nhầm với "thứ tự member trong rule", xem phần chiến lược.
- **Source**: IP nguồn của gói probe. `0.0.0.0` nghĩa là dùng IP chính của interface. Cần đặt khi tunnel không có IP.
- **Status**: tắt thì member bị loại khỏi SD-WAN.

Nhiều lệnh diagnose và cấu hình gọi member bằng **số thứ tự cấu hình (seq)** chứ không bằng tên. Hãy biết seq của từng member trước khi debug, nếu không bạn sẽ đọc output mà không biết dòng nào là link nào.

```
diagnose sys sdwan member
diagnose sys sdwan zone
show full-configuration system sdwan
```

Lệnh cuối hiện cả giá trị mặc định, vì `show` thường chỉ in phần khác mặc định.

Nguồn: SD-WAN 7.0 Study Guide, tr. 17, 21, 23, 67–73.

## Performance SLA: dò trạng thái và chất lượng

Rule không tự biết đường nào tốt. Nó cần số đo, và số đo đến từ performance SLA. Một performance SLA gồm hai thứ khác nhau, đừng gộp:

- **Health check**: quyết định member **alive hay dead**, và đo packet loss, latency, jitter.
- **SLA target**: ngưỡng tối thiểu để một member alive được xem là "đạt". Chỉ rule dùng Lowest cost (SLA) hoặc Maximize bandwidth (SLA) mới cần. Một performance SLA có thể có nhiều target.

Cấu hình performance SLA là tuỳ chọn, nhưng thiếu nó thì SD-WAN không có dữ liệu để chọn đường. FortiGate có sẵn vài entry đo tới dịch vụ quen thuộc (FortiGuard, Google Search, AWS).

[[hinh:sdwan-probe]]

### Ba kiểu dò (detection mode)

- **Active**: gửi probe định kỳ qua member tới tối đa hai server. Nên đặt hai server để lỗi của server không bị nhầm thành lỗi của link.
- **Passive**: không probe, đo ngay trên traffic TCP thật đi qua member. Latency lấy từ RTT lúc bắt tay và đóng kết nối TCP, jitter và loss lấy từ header TCP. Đổi lại: **passive không bao giờ phát hiện được member chết**, member luôn là alive. Phải bật `passive-wan-health-measurement` trên firewall policy, và việc này tắt hardware offload của policy đó.
- **Prefer passive**: dùng passive khi có traffic TCP. Sau 3 phút không thấy TCP thì chuyển sang probe active. Có TCP lại thì quay về passive ngay. Trạng thái alive/dead chỉ cập nhật trong lúc đang active. 3 phút là cố định, không đổi được.

Có thêm **per-application passive**: bật `passive-measurement` trong rule để đo chất lượng theo từng ứng dụng mà rule chọn. Nếu rule có nhiều ứng dụng, FortiGate lấy trung bình.

### Giá trị mặc định của active

Nhớ các con số này, vì khi một link "chết mà chưa thấy chuyển", bạn sẽ cần tính xem nó phải chờ bao lâu.

- Ban đầu mọi member đều alive.
- Probe gửi mỗi **500 ms**.
- **5 probe liên tiếp** thất bại thì member thành dead.
- Đã dead thì cần **5 probe liên tiếp** thành công để alive lại.
- `probe-timeout` 500 ms: quá thời gian này coi như mất gói.
- Latency và jitter tính trên **30 probe gần nhất** (`probe-count`). Packet loss luôn tính trên **100 probe gần nhất**.
- Tắt probe chỉ nên để troubleshoot: FortiGate giữ nguyên số đo cuối và không thấy thay đổi nào nữa.

### Giao thức probe

- Dùng chung: ping (ICMP), TCP echo và UDP echo (server nghe port 7, trả lại đúng dữ liệu), TWAMP (chính xác nhất, FortiGate làm client với port mặc định 862, tự làm server thì mặc định 8008), TCP connect (đo RTT SYN/SYN-ACK với `half-open`, hoặc FIN/FIN-ACK với `half-close`).
- Theo ứng dụng: HTTP (GET một đường dẫn, có thể kiểm chuỗi trong nội dung, phân biệt hoa thường), DNS (hỏi bản ghi A, mặc định hỏi `example.com`, có thể kiểm IP trả về), FTP (đăng nhập, có thể tải file).
- IPv6 không hỗ trợ TCP echo, HTTP và TWAMP.
- Danh sách trên theo FortiOS 7.0. Từ 7.4.1 có thêm HTTPS.
- Khi ISP chặn hoặc giới hạn ICMP, đổi sang giao thức khác ping.

### Đạt SLA hay không

`diagnose sys sdwan health-check status` có trường `sla_map` là một bitmask hex. Target cấu hình đầu tiên là bit 0, target thứ hai là bit 1, và cứ thế. Bit bằng 1 nghĩa là member đạt target đó. Ví dụ `0x6` là đạt target 2 và 3, trượt target 1.

Chỗ này hay nhầm: `0x0` có hai nghĩa, hoặc không đạt target nào, hoặc chưa cấu hình target nào. Hãy xem cấu hình để phân biệt.

### Khi member chết

- Bật **Update Static Route**: các static route trùng gateway của member chuyển sang inactive và biến mất khỏi routing table. Route active lại khi member alive.
- Bật **Cascade Interfaces** và chọn alert interface (thường là cổng LAN): tất cả member dead thì FortiGate hạ các alert interface xuống, còn có ít nhất một member alive thì giữ chúng lên. Mục đích là buộc thiết bị phía sau (VRRP, routing động) chuyển sang đường khác.

FortiOS giữ số đo 10 phút gần nhất cho GUI và FortiManager vẽ đồ thị. Thiết lập `sla-fail-log-period` và `sla-pass-log-period` (mặc định 0, nghĩa là không ghi log) nếu muốn FortiAnalyzer có log SLA.

Nguồn: SD-WAN 7.0 Study Guide, tr. 18, 50, 76–100.

## Routing: điều kiện để SD-WAN hoạt động

Phần này là chỗ junior mất nhiều thời gian debug nhất. Lý do: SD-WAN rule thực chất là **policy route**, nên nó phải sống chung với mọi cơ chế routing khác. Có năm nguyên tắc cần thuộc:

1. Khi tạo rule, kernel tạo một policy route tương ứng.
2. **Policy route thường thắng SD-WAN rule.** Một policy route khớp quá rộng sẽ nuốt traffic đáng lẽ thuộc SD-WAN. Hãy thu hẹp tiêu chí.
3. Tra route làm cho session mới và session **dirty** (xem phần session), cả chiều đi lẫn chiều về.
4. Mặc định, rule bị **bỏ qua** nếu route tốt nhất tới đích không đi qua một member SD-WAN. Nếu đi qua member, thì member được chọn trong rule còn phải có route hợp lệ tới đích, không thì bị bỏ qua, xét member kế. Hết member thì bỏ qua cả rule.
5. **Implicit rule chính là tra FIB thường.** Nếu route tốt nhất là ECMP thì FortiGate chia tải.

### Thứ tự tra đường

1. Policy route thường (ID từ 1 đến 65535).
2. ISDB route.
3. SD-WAN rule.
4. Route cache rồi FIB. FIB là bảng routing nhìn từ kernel, gồm routing table cộng các mục hệ thống. Không khớp mục nào: drop và gửi ICMP net unreachable về nguồn.

Theo lưu đồ của Fortinet, policy route có action **Stop Policy Routing** làm FortiGate nhảy thẳng tới route cache, nên các ISDB route và SD-WAN rule bên dưới cũng bị bỏ qua.

Policy route action Forward Traffic còn phải qua bước kiểm FIB:

- Có cả interface ra và gateway: cần một route connected khớp cả hai.
- Chỉ có interface ra: cần một route bất kỳ tới đích đi qua interface đó. Gateway lấy từ route ấy.
- Chỉ có gateway: cần một route connected chứa gateway đó. Interface lấy từ route ấy.
- Không thoả: policy route bị bỏ qua.

Để xem cả ba loại cùng lúc, dùng `diagnose firewall proute list`. ID **không lớn hơn 65535** là policy route thường. ID lớn hơn là ISDB route hoặc SD-WAN rule, và chỉ SD-WAN rule có trường `vwl_service` (ID và tên rule).

### Static route cho SD-WAN

- Static route có thể tham chiếu **zone**: FortiOS sinh một route cho mỗi member của zone, cùng distance nên thành **ECMP**. Không cần khai gateway vì lấy từ member. Theo tài liệu, distance mặc định của kiểu route này là 1.
- Cũng có thể tham chiếu **từng member** để kiểm soát chi tiết hơn. Kiểu này phải tự khai gateway nếu loại interface cần.
- Member priority (số lớn là kém ưu tiên) chỉ tác động lên route sinh từ zone. Route theo từng member dùng priority của chính route đó. Đặt priority lớn cho overlay thì traffic không khớp rule chỉ dùng underlay, overlay chỉ lên khi underlay chết.
- Đã có route tham chiếu zone tới một đích thì không thêm được route tham chiếu interface tới đúng đích đó (route trùng). Route chồng lấn nhưng khác prefix thì được.
- Interface DHCP hoặc PPPoE khi thành member thì các default route tự sinh của chúng bị gỡ khỏi routing table.
- Nên làm cho mỗi site biết **mọi đường** tới mọi đích mà SD-WAN cần chọn. Thiếu route thì SD-WAN chọn không được, dù member vẫn đạt SLA.

Với health check active, FortiGate không dùng routing table cho probe. Nó thêm vào FIB một route tới server qua từng member, đánh dấu `proto=17`. Số này chỉ là nhãn riêng của Fortinet, không liên quan UDP.

Nguồn: SD-WAN 7.0 Study Guide, tr. 104–117.

## Rule: khớp traffic, điều kiện dùng member và implicit rule

Rule xét từ trên xuống, dừng ở dòng đầu khớp, giống firewall policy. Khác ở chỗ rule **điều hướng** chứ không cho phép: vẫn cần firewall policy cho traffic đó.

### Tiêu chí khớp

- Nguồn: IP, user, user group, và interface vào (chỉ có trên CLI, thiết lập `input-device`).
- Đích: IP, port, internet service (ISDB), BGP route tag.
- Ứng dụng, giao thức IP, ToS.

### Quy trình tra rule

1. So gói với tiêu chí. Không khớp thì sang rule kế.
2. Khớp, và nếu `default` và `gateway` đang tắt (mặc định): tra FIB cho IP đích. Interface của route tốt nhất không phải member SD-WAN thì bỏ qua rule này.
3. Là member: duyệt danh sách interface ra (oif list) của rule từ trên xuống, lấy member **acceptable** đầu tiên. Acceptable là member đang alive và có route tới đích.
4. Không có member nào acceptable: sang rule kế.
5. Hết rule: dùng implicit rule.

Hai cờ trong rule đổi hành vi này:

- `default`: bỏ bước kiểm "route tốt nhất có phải member không".
- `gateway`: bỏ bước kiểm "member có route tới đích không", dùng gateway đã khai hoặc đã dò được của member.

Có một trường hợp cần bật cả hai: RIA mà default route chỉ nằm trên underlay (không phải member), còn overlay là member. Không bật `default` thì mọi rule bị bỏ qua. Bật `default` mà không bật `gateway` thì overlay không có route tới đích nên vẫn bị bỏ qua.

[[hinh:sdwan-rule-lookup]]

### Đích động

Đích tĩnh là address object. Đích động là internet service hoặc **route tag**. Với route tag: hub gắn community cho prefix khi quảng bá BGP, spoke dùng route map biến community đó thành tag, rule trỏ vào tag. Lợi là thêm subnet mới chỉ cần sửa trên hub. Rule dùng tag mà chưa có prefix nào mang tag đó thì bị disable vì không có đích. Sau khi sửa route map hay access list, phải soft reset BGP để thay đổi có hiệu lực.

### Application steering

- Cần bật application control trên firewall policy cho traffic đó. Ứng dụng con của TLS (ví dụ chat trong một mạng xã hội) cần thêm full SSL inspection, ứng dụng cha thì thường không.
- FortiGate phải nhận diện ứng dụng trước (giai đoạn học). Để nhanh hơn, nó giữ **ISDB application cache**: mỗi mục ghi bộ ba (IP đích, giao thức, port đích) tới ứng dụng và rule. Cache tối đa 512 mục, mỗi mục sống 8 giờ, đầy thì ghi đè mục cũ.
- Gói đầu của session vẫn luôn được gửi tới IPS. Nếu ứng dụng khác với dự đoán trong cache, session đi sai member một lúc rồi mới sang đúng. Session có SNAT thì mặc định không được tra lại sau khi nhận diện, nên giữ nguyên member cũ. Session mới cùng bộ ba sẽ đi đúng ngay.

### Local-out

Traffic do chính FortiGate sinh ra (DNS hệ thống, FortiGuard, ping) mặc định tra FIB, không qua SD-WAN rule. Muốn dùng SD-WAN rule: đặt `interface-select-method sdwan` ở tính năng đó. Khi đó nguyên tắc route vẫn áp dụng, và địa chỉ nguồn của rule phải khớp IP FortiGate dùng, thường đặt `all`.

### Implicit rule

Traffic không khớp rule nào đi theo FIB. Với route ECMP, FortiGate chia tải theo thuật toán đặt ở implicit rule:

- **Source IP** (mặc định): cùng IP nguồn đi cùng member.
- **Sessions** (`weight-based`): chia session theo weight.
- **Spillover** (`usage-based`): dùng hết member đầu tới ngưỡng băng thông rồi mới sang member sau.
- **Source-Destination IP**: cùng cặp IP nguồn và đích đi cùng member.
- **Volume** (`measured-volume-based`): chia theo weight nhưng dựa trên số byte đã đo của từng member.

Ví dụ weight 5 và 10: trong 15 session, 5 session sang member A và 10 sang B. Weight chỉ áp cho **static** ECMP. Route động thì chia đều. Băng thông thực tế không tỉ lệ với weight vì mỗi session nặng nhẹ khác nhau, và session đã gán không bị dời dù vượt ngưỡng spillover hay volume.

Khi bật SD-WAN, `v4-ecmp-mode` bị ẩn, thay bằng `load-balance-mode` dưới `config system sdwan`. Weight và ngưỡng spillover được đặt ngay trên member.

Nguồn: SD-WAN 7.0 Study Guide, tr. 143–152, 154–167, 332–340.

## Chiến lược chọn member

Rule đã khớp traffic, giờ phải quyết định đi qua member nào. Mỗi rule có danh sách member theo thứ tự cấu hình. Thứ tự này là **priority của member trong rule**, đừng nhầm với trường Priority của member ở phần trên. Từ danh sách đó FortiGate dựng ra **oif list** thay đổi theo thời gian. Member đứng đầu oif list mà acceptable là **preferred member**. Chỉ một chiến lược chia traffic ra nhiều member, còn lại luôn một member.

### 1. Manual

oif list theo thứ tự cấu hình, bỏ qua mọi số đo. Chỉ có một điều kiện: member phải alive. Member dead bị đẩy xuống cuối. Nên link đầu danh sách lossy 30% mà vẫn alive thì vẫn được chọn.

### 2. Best quality

Chiến lược này chọn link theo số đo thật, nên có nhiều chi tiết hơn các chiến lược khác.

- Chọn theo một metric: latency (mặc định), jitter, packet loss, bandwidth vào, ra hoặc hai chiều, hoặc `custom-profile-1`. Latency, jitter, loss: càng thấp càng tốt. Bandwidth càng nhiều càng tốt. `custom-profile-1` là chỉ số tổng hợp (link quality index) tính từ latency, jitter, loss, bandwidth hai chiều theo weight bạn đặt, weight 0 là bỏ metric đó, chỉ số càng thấp càng tốt.
- **SLA target không được xét.**
- `link-cost-threshold` là phần trăm, mặc định **10**, chỉ đặt được trên CLI. Nó cho member ưu tiên cao hơn một **lợi thế**: member thấp hơn phải thắng cả lợi thế này mới đứng lên trên. Mục đích là chống đổi link liên tục vì số đo dao động nhẹ, mỗi lần đổi là một lần tra lại session.
- Đặt `link-cost-threshold` bằng 0: so sánh thẳng, không lợi thế. Hai member bằng nhau thì priority quyết định.
- Cách tính lợi thế khác nhau theo metric. Với packet loss: loss của member thấp hơn được **cộng thêm** giá trị threshold, rồi mới so với loss của member ưu tiên cao hơn.
- Latency, jitter, `custom-profile-1`: số đo hiệu chỉnh của member ưu tiên cao = số đo thật ÷ (1 + threshold/100). Member thấp hơn vượt lên khi số đo của nó tốt hơn số hiệu chỉnh này.
- Lúc tụt lại xuống thì có hai trường hợp (tr. 176–178):
  - So với member **ưu tiên cao nhất**: tụt ngay khi số đo không còn tốt hơn số **hiệu chỉnh**. Member cao nhất được trả chỗ sớm.
  - So với các member **còn lại**: chỉ tụt khi số đo không còn tốt hơn số đo **thật**, không tính lợi thế. Vì vậy chuyển về chậm hơn.
- `hold-down-time` (giây) cũng áp dụng cho chiến lược này.

### 3. Lowest cost (SLA)

Cần chọn một hoặc nhiều SLA target, mỗi target thuộc một performance SLA khác nhau. FortiGate xếp hạng member theo thứ tự sau:

1. Số target mà member đạt, càng nhiều càng tốt.
2. Cost, càng thấp càng tốt (mặc định 0).
3. Thứ tự cấu hình trong rule.

Hệ quả: nếu không member nào đạt target, danh sách vẫn được dựng theo cost rồi thứ tự. Member không đạt SLA không bị loại, chỉ bị xuống dưới. Chỉ một member được dùng.

### 4. Maximize bandwidth (SLA)

Member đạt **nhiều target nhất** đều là preferred. FortiGate chia session cho tất cả chúng bằng `hash-mode` (chỉ có trên CLI): `round-robin` (mặc định), `source-ip-based`, `source-dest-ip-based`, `inbandwidth`, `outbandwidth`, `bibandwidth`. Cost và thứ tự cấu hình **không được xét**. Nếu không member nào đạt target nào thì tất cả bằng nhau và đều được dùng.

### Cài đặt bổ trợ

- `hold-down-time`: sau khi member hồi phục, đợi bấy nhiêu giây mới trả nó về vị trí cũ trong oif list. Mặc định 0 (không đợi). Chỉ tác động Lowest cost và Best quality. Tài liệu khuyến nghị tối thiểu 20 giây khi dùng Lowest cost với ADVPN. Tác dụng là chống link "brownout" (lên mà chất lượng chập chờn) làm session bị đổi qua lại.
- `minimum-sla-meet-members` (mặc định 0, tức không xét): số member tối thiểu phải đạt ít nhất một target để rule còn hiệu lực. Ít hơn thì rule bị tắt và bỏ qua khi tra. Dùng cho Maximize bandwidth để chắc có đủ băng thông, nếu không để rule bên dưới (ví dụ chạy thêm đường đắt) lo.
- `tie-break` (trong rule) và `service-sla-tie-break` (trong zone): quyết định tiêu chí phân thắng bại đầu tiên. Mặc định rule đặt `zone`, zone đặt `cfg-order` (thứ tự cấu hình), áp dụng cả với Manual. Đặt `fib-best-match` thì chỉ member có route cụ thể nhất tới đích mới là ứng viên. Nhờ vậy site đầu kia quảng bá route tốt hơn là đổi được member mà không phải sửa cấu hình ở đây. Nên đổi ở cấp rule để khỏi ảnh hưởng mọi rule dùng chung zone. Zone-level không áp dụng cho Maximize bandwidth.
- Băng thông tối đa để tính available bandwidth lấy từ `estimated-upstream-bandwidth` và `estimated-downstream-bandwidth` của interface, nếu trống thì dùng tốc độ vật lý (tunnel và VLAN dùng của interface cha). Bandwidth khả dụng cập nhật mỗi 10 giây.

Nguồn: SD-WAN 7.0 Study Guide, tr. 169–200, 254, 341–346.

# Quiz

### Chiến lược Lowest cost (SLA) chọn link nào?
- [x] Link rẻ nhất trong số đạt SLA
- [ ] Link rẻ nhất bất kể chất lượng
- [ ] Link có latency thấp nhất
- [ ] Link băng thông lớn nhất
> SLA lọc trước, cost quyết định sau. Nói chính xác hơn: member đạt nhiều SLA target nhất đứng trên, cost là tie-breaker, rồi tới thứ tự cấu hình. Không member nào đạt thì vẫn xếp theo cost.

### Policy route và SD-WAN rule cùng khớp một traffic. Cái nào thắng?
- [x] Policy route
- [ ] SD-WAN rule
- [ ] Chia tải
- [ ] Cái tạo trước
> Policy route được tra trước SD-WAN rule. Khớp policy route thường (và qua kiểm FIB) thì SD-WAN rule không được xét tới.

### Lệnh nào cho biết từng link SD-WAN có đạt SLA không?
- [x] diagnose sys sdwan health-check status
- [ ] get system ha status
- [ ] diagnose vpn tunnel list
- [ ] show vlan brief
> Lệnh này in state alive/dead, latency, jitter, loss và `sla_map`. Nhìn `sla_map` là biết target nào đang đạt.

### Rule SD-WAN khớp traffic, nhưng route tốt nhất tới đích đi qua một interface không phải member. Mặc định chuyện gì xảy ra?
- [x] Rule bị bỏ qua, traffic đi theo rule kế hoặc implicit rule
- [ ] Rule vẫn chạy và FortiGate tự thêm interface đó làm member
- [ ] Gói bị drop vì route và rule mâu thuẫn nhau
- [ ] Rule chạy nhưng bỏ qua phần kiểm tra SLA
> Mặc định FortiGate chỉ để SD-WAN lo traffic mà route tốt nhất của nó đã đi qua member. Muốn bỏ kiểm tra này thì bật `default` trong rule.

### Health check active với giá trị mặc định: bao lâu gửi một probe, và cần bao nhiêu probe liên tiếp lỗi để coi member là dead?
- [x] Mỗi 500 ms, 5 probe liên tiếp lỗi
- [ ] Mỗi 1 giây, 3 probe liên tiếp lỗi
- [ ] Mỗi 500 ms, 3 probe liên tiếp lỗi
- [ ] Mỗi 5 giây, 5 probe liên tiếp lỗi
> Mặc định: interval 500 ms, 5 lần lỗi liên tiếp thì dead, 5 lần thành công liên tiếp thì alive lại.

### ISP phía sau modem WAN1 mất kết nối, nhưng cổng WAN1 vẫn up. Health check đặt `detect-mode passive`. Trạng thái member là gì?
- [x] Vẫn alive, vì passive không phát hiện được member chết
- [ ] Thành dead sau 5 gói TCP lỗi liên tiếp
- [ ] Thành dead sau 3 phút không có traffic
- [ ] Tự chuyển sang active để dò
> Passive chỉ đo trên traffic TCP thật nên member luôn alive. Nếu chính cổng WAN1 down thì khác, vì FortiGate thấy ngay. Muốn phát hiện link chết phải dùng active, hoặc prefer passive (chỉ dò trạng thái khi đang ở pha active).

### Rule Best quality dùng packet loss, `link-cost-threshold` mặc định 10. Member ưu tiên cao A có loss 6%, member ưu tiên thấp B có loss 0%. Member nào đứng đầu?
- [x] A, vì loss của B được cộng thêm 10 nên không thấp hơn 6
- [ ] B, vì loss 0% luôn tốt hơn
- [ ] B, vì A vượt ngưỡng 5%
- [ ] Hai member bằng nhau nên chia tải
> Với packet loss, loss của member thấp hơn được cộng giá trị threshold (0 + 10 = 10) rồi so với loss của A (6). 10 chưa thấp hơn 6 nên A vẫn đứng đầu. Đặt threshold 0 thì B thắng.

### Rule Lowest cost (SLA): cả hai member đều alive nhưng không member nào đạt SLA target. Cost của A là 10, B là 5. Traffic đi đâu?
- [x] B, vì danh sách vẫn xếp theo cost rồi tới thứ tự cấu hình
- [ ] A, vì không đạt SLA thì dùng member đầu danh sách
- [ ] Không đi đâu, rule bị bỏ qua vì không member nào đạt
- [ ] Chia đều cho A và B
> Member không đạt SLA không bị loại, chỉ đứng dưới các member đạt. Khi không ai đạt thì cost, rồi thứ tự cấu hình quyết định. B có cost 5 thấp hơn A nên B thắng.

### Chiến lược nào của SD-WAN rule là chiến lược duy nhất chia session cho nhiều member cùng lúc?
- [x] Maximize bandwidth (SLA)
- [ ] Lowest cost (SLA)
- [ ] Best quality
- [ ] Manual
> Maximize bandwidth dùng mọi member đạt nhiều SLA target nhất và chia session bằng hash-mode (mặc định round-robin). Ba chiến lược còn lại luôn chọn một member.

### Một member có `sla_map=0x5`, rule có ba SLA target. Target nào đang đạt?
- [x] Target 1 và 3
- [ ] Target 2 và 3
- [ ] Chỉ target 3
- [ ] Cả ba target
> 0x5 viết nhị phân là 101. Bit 0 (target 1) và bit 2 (target 3) bằng 1, bit 1 (target 2) bằng 0, nên đạt target 1 và 3.
