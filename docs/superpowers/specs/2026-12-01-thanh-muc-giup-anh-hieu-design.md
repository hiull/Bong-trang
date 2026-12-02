# Thanh mức giúp của anh Hiếu — Thiết kế

Ngày: 2026-12-01 · Trạng thái: chờ duyệt

## Ý định
Gom mọi kiểu anh Hiếu giúp vào **một thanh 5 mức**, cho Bống tự chỉnh từ "Nghỉ" đến "Tối đa". Ở mức Tối đa, anh Hiếu (máy điều khiển) đứng một quầy riêng, tự nhận đơn và tự làm trọn món, nhanh như một người chơi thật. Cảm giác là hai người cùng bán trên một máy.

## Người tặng đã chọn
- Mức tối đa là **anh Hiếu máy tự làm**, không phải hai người thật chơi chung một máy.
- **Không trừ phần thưởng** khi anh giúp: tiền, tip, sao, tim vàng và tiến độ mốc tính như thường.

## Hiện trạng
- **Phụ tiệm** (`src/helper.js`, chọn ở màn Chuẩn bị): một việc mỗi ca (chạy bàn / pha nước / phụ quầy chè / nghỉ). Tốc độ theo cấp anh (`CONFIG.helper`).
- **Giúp làm món** (`GameScreen.heroTask`, công tắc `settings.heroFix`):
  - sửa món giao sai, bỏ thêm phần còn thiếu;
  - làm món khi Bống bấm nút nhờ;
  - cứu khách sắp bỏ đi (2 lần mỗi ca, Thư giãn 5 lần);
  - làm lần lượt từng việc, tốn nguyên liệu; món anh làm bị cắt tip (`heroFix.tipMult`).

## Các mức (`settings.helpLevel`, 0–4)

| Mức | Phụ tiệm | Làm món |
|---|---|---|
| 0 · Nghỉ | không | không |
| 1 · Ít | 1 việc (chọn ở Chuẩn bị) | chỉ sửa món giao sai; cứu 1 lần |
| 2 · Vừa (mặc định, như hiện nay) | 1 việc | sửa, bỏ thêm phần thiếu, làm khi được nhờ; cứu 2 lần |
| 3 · Nhiều | 2 việc cùng lúc (chạy bàn + pha nước hoặc phụ chè) | như mức 2, cộng tự làm món cho khách đã chờ quá 60%; cứu 4 lần |
| 4 · Tối đa | như mức 3 | **đứng một quầy riêng** (bên dưới); cứu 6 lần |

Chế độ Thư giãn: số lần cứu tối thiểu là 5.

### Mức 4: anh đứng quầy
- Anh chọn quầy có nhiều phần món đang chờ nhất, trừ quầy Bống đang đứng. Bống chuyển sang quầy của anh thì anh đổi quầy sau lần làm xong món đang dở.
- Anh nhận lần lượt từng món chờ của quầy đó (khách chờ lâu nhất trước). Thời gian làm mỗi món là `stationBaseSec + stationStepSec × số bước`; mặc định 1,0 + 0,6 giây mỗi bước, ngang một người chơi bình thường.
- Anh có **khay riêng** hiện trên màn hình: tên món, thanh tiến độ, quầy đang đứng.
- Nguyên liệu dùng chung kho và chỉ bị trừ khi món xong. Thiếu nguyên liệu thì anh bỏ món đó và chọn món khác.
- Nếu Bống giao món đó trước, việc của anh bị huỷ và không tốn nguyên liệu.
- Tạm dừng thì anh cũng dừng (chạy theo thời gian chơi).

## Phần thưởng
Bỏ phần cắt tip của món anh làm ở **mọi mức** (`heroFix.tipMult` và `topUpTipMult` = 1). Đây là lựa chọn của tôi để mọi mức nhất quán; nếu chỉ muốn bỏ ở mức 3–4 thì báo lại.

## Giao diện
- **Màn Chuẩn bị:** thanh 5 nấc có tên mức, kèm một dòng mô tả mức đang chọn. Ở mức 1–2 vẫn hiện hàng nút chọn việc phụ; ở mức 3–4 ghi việc anh làm.
- **Cài đặt → Trợ giúp:** cùng thanh đó, thay cho công tắc "Anh Hiếu sửa món".
- **Chế độ nhanh:** Thư giãn = 3, Bình thường = 2, Thử thách = 1.

## Chuyển bản lưu cũ
- `heroFix: false` và việc phụ "nghỉ" → mức 0.
- `heroFix: false` → mức 1.
- Còn lại → mức 2.
- Giữ `settings.heroFix` để bản lưu cũ còn đọc được, nhưng không dùng nữa.

## Không làm
- Hai người thật chơi chung một máy.
- Đổi cấp của anh Hiếu: cấp vẫn tăng theo số ca làm chung và quyết định tốc độ phụ tiệm.
- Thêm nội dung truyện mới.

## Ngoại lệ giữ nguyên
- Bếp tập và Ngày bí mật: anh không giúp.
- Thử thách tuần "Bống tự lo": mức 0 cho ca đó.
- Ngày "anh Hiếu bận" (`helperOff`): không phụ tiệm, nhưng vẫn giúp làm món theo mức.

## Kiểm thử
Mỗi mức kiểm hành vi riêng. Mức 4 kiểm thêm:
- chọn quầy và đổi quầy;
- trừ nguyên liệu, huỷ việc khi Bống giao trước;
- chạy theo thời gian chơi khi tạm dừng;
- khay riêng hiện trên màn hình.

Chạy bot cân bằng với mức 4 để xem tỉ lệ đạt mục tiêu.
