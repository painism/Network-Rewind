# Đóng góp

## Chuẩn bị

Cần Node.js 20 trở lên.

```
npm install
npm run build    # đóng gói content/*.md thành content.js
npm test         # kiểm tra nội dung và logic lab
```

Commit cả `content.js` sau khi build. File này giúp người dùng mở trang bằng double-click. Nếu bị conflict ở `content.js`, đừng sửa tay: giải quyết conflict ở file `.md` rồi chạy lại `npm run build`.

## Sửa bài hoặc thêm câu hỏi

Mở file trong `content/`. Mỗi mục bài học là một heading `##`. Câu hỏi nằm sau dòng `# Quiz`:

```markdown
### Static route trên FortiGate có distance mặc định là bao nhiêu?
- [x] 10
- [ ] 1
- [ ] 5
> FortiOS mặc định 10, Cisco IOS là 1.
```

Mỗi câu cần đúng một đáp án `[x]`, ít nhất ba phương án, và một dòng giải thích bắt đầu bằng `>`. App tự xáo thứ tự đáp án. Tiến độ người học bám theo nội dung câu hỏi: thêm hay đổi chỗ câu khác không sao, nhưng sửa chữ trong câu hỏi thì câu đó tính là câu mới.

## Thêm bài mới

Tạo `content/13-ten-bai.md`:

```markdown
---
id: wireless
level: 2
port: Wi-Fi
title: Mạng không dây
summary: Một câu nói bài này giúp được gì.
labs:
---

## Mục đầu tiên

Nội dung.

# Quiz

### Câu hỏi?
- [x] Đúng
- [ ] Sai
- [ ] Cũng sai
> Vì sao.
```

`level`: 0 nền tảng, 1 cốt lõi, 2 nâng cao, 3 thiết kế. `port`: tên ngắn dưới cổng trên trang chủ. `labs`: để trống nếu chưa có lab, nhiều lab thì cách nhau bằng dấu phẩy. Số đầu tên file quyết định thứ tự.

## Thêm ticket sự cố

Thêm một mục vào `content/tickets.md` theo mẫu có sẵn. Ticket tốt là ticket mà log đủ để loại từng phương án sai.

## Thêm đề phỏng vấn

Thêm một mục vào `content/interview.md` theo mẫu có sẵn. Đáp án nên nói rõ đánh đổi, không chỉ đưa sơ đồ đắt nhất.

## Thêm lab

1. Viết phần tính toán trong `engine.js`, không đụng tới HTML.
2. Khai báo lab trong `labs.js`. Cấu trúc ghi ở đầu file.
3. Thêm lời giải mẫu cho từng thử thách vào `SOLVE` trong `test.js`. Test sẽ báo nếu thử thách đạt sẵn hoặc không giải được.
4. Giá trị người dùng gõ phải đi qua `esc()` trước khi ghép vào HTML.

## Quy tắc nội dung

- Số liệu mặc định và hành vi theo phiên bản phải có link tài liệu hãng trong mô tả pull request.
- Không đưa cấu hình thật, IP public thật, mật khẩu hay tên khách hàng. Dùng 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 cho IP public.
- Không chép đề thi chứng chỉ (dump).
