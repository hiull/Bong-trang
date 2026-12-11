# Mùa 4 · Góc phố Hà Nội — Thiết kế

Ngày: 2026-12-11 · Trạng thái: chờ duyệt

## Ý định
Sau xe cá viên chiên (Mùa 3), tiệm mở thêm một **gánh hàng món Bắc**. Bốn món do người tặng chọn:
- tào phớ;
- súp cua;
- bánh cuốn;
- bún chả.

Không gắn kỷ niệm riêng; truyện viết chung về một góc phố Hà Nội.

## Người tặng đã chọn
- Chủ đề: bốn món trên.
- **Cách A:** một quầy mới "Gánh Bắc" với **hai thao tác mới**:
  - **múc** (giữ tới vạch) cho món đựng bát;
  - **tráng bột** (xoay vòng) cho bánh cuốn.
- Bún chả là **combo hai quầy**: chả ở quầy Nướng, bún ở Gánh Bắc.

## Mục tiêu
- Mùa 4 chơi như các mùa trước:
  - 15 mốc lớn (ngày 46–60), mỗi mốc lớn kèm mốc nhỏ;
  - thẻ công thức Mùa 4 (15 thẻ);
  - lời mở đầu và đoạn kết;
  - tim vàng Mùa 4;
  - huy hiệu "Góc phố Hà Nội".
- Mở sau khi xem đoạn kết Mùa 3. Vòng mới+ chuyển sang "xong Mùa 4".
- Hai thao tác mới dễ hiểu trên điện thoại, có hướng dẫn lần đầu.
- Các hệ thống đang có dùng được với quầy mới:
  - anh Hiếu giúp và đứng quầy;
  - tủ giữ món, đơn mang về, Bếp tập, Sổ sách, ghi chữ cho nguyên liệu, giảm chuyển động, sự kiện.

## Không làm
- Không thêm quầy thứ 8.
- Không đổi cách chơi các quầy cũ.
- Không viết truyện kỷ niệm riêng.
- Không có ảnh kỷ niệm thật: `memories4: []`, người tặng tự thêm sau.

## Quầy "Gánh Bắc" (zone `bac`, mở ngày 46)

### Đế (chạm trước)
- **Bát sứ** (`bat_su`): món đựng bát.
- **Nồi tráng** (`noi_trang`): bánh cuốn.

### Thao tác 1 · Múc (món đựng bát)
- Các nồi `pho` (tào phớ), `sup_cua` (nồi súp), `bun` (bún, gắp thay múc) là **ô giữ**: giữ ngón tay trên ô thì mức trong bát dâng lên, buông thì dừng.
- Bát có **vạch xanh** (vùng 70–90%).
  - Buông trong vạch: đạt.
  - Buông dưới vạch: "chưa đủ", giữ thêm lần nữa để múc tiếp.
  - Vượt 100%: **tràn**. Khay báo "tràn bát", phải đổ đi; tính như làm sai, anh Hiếu sửa được.
- Tốc độ dâng: khoảng 1,6 giây từ 0 lên 100%.
- Trợ giúp "Rót một chạm" đang có cũng áp dụng: chạm một lần là múc đúng vạch.
- Rồi thêm topping (trứng cút, thịt cua, trân châu, rau…) và bước kết (nước đường, hành ngò, nước chấm…), cùng cách báo thiếu/thừa như các quầy khác.

### Thao tác 2 · Tráng bột (bánh cuốn)
- Sau khi chạm Nồi tráng và Bột gạo, khay có nút **"Tráng bánh"**. Bấm mở lớp tráng: vẽ vòng tròn trên mặt nồi.
- Cần khoảng 2 vòng. Vòng đều (không quá nhanh) thì bánh mỏng, được "Ngon tuyệt!".
- Xong thì thêm nhân (thịt băm, mộc nhĩ), rồi **cuốn** (dùng lại thao tác cuốn đang có), rồi bước kết (hành phi, chả lụa, nước chấm).
- Trợ giúp "Thao tác một chạm" đang có thì tráng một chạm.
- Giảm chuyển động: vòng tròn hiện tĩnh, vẫn đếm vòng.

### Bún chả (combo hai quầy)
- Quầy Nướng có thêm món **Chả nướng**: đế mới `cha_song` (chả sống), nướng canh lửa như bánh tráng nướng, rồi rưới mỡ hành.
- Gánh Bắc có **Bún bát**: bát sứ, gắp bún, rau sống, đồ chua, múc nước chấm bún.
- Combo **Bún chả** = Chả nướng + Bún bát, giống các combo đang có.

## Món (9 món + 1 combo, mở dần theo mốc)
| Ngày mở | Món | Cách làm |
|---|---|---|
| 46 | Tào phớ nước đường | bát → múc phớ → nước đường |
| 47 | Súp cua | bát → múc súp → trứng cút, thịt cua → hành ngò |
| 48 | Bánh cuốn | nồi tráng → bột → tráng → thịt băm, mộc nhĩ → cuốn → hành phi, nước chấm |
| 49 | Chả nướng (quầy Nướng) | chả sống → nướng → mỡ hành |
| 50 | Bún bát | bát → gắp bún → rau, đồ chua → múc nước chấm |
| 51 | **Combo Bún chả** | Chả nướng + Bún bát |
| 52 | Tào phớ trân châu | như tào phớ + trân châu |
| 54 | Súp cua trứng bắc thảo | như súp cua + trứng bắc thảo |
| 56 | Bánh cuốn chả lụa | như bánh cuốn + chả lụa |
| 58 | Tào phớ lá dứa | phớ + nước cốt dừa + thạch lá dứa |

- Món theo mùa: tào phớ được gọi nhiều hơn vào hè (tháng 5–8), súp cua vào đông (tháng 11–12), dùng `seasonal` đang có.
- Nguyên liệu mới (khoảng 14): mỗi cái có hình doodle riêng, chữ viết tắt không trùng trong quầy.

## Cân bằng
- 15 mốc, ngày 46–60. Số khách và nhịp khách nối tiếp Mùa 3.
- Mục tiêu tiền mỗi khách khoảng 46 → 49k, chỉnh lại theo bot mô phỏng: đạt 0,85–1,0 lần mục tiêu ở tốc độ 1 khi có anh Hiếu giúp mức 2.
- Bot mô phỏng cần biết thời gian múc và tráng.

## Nội dung (`personal.js`)
- `season4Intro`, `ending4`, `bonusMessage4`.
- `recipeCards4` (15 thẻ, mỗi thẻ một món hoặc mẹo nấu món Bắc).
- `memories4: []`.
- 2 khách quen mới, mỗi người 4 chương:
  - **Bà Tư bán hàng nước đầu ngõ** (món ruột: tào phớ);
  - **Chú Thắng xe thồ** (món ruột: bún chả).
- Có hình doodle riêng, đồ trang trí quà tặng riêng giống bà Sáu.
- Đồ trang trí Mùa 4 bán trong cửa hàng: gánh hàng tre, đèn lồng giấy kiểu phố cổ.
- Âm thanh: tiếng múc (sóng nước), tiếng hơi nồi hấp khi tráng, nhạc riêng cho ca Mùa 4.

## Kỹ thuật
- Mùa 4 là mùa đầu tiên sau Mùa 3: rà mọi chỗ còn viết cứng `[2, 3]` hoặc `season === 3` (Album, Menu, Map, Result, Ending, huy hiệu, Vòng mới+, nhạc) và chuyển sang đọc `CONFIG.seasons`.
- Khay (`Tray.js`):
  - case `bac`;
  - trạng thái `fill` (0–1), `spilt`, `spread` (đã tráng);
  - `canSpread()`.
- GameScreen:
  - ô giữ có mức (`UI.hold` có thanh mức, buông giữa chừng);
  - lớp tráng bột (`openGesture(tray, "spread")`);
  - gợi ý (`hintSteps`), hướng dẫn lần đầu (`tip_bac`) và màn hướng dẫn ngày 46 (`CONFIG.tutorials[46]`).
- Anh Hiếu đứng quầy và tự làm: tính thời gian theo số bước như hiện nay, không chơi thao tác.

## Kiểm thử
- `s4.js`:
  - mở Mùa 4;
  - múc đúng / thiếu / tràn;
  - tráng bột đủ vòng, thiếu vòng;
  - bánh cuốn trọn bước;
  - combo bún chả;
  - thẻ công thức, tim vàng, đoạn kết Mùa 4;
  - Vòng mới+ mở sau Mùa 4.
- Kiểm thêm:
  - các trợ giúp một chạm;
  - giảm chuyển động;
  - ghi chữ nguyên liệu;
  - anh Hiếu mức 4 đứng quầy Gánh Bắc;
  - bản lưu đang ở Mùa 3 / Vòng mới+ không bị lỗi.
- Bot mô phỏng cho ngày 46–60.
- Toàn bộ bộ test ALL PASS.

## Phần để người làm tự quyết
- Màu và hình chi tiết của bát, nồi tráng, vạch.
- Lời thoại cụ thể của khách quen và thẻ công thức. Người tặng đọc lại sau, như các mùa trước.
- Tên nhạc, giai điệu.
