# Phòng lab network

Tài liệu tương tác tiếng Việt để ôn kiến thức network engineer, từ subnet tới SD-WAN, wireless, AWS hybrid và thiết kế hạ tầng. Đọc bài có topology cho gói tin chạy từng bước, tự chỉnh route, ACL và firewall policy ngay trên trang, làm trắc nghiệm, xử lý ticket sự cố, rồi luyện đề phỏng vấn thiết kế.

![Lab FortiGate: gói tin đi qua từng chốt](docs/lab-fortigate.png)

![Lab thiết kế: phá ba thiết bị mà dịch vụ vẫn chạy](docs/lab-topo.png)

## Dùng ngay

Tải về (nút **Code → Download ZIP**), giải nén rồi mở `index.html` bằng trình duyệt. Không cần cài gì. Tiến độ lưu trong trình duyệt của bạn, không gửi đi đâu.

## Nội dung

| Mức | Bài | Lab |
|---|---|---|
| Nền tảng | [IP và subnet](content/01-subnet.md) | Máy soi 32 bit |
| | [VLAN, ARP và trunk](content/02-switching.md) | Hai máy qua trunk |
| | [Routing](content/03-routing.md) | AD, metric, longest match |
| Cốt lõi | [OSPF và BGP](content/04-dynamic.md) | SPF trên sơ đồ, BGP best path |
| | [ACL](content/05-acl.md) | Thử gói với ACL kiểu Cisco |
| | [NAT](content/06-nat.md) | Bảng session PAT |
| | [FortiGate](content/07-fortigate.md) | Gói qua VIP, RPF, route, policy, SNAT |
| Nâng cao | [Policy-based routing](content/08-pbr.md) | Policy route trên FortiGate |
| | [IPsec VPN](content/09-ipsec.md) | Sửa tunnel lệch cấu hình |
| | [SD-WAN: chọn đường](content/10-sdwan.md) | Chọn link theo bốn chiến lược |
| | [SD-WAN: vận hành](content/11-sdwan-ops.md) | |
| | [HA trên FortiGate](content/12-ha.md) | Bầu primary |
| | [FortiManager: đồng bộ và install](content/13-fortimanager.md) | Install, retrieve, import |
| | [FortiManager: vận hành](content/14-fortimanager-ops.md) | |
| | [Troubleshooting có phương pháp](content/23-troubleshooting.md) | Web treo vì MTU |
| Thiết kế | [Thiết kế hạ tầng phổ biến](content/15-design.md) | Dựng sơ đồ rồi phá thử, tính dung lượng |
| | [Các trường hợp đặc biệt](content/16-design-special.md) | |
| Wireless | [Wi-Fi: nền tảng và thiết kế](content/17-wifi.md) | |
| | [Cisco và Aruba: kiến trúc wireless](content/18-wifi-vendor.md) | |
| | [Wi-Fi với RADIUS: ISE và ClearPass](content/19-wifi-radius.md) | Đăng nhập 802.1X qua sáu chốt |
| Cloud | [AWS VPC](content/20-aws-vpc.md) | |
| | [AWS: Security Group, NACL và cách soi lỗi](content/21-aws-security.md) | EC2 ra vào Internet |
| | [AWS hybrid: VPN, Direct Connect, Transit Gateway](content/22-aws-hybrid.md) | |

Thêm 12 [đề phỏng vấn thiết kế](content/interview.md) có đáp án mẫu và 20 [ticket sự cố](content/tickets.md) có log và cấu hình để chẩn đoán.

## Giới hạn cần biết

- Nội dung do AI soạn. Tháng 12/2026 đã rà soát bằng AI, đối chiếu tài liệu hãng, RFC và study guide. Kiến thức nền có link nguồn dưới từng mục. Chưa thử trên thiết bị thật. Lời khuyên thiết kế không có link là kinh nghiệm chung, phần Wi-Fi còn vài chỗ chưa đối chiếu được. Bài SD-WAN và FortiManager tổng hợp từ SD-WAN 7.0 và FortiManager 7.2 Study Guide của Fortinet, có ghi số trang. Các bài AWS viết theo tài liệu công khai của AWS, có link dưới từng mục. Ticket và đề phỏng vấn là tình huống tự dựng. Thấy sai thì mở issue hoặc sửa thẳng file bài.
- Lab là **mô phỏng rút gọn** để học nguyên lý, không thay được thiết bị thật, EVE-NG hay GNS3. Chỗ nào lược bớt đều có ghi chú ngay trong lab.
- Lệnh viết cho Cisco IOS/IOS-XE và FortiOS 7.x. Kiểm tra lại với tài liệu đúng phiên bản trước khi gõ lên máy thật.
- IP public trong ví dụ lấy từ dải dành cho tài liệu (RFC 5737), trừ `8.8.8.8` là DNS thật của Google, dùng làm đích ping cho quen mắt.

## Đóng góp

Sửa một bài hay thêm câu hỏi chỉ cần sửa file Markdown. Xem [CONTRIBUTING.md](CONTRIBUTING.md).

Dự án độc lập, không liên kết với Cisco, Fortinet, HPE Aruba hay AWS. Mọi hình và icon đều tự vẽ, không dùng ảnh hay icon của hãng. Tên sản phẩm thuộc về chủ sở hữu tương ứng. Giấy phép [MIT](LICENSE).
