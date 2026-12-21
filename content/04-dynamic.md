---
id: dynamic
level: 1
port: OSPF BGP
title: OSPF và BGP
summary: OSPF tìm đường rẻ nhất trong một mạng, BGP chọn đường theo chính sách giữa các mạng.
labs: ospf, bgp
---

## OSPF: mọi router có cùng một bản đồ

Static route chỉ ổn khi mạng nhỏ. Mạng lớn dần thì không ai gõ tay nổi, và khi một link chết cũng không có ai tự sửa. OSPF sinh ra để giải quyết việc đó: các router tự nói chuyện với nhau và tự tìm đường.

Cách nó làm: router trong cùng area trao đổi LSA (gói thông tin về link) để có chung một LSDB, tức một "bản đồ" giống nhau. Sau đó mỗi con tự chạy SPF (thuật toán Dijkstra) trên bản đồ ấy để tính đường có tổng cost thấp nhất. **Cost = reference bandwidth ÷ bandwidth**.

Chỗ này hay nhầm: reference mặc định là 100 Mbps trên Cisco IOS, nên link 100M, 1G và 10G đều ra cost 1. Router không phân biệt được đường nào nhanh hơn. Vì vậy cần chỉnh `auto-cost reference-bandwidth`, và phải chỉnh giống nhau trên mọi router.

Nguồn: [RFC 2328: OSPF](https://www.rfc-editor.org/rfc/rfc2328.html), [Cisco: OSPF FAQ](https://www.cisco.com/c/en/us/support/docs/ip/open-shortest-path-first-ospf/9237-9.html)

## Neighbor không lên Full: dò theo danh sách

Hai router muốn thành neighbor thì một số thông số phải khớp. Khi neighbor không lên, bạn chỉ cần đi qua danh sách này từng mục một.

Bắt buộc khớp: **area, hello/dead timer, subnet và mask (link point-to-point thì không xét mask), authentication, cờ stub**. Router ID phải **khác** nhau.

Rồi đối chiếu triệu chứng với nguyên nhân hay gặp:

- Không thấy neighbor: multicast 224.0.0.5 hoặc IP protocol 89 bị chặn, passive-interface, lệch timer hoặc area.
- Kẹt **INIT**: hello chỉ đi được một chiều.
- Kẹt **EXSTART/EXCHANGE**: thường do lệch MTU.
- **2-WAY** giữa hai DROTHER: bình thường, không phải lỗi.

Trên mạng broadcast, hello mặc định 10 giây, dead 40 giây. DR (router đại diện của segment) được bầu theo priority cao nhất, rồi đến router ID cao nhất. DR không bị chiếm lại khi có router mạnh hơn vào sau.

Nguồn: [RFC 2328: mục 10.5 và 10.6, gói Hello và DBD](https://www.rfc-editor.org/rfc/rfc2328.html), [Cisco: neighbor kẹt EXSTART](https://www.cisco.com/c/en/us/support/docs/ip/open-shortest-path-first-ospf/13684-12.html)

## Area và loại LSA

Nếu cả mạng lớn dùng chung một bản đồ thì bản đồ phình to và mỗi lần đổi, mọi router đều phải tính lại. Area chia mạng thành các vùng nhỏ để giới hạn chuyện đó.

Mọi area phải nối về area 0, trực tiếp hoặc qua virtual link. ABR nằm giữa hai area. ASBR đưa route từ ngoài vào OSPF.

Mỗi loại LSA có phạm vi riêng:

- Type 1 (router) và Type 2 (network, do DR tạo): chỉ chạy trong area.
- Type 3: route giữa các area, do ABR tạo.
- Type 5: route external, do ASBR tạo. Stub area chặn loại này, NSSA dùng Type 7 thay thế.

Khi một prefix có nhiều đường, thứ tự ưu tiên là intra-area, inter-area, E1, E2. Thứ tự này xét **trước** cost.

[[hinh:ospf-area]]

Nguồn: [RFC 2328: mục 3 và 16.4](https://www.rfc-editor.org/rfc/rfc2328.html), [RFC 3101: NSSA](https://www.rfc-editor.org/rfc/rfc3101.html)

## BGP: chính sách trước, tốc độ sau

OSPF tìm đường rẻ nhất trong một mạng. Giữa các tổ chức khác nhau (mỗi bên là một AS, tức một mạng độc lập), điều quan trọng không phải đường rẻ nhất mà là đường theo ý mình muốn. BGP là giao thức cho việc đó.

BGP chạy TCP 179. eBGP chạy giữa hai AS khác nhau, iBGP chạy trong cùng AS. Best path trên Cisco được xét lần lượt, dừng ở tiêu chí đầu tiên phân thắng bại:

[[hinh:bgp-as]]

1. Weight cao nhất
2. Local preference cao nhất
3. Route do chính router sinh ra
4. AS path ngắn nhất
5. Origin thấp nhất
6. MED thấp nhất (mặc định chỉ so giữa các đường đến từ **cùng AS láng giềng**)
7. eBGP hơn iBGP
8. IGP metric tới next-hop thấp nhất
9. Các tie-break cuối, trong đó có router ID thấp nhất

Khi cấu hình, bạn dùng danh sách này như sau:

- Muốn lái traffic **đi ra**: chỉnh local preference.
- Muốn lái traffic **đi vào**: AS path prepend, MED hoặc community, nhưng bên kia vẫn có quyền quyết định.
- iBGP không quảng bá lại route học từ iBGP, nên cần full mesh hoặc route reflector.
- Kẹt **Active**: không dựng được TCP. Kiểm tra route tới peer, port 179, đúng neighbor IP và AS.

Nguồn: [RFC 4271: BGP-4](https://www.rfc-editor.org/rfc/rfc4271.html), [RFC 4456: route reflector](https://www.rfc-editor.org/rfc/rfc4456.html), [Cisco: BGP Best Path](https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/13753-25.html)

Các lệnh kiểm tra, lần lượt trên Cisco và FortiGate:

```
! Cisco
show ip ospf neighbor
show ip bgp summary
show ip bgp 10.1.0.0/16

# FortiGate
get router info ospf neighbor
get router info bgp summary
get router info bgp network 10.1.0.0/16
```

# Quiz

### OSPF neighbor kẹt ở EXSTART/EXCHANGE. Kiểm tra gì trước?
- [x] MTU hai đầu
- [ ] Hostname hai đầu
- [ ] Local preference
- [ ] Default route
> Gói Hello nhỏ nên vẫn qua dù MTU lệch, neighbor vẫn thấy nhau. Nhưng gói DBD lớn hơn, bị từ chối khi MTU lệch, nên kẹt ở EXSTART/EXCHANGE.

### Hai router OSPF đang là DROTHER và hiện 2-WAY với nhau. Đây là?
- [x] Trạng thái bình thường
- [ ] Lỗi MTU
- [ ] Lỗi area
- [ ] Lỗi authentication
> DROTHER chỉ lên Full với DR và BDR. Giữa hai DROTHER, dừng ở 2-WAY là đúng.

### Muốn toàn AS đi ra Internet qua ISP1, chỉnh thuộc tính nào?
- [x] Tăng local preference cho route nhận từ ISP1
- [ ] Tăng MED cho route nhận từ ISP1
- [ ] Prepend AS path khi quảng bá ra ISP1
- [ ] Đổi BGP router ID
> Local preference được chia sẻ trong toàn AS và giá trị cao hơn thắng, nên mọi router trong AS cùng chọn đường ra qua ISP1.

### BGP neighbor kẹt ở trạng thái Active. Nghĩa là?
- [x] Không dựng được phiên TCP 179
- [ ] Phiên đang chạy tốt
- [ ] Đang tính best path
- [ ] Đã đầy bảng route
> Active nghĩa là đang cố dựng kết nối TCP mà chưa được. Trạng thái chạy tốt là Established.

### Vì sao iBGP cần full mesh hoặc route reflector?
- [x] Route học từ iBGP không được quảng bá lại cho iBGP khác
- [ ] iBGP không dùng TCP
- [ ] Để giảm AD
- [ ] Vì iBGP không hỗ trợ MED
> Đây là cơ chế chống loop trong AS, vì AS path không đổi khi route đi bên trong AS. Nên các router iBGP phải nối full mesh, hoặc dùng route reflector.

### OSPF có route intra-area cost 100 và inter-area cost 10 tới cùng prefix. Chọn đường nào?
- [x] Intra-area cost 100
- [ ] Inter-area cost 10
- [ ] Chia tải
- [ ] Đường có router ID cao
> Loại route (intra-area, inter-area, E1, E2) được xét trước cost, nên cost 10 không cứu được inter-area.

### AS path prepend dùng để làm gì?
- [x] Làm đường đó kém hấp dẫn với traffic đi vào
- [ ] Tăng tốc hội tụ
- [ ] Ép traffic đi ra theo đường đó
- [ ] Mã hoá AS path
> Prepend làm AS path dài hơn, nên bên ngoài ít chọn đường đó hơn khi gửi traffic vào.

### Link 1G và 10G cùng có OSPF cost 1 trên Cisco IOS. Cách xử lý?
- [x] Tăng auto-cost reference-bandwidth trên mọi router
- [ ] Đổi area
- [ ] Đổi router ID
- [ ] Tắt ECMP
> Reference mặc định 100 Mbps quá nhỏ, mà cost tối thiểu là 1, nên link nhanh hơn 100M đều ra cost 1.
