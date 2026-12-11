# Đợt 4 · Trải nghiệm & độ ổn định — Kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (người tặng hay chọn tự làm) hoặc superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bốn cải thiện nhỏ, độc lập nhau:
- thanh âm lượng riêng cho nhạc và tiếng hiệu ứng;
- ảnh tổng kết ca để chia sẻ;
- cân bằng độ khó Vòng mới+ theo bot;
- bộ test không còn chập chờn.

**Architecture:**
- Âm lượng thay hai công tắc Bật/Tắt bằng hai thanh trượt 0–100%, nối vào `musicGain` / `sfxGain` có sẵn.
- Ảnh tổng kết vẽ bằng `<canvas>` ngay trong trình duyệt (không cần mạng), rồi gửi qua bảng Chia sẻ, hoặc tải file nếu máy không chia sẻ được.
- Cân bằng chỉ đổi số liệu trong `CONFIG.ngPlus`, sau khi bot mô phỏng chơi thử.
- Độ ổn định: tắt sự kiện ngẫu nhiên trong tiện ích test dùng chung; test nào cần sự kiện thì tự bật.

**Tech Stack:** Vanilla JS, Web Audio, Canvas 2D, Web Share API; Playwright để kiểm thử.

**Spec:** chính tài liệu này (việc nhỏ, đã có trong danh sách đề xuất "Đợt 4" được người tặng chọn).

## Global Constraints
- Tiếng Việt cho mọi chữ trong game; emoji phải có doodle.
- Không cần mạng: chạy offline như cả game.
- Bản lưu cũ không được lỗi: thêm mặc định và chuyển giá trị cũ.
- Kết thúc:
  - README mục 25;
  - "Có gì mới" 2.6 (cập nhật seed `funA.js`);
  - bộ nhớ đệm v2.6.0 (cập nhật `p6.js`);
  - toàn bộ bộ test ALL PASS **3 lần liên tiếp**;
  - đẩy lên nhánh `claude/dazzling-wozniak-24772b`.

## Review Focus
1. Kéo âm lượng về 0 rồi lên lại: nhạc phải phát lại đúng bài đang cần, không chồng hai bài.
2. Máy không có `navigator.share` hoặc không chia sẻ được file: tải file PNG xuống, không văng lỗi; bấm Huỷ ở bảng Chia sẻ thì không báo lỗi.
3. Ảnh tổng kết với tên món, tên mốc dài hoặc có dấu: chữ không tràn khỏi ảnh.
4. Cân bằng Vòng mới+ không đổi độ khó vòng đầu (`ng = 0`).
5. Tắt sự kiện trong test không được che lỗi thật: các test chuyên về sự kiện (rush, cat, spill, takeout, bulk, reading, flirt) tự bật lại sự kiện của mình.

---

### Task 1: Thanh âm lượng

**Files:**
- `src/save.js`: mặc định `musicVol: 0.7`, `sfxVol: 1`. Chuyển bản lưu cũ trong `migrateHelp`: `music:false` → `musicVol 0`; `sfx:false` → `sfxVol 0`.
- `src/audio.js`: `applySettings` đặt `gain = vol`. Âm lượng 0 thì dừng nhạc như khi tắt trước đây; lên lại thì phát đúng bài đang cần. `play()` bỏ qua khi `sfxVol` = 0.
- `src/screens/MenuScreen.js` (tab Chung): hai hàng `.vol-row` thay hai công tắc. Mỗi hàng có `input[type=range]` 0–100, bước 10, nhãn %. Kéo thanh hiệu ứng thì phát thử một tiếng `tap`.
- `config.js`: chữ `setMusicVol`, `setSfxVol`.
- `style.css`.
- Test: `$T/volume.js`.

**Interfaces:**
- Produces: `BT.vol(kind) → 0..1`, với `kind` là `"music"` hoặc `"sfx"`.
- Giữ `settings.music` / `settings.sfx` đồng bộ (`vol > 0`) để code cũ và chế độ nhanh vẫn đúng.

- [ ] **Step 1: Write the failing test** `volume.js`:
  - bản lưu cũ `music:false` → `musicVol === 0`;
  - bản lưu mới: `musicVol 0.7`, `sfxVol 1`;
  - Cài đặt có 2 thanh `.vol-row input[type=range]`;
  - kéo nhạc về 0 → `BT.Audio.playing === null`; kéo lên 50 → `BT.Audio.playing === BT.Audio.wanted` và `musicGain.gain.value === 0.5`;
  - kéo hiệu ứng về 0 → `BT.Audio.play('tap')` không tạo âm (đếm qua stub `tone`);
  - không lỗi JS.
- [ ] **Step 2:** Chạy test. Expected: FAIL (không có `.vol-row`).
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Chạy `volume.js settings-ui.js motion.js`. Expected: PASS. Sửa test cũ nào tìm công tắc "Nhạc nền" (settings-ui).
- [ ] **Step 5: Commit** "Âm lượng: thanh trượt riêng cho nhạc và hiệu ứng".

### Task 2: Ảnh tổng kết ca để chia sẻ

**Files:**
- Create `src/share.js`:
  - `BT.ShareCard.draw(summary) → HTMLCanvasElement`, cỡ 1080×1080, nền kem, viền hồng;
  - nội dung: tên tiệm, tên ca (`summary.title`), doanh thu / mục tiêu, sao, số khách, món bán chạy nhất trong ca, ngày, doodle bà chủ (vẽ SVG doodle qua `Image` từ data-URL);
  - chữ dài tự thu nhỏ cỡ chữ cho vừa;
  - `BT.ShareCard.share(summary) → Promise<"shared"|"downloaded"|"cancelled">`.
- `src/screens/GameScreen.js`: ghi `topDish` của ca vào summary, lấy từ `ledgerAdd.dishes` trước khi `commitLedger`.
- `src/screens/ResultScreen.js`: nút `.share-btn` "Chia sẻ ảnh" ở chân màn Tổng kết, trừ Ngày bí mật.
- `index.html` và `service-worker.js`: thêm `src/share.js` (precache).
- `config.js`: chữ.
- Test: `$T/share-card.js`.

**Interfaces:**
- Consumes: `summary` của màn Tổng kết (`title`, `income`/`target`, `stars`, `served` hoặc `stats`).
- Produces: `summary.topDish` (id món).

- [ ] **Step 1: Write the failing test** `share-card.js`:
  - chơi xong một ca → Tổng kết có `.share-btn`;
  - `BT.ShareCard.draw(s)` trả canvas 1080×1080, có điểm ảnh không phải màu nền (đã vẽ chữ);
  - stub `navigator.share`/`canShare` → `share()` trả `"shared"`, nhận đúng 1 file `image/png`;
  - xoá `navigator.share` → trả `"downloaded"` (bắt `a[download]` được click);
  - stub `share` ném `AbortError` → trả `"cancelled"`, không toast lỗi;
  - tên ca dài 80 ký tự → vẽ không ném lỗi;
  - Ngày bí mật không có nút.
- [ ] **Step 2:** Chạy. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Chạy `share-card.js ms-flow.js endless-ui.js daily-ui.js p6.js`. Expected: PASS. Chụp ảnh tổng kết ra file để xem bằng mắt.
- [ ] **Step 5: Commit** "Tổng kết: chia sẻ ảnh tổng kết ca".

### Task 3: Cân bằng Vòng mới+

**Files:** `$T/sim.js` (thêm biến môi trường `NG=0..5`, đặt `S.ng` trước khi vào ca), `config.js` (`ngPlus`), `$T/ngplus.js` nếu số kiểm tra phụ thuộc giá trị.

- [ ] **Step 1:**
  - Chạy `NG=0,1,3,5` × `LV=15,30,45` × `SP=1` × `HE=1`, mức giúp 2, rồi ghi bảng tỉ lệ đạt mục tiêu.
  - Mục tiêu cân bằng: Vòng 2 ≥ 0,85 lần tỉ lệ của vòng đầu; Vòng 6 (`ng 5`) ≥ 0,7 lần; khách bỏ đi trung bình ≤ 2.
- [ ] **Step 2:** Nếu chưa đạt: giảm `targetStep` (ví dụ 0,12 → 0,08), nâng `patienceMin` / `spawnMin`, rồi chạy lại tới khi đạt. Ghi mọi lần chỉnh vào ledger.
- [ ] **Step 3:** Chạy `ngplus.js ng-ui.js`. Expected: PASS. Sửa kỳ vọng số trong test nếu `targetStep` đổi.
- [ ] **Step 4: Commit** "Vòng mới+: cân bằng độ khó theo mô phỏng" (kèm bảng số trong commit message).

### Task 4: Bộ test ổn định

**Files:** `$T/_page.js` (FAST), các test chuyên sự kiện, `$T/suite.sh`.

- [ ] **Step 1:**
  - FAST đặt mọi `settings.events.*` = 0 (kể cả `flirt`), `CONFIG.customerTypes.meo_hoang.rareRate = 0`, `CONFIG.helper.eventRate = 0`.
  - Liệt kê các test chuyên một sự kiện (`events2`, `funB`, `gp4`, `reading`, `flirt-*`, `tips`, `review4`…). Mỗi test tự bật đúng sự kiện mình kiểm.
- [ ] **Step 2:** Chạy toàn bộ bộ test. Test nào lỗi vì thiếu sự kiện thì sửa test đó (bật sự kiện của nó), không sửa game.
- [ ] **Step 3:**
  - Sửa `suite.sh` để chạy hết bộ test rồi in mọi test lỗi, thay vì dừng ở lỗi đầu.
  - Chạy cả bộ **3 lần liên tiếp**. Expected: cả 3 lần ALL PASS.
  - Còn test lỗi ngẫu nhiên thì tìm nguyên nhân (`superpowers:systematic-debugging`), không thêm chạy lại tự động.
- [ ] **Step 4: Commit** (chỉ tài liệu: các test nằm ngoài repo) và ghi kết quả 3 lần chạy vào ledger.

### Task 5: Phát hành 2.6
- [ ] README mục 25; "Có gì mới" 2.6 (2 thẻ: Âm lượng, Chia sẻ ảnh); bộ nhớ đệm v2.6.0; seed `funA.js`, `p6.js`; thêm `volume share-card` vào `suite.sh`.
- [ ] Rà soát độc lập toàn nhánh (một agent mới), sửa Critical/Important theo TDD.
- [ ] Bộ test ALL PASS; commit, đẩy lên.
