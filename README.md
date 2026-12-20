# Phòng lab network

Tài liệu tương tác tiếng Việt để ôn kiến thức network engineer, từ subnet tới thiết kế hạ tầng. Đọc bài, tự chỉnh route, ACL và firewall policy ngay trên trang, làm trắc nghiệm, xử lý ticket sự cố, rồi luyện đề phỏng vấn thiết kế.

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
| | [SD-WAN và HA](content/10-sdwan-ha.md) | Chọn link theo SLA, bầu primary |
| Thiết kế | [Thiết kế hạ tầng phổ biến](content/11-design.md) | Dựng sơ đồ rồi phá thử, tính dung lượng |
| | [Các trường hợp đặc biệt](content/12-design-special.md) | |

Thêm 12 [đề phỏng vấn thiết kế](content/interview.md) có đáp án mẫu và 7 [ticket sự cố](content/tickets.md) có log và cấu hình để chẩn đoán.

## Giới hạn cần biết

- Lab là **mô phỏng rút gọn** để học nguyên lý, không thay được thiết bị thật, EVE-NG hay GNS3. Chỗ nào lược bớt đều có ghi chú ngay trong lab.
- Lệnh viết cho Cisco IOS/IOS-XE và FortiOS 7.x. Kiểm tra lại với tài liệu đúng phiên bản trước khi gõ lên máy thật.
- IP public trong ví dụ lấy từ dải dành cho tài liệu (RFC 5737).

## Đóng góp

Sửa một bài hay thêm câu hỏi chỉ cần sửa file Markdown. Xem [CONTRIBUTING.md](CONTRIBUTING.md).

Dự án độc lập, không liên kết với Cisco hay Fortinet. Tên sản phẩm thuộc về chủ sở hữu tương ứng. Giấy phép [MIT](LICENSE).
