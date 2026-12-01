# Thanh mức giúp của anh Hiếu — Kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thay công tắc "Anh Hiếu sửa món" và nút chọn việc phụ bằng một thanh 5 mức (0–4). Mức 4 là anh Hiếu đứng một quầy riêng như người chơi thứ hai.

**Architecture:**
- Một hàm `BT.helpLevel(run)` trả về mức thực tế của ca, sau khi tính các ngoại lệ.
- Bảng `CONFIG.helpLevels` mô tả từng mức.
- GameScreen đọc bảng đó để bật các phần: phụ tiệm 1 hoặc 2 việc, giúp làm món, tự làm món cho khách chờ lâu, đứng quầy.
- Mức 4 là một vòng xử lý mới `tickStation(dt)`, chạy song song với hàng việc `heroQueue` hiện có.

**Tech Stack:** Vanilla JS (script cổ điển, biến toàn cục BT/CONFIG), Playwright để kiểm thử.

**Spec:** `docs/superpowers/specs/2026-12-01-thanh-muc-giup-anh-hieu-design.md`

## Global Constraints
- Tiếng Việt cho mọi chữ trong game; emoji phải có doodle.
- Không trừ phần thưởng: `CONFIG.heroFix.tipMult = 1`, `topUpTipMult = 1`.
- Bản lưu cũ không được lỗi: thêm mặc định `settings.helpLevel` và chuyển từ `heroFix`.
- Kết thúc: README, "Có gì mới" 2.4 (và cập nhật seed `funA.js`), bộ nhớ đệm v2.4.0 (và `p6.js`), toàn bộ bộ test ALL PASS, đẩy lên nhánh `claude/dazzling-wozniak-24772b`.

## Review Focus
1. Bống và anh cùng làm một món: Bống giao trước thì việc của anh huỷ, không trừ nguyên liệu hai lần.
2. Mức 4 khi chỉ mở 1 quầy (Mốc 1): không có quầy nào khác để đứng, nên anh làm như mức 3, không văng lỗi.
3. Tạm dừng, mở sổ công thức hoặc bói bài giữa lúc anh đang làm: tiến độ dừng theo.
4. Hết nguyên liệu giữa ca: anh bỏ món đó, không làm âm kho.
5. Ca vô tận ở mức 4: anh làm mãi; ca kết thúc vì hết hàng thì việc đang dở của anh bị huỷ gọn.

---

### Task 1: Bảng mức, chuyển bản lưu, ngoại lệ

**Files:**
- Modify: `config.js` (thêm `helpLevels`, đổi `heroFix.tipMult`/`topUpTipMult` thành 1, chữ, `presets`)
- Modify: `src/save.js` (mặc định `helpLevel: 2`, hàm chuyển trong `merge`/`load`, `BT.helpLevel(run)`)
- Test: `$T/help-level.js`

**Interfaces:**
- Produces:
  - `CONFIG.helpLevels: [{ id, name, desc, roles: 0|1|2, fix: "none"|"wrong"|"all", autoAt: number|null, station: bool, rescue: n }]` (5 phần tử).
  - `BT.helpLevel(run) → 0..4`: trả 0 cho practice/secret và luật tuần `noHero`; còn lại là `settings.helpLevel`.
  - `BT.helpCfg(run) → CONFIG.helpLevels[BT.helpLevel(run)]`.

- [ ] **Step 1: Write the failing test** `help-level.js`:
  - `CONFIG.helpLevels.length === 5`;
  - bản lưu mới có `helpLevel === 2`;
  - bản lưu cũ `{settings:{heroFix:false}, helper:{role:'off'}}` → 0; `{heroFix:false}` → 1; `{heroFix:true}` → 2;
  - `BT.helpLevel({mode:'practice'}) === 0`;
  - `BT.helpLevel({mode:'endless', weekly:{rule:'noHero'}}) === 0`;
  - preset relax → 3, normal → 2, hard → 1.
- [ ] **Step 2:** Run `node help-level.js`. Expected: FAIL (`helpLevels` undefined).
- [ ] **Step 3:** Implement config + save + `BT.helpLevel`/`BT.helpCfg`.
  - Chuyển bản lưu chỉ một lần: nếu chưa có `settings.helpLevel` trong bản lưu gốc thì suy ra từ `heroFix`/`helper.role`.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** "Thanh mức giúp: bảng mức, chuyển bản lưu".

### Task 2: GameScreen đọc mức (mức 0–3)

**Files:**
- Modify: `src/screens/GameScreen.js`:
  - `heroOn` = `fix !== "none"`;
  - chỉ sửa món sai khi `fix === "wrong"` (không bỏ thêm phần thiếu, không có nút nhờ);
  - số lần cứu theo mức (Thư giãn ≥ 5);
  - `autoAt`: trong `update`, khách có `pct() < 1 - autoAt` (chờ quá 60%) thì `heroTask(c, pending[0], "make")` nếu anh rảnh.
- Modify: `src/helper.js`: `working(run)` dựa vào `roles > 0`; `attach` nhận 2 việc khi `roles === 2` (chạy bàn + pha nước nếu quầy nước mở, không thì phụ chè); `tick` chạy từng việc.
- Test: `$T/help-level2.js`

**Interfaces:**
- Consumes: `BT.helpCfg(run)`.
- Produces: `g.helpCfg`, `g.rescueMax`, `g.helper.roles: string[]` (thay cho `g.helper.role` đơn; giữ `g.helper.role = roles[0]` cho code cũ).

- [ ] **Step 1: Write the failing test** `help-level2.js`, mỗi mức vào một ca rồi kiểm tra:
  - mức 0: `!g.heroOn && !g.helperOn`;
  - mức 1: giao sai → anh sửa; nút nhờ anh không hiện; khay thiếu 1 phần không được bỏ thêm; `rescueMax === 1`;
  - mức 2: như hiện tại, `rescueMax === 2`;
  - mức 3: `g.helper.roles.length === 2`; khách chờ quá 60% thì anh tự làm (`heroUsed` tăng) mà không cần bấm nút; `rescueMax === 4`;
  - món anh làm vẫn được tip đủ (`tip` không bị nhân 0,5).
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `help-level2.js` + `hero2.js gp1.js helper.js`. Expected: PASS. Sửa các test cũ đang dựa vào `settings.heroFix` (và `_page.js` FAST: đặt `helpLevel = 0` thay cho `heroFix = false`; test nào cần anh thì đặt 2).
- [ ] **Step 5: Commit** "Thanh mức giúp: mức 0–3 trong ca".

### Task 3: Mức 4 — anh Hiếu đứng quầy

**Files:**
- Modify: `src/screens/GameScreen.js`: thêm `stationPick()`, `stationNext()`, `tickStation(dt)`, `stationCancel(reason)`, khay riêng `this.stationEl`; gọi `tickStation` trong `update` khi `helpCfg.station`.
- Modify: `config.js`: `helpStation: { baseSec: 1.0, stepSec: 0.6, switchDelaySec: 0.8 }`, chữ.
- Modify: `style.css`: `.station-tray` (khay nhỏ có tên món, thanh tiến độ, nhãn quầy).
- Test: `$T/help-station.js`

**Interfaces:**
- Consumes: `heroUse(item)` / `heroLack(item)` (tính và trừ nguyên liệu), `markDone` / `complete` như `heroTask` đang dùng, `this.zone` (quầy của Bống).
- Produces: `g.station = { zone, task: { c, item, t, need } | null }`.

- [ ] **Step 1: Write the failing test** `help-station.js` (mức 4, Mùa 1 mốc 13, kho 30, tắt spawn tự động):
  - Bống ở quầy Trộn, có 2 khách gọi trà đá → `g.station.zone === 'nuoc'`, khay `.station-tray` hiện tên món.
  - Cho chạy `g.update` tổng `need` giây → khách nhận món, kho trà giảm đúng 1 phần, tiền tăng, tip không bị cắt.
  - Bống `setZone('nuoc')` → sau khi xong món dở, `g.station.zone !== 'nuoc'`.
  - Tạm dừng (`pauseReasons.add('x')`) 5 giây → tiến độ việc không đổi.
  - Bống tự giao món anh đang làm → `stationCancel`, kho không bị trừ.
  - Kho món đó = 0 → anh bỏ qua, kho không âm.
  - Mốc 1 (chỉ quầy Trộn) → `g.station.zone === null`, không lỗi; anh vẫn làm như mức 3.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Chọn quầy: đếm phần món chờ theo `UI.recipe(it.id).zone` của khách `waiting`, chưa `done`, chưa ai làm (`!item.heroClaim`), bỏ quầy `this.zone`; nhận món chờ lâu nhất trước. `need = baseSec + stepSec × hintSteps(null, it).length`.
- [ ] **Step 4:** Run `help-station.js` + `help-level2.js` + `review4.js`. Expected: PASS.
- [ ] **Step 5: Commit** "Thanh mức giúp: mức Tối đa, anh Hiếu đứng quầy".

### Task 4: Giao diện thanh (Chuẩn bị + Cài đặt)

**Files:**
- Modify: `src/screens/PrepScreen.js`: thay hàng chọn việc phụ bằng thanh `.help-slider` (5 nút nấc `[data-lv]`) + dòng mô tả `.help-desc`; mức 1–2 vẫn hiện hàng chọn việc phụ bên dưới.
- Modify: `src/screens/MenuScreen.js`: tab Trợ giúp thay `toggle("heroFix")` bằng cùng thanh (dùng chung hàm `UI.helpSlider(onChange)` trong `src/components/UI.js`); `refreshPreset` cập nhật thanh.
- Modify: `style.css`.
- Test: `$T/help-ui.js`

**Interfaces:**
- Produces: `UI.helpSlider(onChange) → HTMLElement` (đọc/ghi `settings.helpLevel`, gọi `BT.Save.persist`).

- [ ] **Step 1: Write the failing test** `help-ui.js`:
  - Chuẩn bị có `.help-slider` với 5 nấc; bấm nấc 4 → `settings.helpLevel === 4`, `.help-desc` đổi chữ, hàng việc phụ ẩn;
  - Cài đặt → Trợ giúp có thanh, không còn công tắc "Anh Hiếu sửa món";
  - chọn chế độ nhanh Thư giãn → thanh hiện mức 3;
  - đổi tay sang 4 → chế độ nhanh báo Tuỳ chỉnh;
  - màn 375px không tràn ngang.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `help-ui.js settings-ui.js gp2.js`. Expected: PASS.
- [ ] **Step 5: Commit** "Thanh mức giúp: giao diện Chuẩn bị và Cài đặt".

### Task 5: Cân bằng, tài liệu, phát hành

**Files:** `$T/sim.js` (thêm `HL=0..4`), `README.md` (mục 23), `config.js` (`whatsNew` 2.4), `service-worker.js` (v2.4.0), `$T/funA.js`, `$T/p6.js`, `$T/suite.sh`.

- [ ] **Step 1:** Chạy `HL=2` và `HL=4 node sim.js 0.15` (levels 7, 15), cùng `s3`. Ghi tỉ lệ đạt mục tiêu vào báo cáo. Kỳ vọng: mức 4 cao hơn mức 2 rõ rệt và không có lỗi JS.
- [ ] **Step 2:** README mục 23; "Có gì mới" 2.4 (thẻ "Thanh mức giúp", `go: "settings"`); nâng bộ nhớ đệm; cập nhật seed các test.
- [ ] **Step 3:** Thêm `help-level help-level2 help-station help-ui` vào `suite.sh`; chạy cả bộ. Expected: ALL PASS.
- [ ] **Step 4: Commit + push.**
