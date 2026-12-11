# Mùa 4 · Góc phố Hà Nội — Kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (người tặng chọn tự làm). Steps use checkbox (`- [ ]`) syntax.

**Goal:** Thêm Mùa 4 (ngày 46–60) với quầy mới "Gánh Bắc":
- thao tác múc (giữ tới vạch) cho món đựng bát;
- thao tác tráng bột (xoay vòng) cho bánh cuốn;
- combo bún chả với Chả nướng ở quầy Nướng.

**Architecture:**
- Mùa 4 đi theo khuôn Mùa 3: `CONFIG.seasons`, `S.s4`, `PERSONAL.*4`, ngày 46–60.
- Quầy `bac` có hai đế:
  - `bat_su` (bát): bước "múc" ghi trong công thức là `muc:<id>` (giống `rot:<id>` của quầy nước). Khay có `scooped` + `fill` (0–1) + `spilt`.
  - `noi_trang` (bánh cuốn): khay có `batter` (đã cho bột), `spread` (đã tráng), `rolled` (đã cuốn).
- Múc là ô giữ có mức: lúc buông trả về phần đã múc (`UI.scoop`).
- Tráng là một lớp cử chỉ mới trong `openGesture(tray, "spread")`, đếm góc quay.

**Tech Stack:** Vanilla JS, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-11-mua-4-goc-pho-ha-noi-design.md`

## Global Constraints
- Tiếng Việt; mọi emoji trong chữ phải có doodle (thêm vào `tools/doodle/gen.py`, **thêm ở cuối file** để không lệch nét hình cũ).
- Không đổi cách chơi các quầy cũ.
- Bản lưu cũ (đang Mùa 3, Vòng mới+) không lỗi.
- Vòng mới+ mở sau mùa cuối (`CONFIG.seasons` cuối) — tự chuyển sang Mùa 4.
- Kết thúc:
  - README mục 27;
  - Có gì mới 2.8 (cập nhật seed `funA.js`);
  - bộ nhớ đệm v2.8.0 (cập nhật `p6.js`);
  - toàn bộ bộ test ALL PASS;
  - đẩy lên nhánh.

## Review Focus
1. Múc khi đang tạm dừng / mở sổ: không dâng mức.
2. Buông ngón tay ngoài ô khi đang múc (kéo ra ngoài): vẫn tính phần đã múc, không treo.
3. Anh Hiếu sửa món / đứng quầy Gánh Bắc: trừ đúng nguyên liệu, kể cả phần múc.
4. Bản lưu đang ở Vòng mới+ hoặc đang Mùa 3 khi cập nhật: Menu, Bản đồ, Album không lỗi; Vòng mới+ chỉ mở sau Mùa 4.
5. Ghi chữ nguyên liệu: chữ viết tắt không trùng trong quầy Gánh Bắc.

---

### Task 1: Khung Mùa 4
**Files:**
- `config.js`: `seasons` id 4, ngày 46–60 (tạm dùng món cũ nếu Task 2–4 chưa có), chữ `seasonCardTitle4` / `Sub4`, `goldHearts4`, `cards4*`, `memories4Title`, `bonusCard4`, huy hiệu `season4`.
- `src/save.js`: `s4`.
- `personal.js`: `season4Intro`, `ending4`, `bonusMessage4`, `recipeCards4` (15), `memories4: []`.
- `src/fun.js`: badge stat `season4`.
- `src/screens/AlbumScreen.js`, `src/screens/ResultScreen.js`: thay `[2, 3]` / `cs === 3` bằng vòng theo `CONFIG.seasons`, biểu tượng theo `CONFIG.zones` mở đầu mùa.
- Test: `$T/s4.js` (phần khung):
  - Mùa 3 xong → thẻ "Mùa 4 mở rồi";
  - vào Mùa 4 mốc 1;
  - bản đồ có 4 tab;
  - qua mốc lớn 46 → thẻ công thức Mùa 4 số 0;
  - tim vàng Mùa 4;
  - Album có Sổ công thức Mùa 4;
  - qua mốc cuối → đoạn kết Mùa 4 + huy hiệu;
  - Vòng mới+ chỉ mở sau Mùa 4 (`ngReady` false khi mới xong Mùa 3).

### Task 2: Quầy Gánh Bắc · món đựng bát (múc)
**Files:**
- `config.js`:
  - zone `bac` (openDay 46);
  - `zoneRoles.bac` (base `bat_su`, `noi_trang`; finish `nuoc_duong`, `hanh_ngo`, `hanh_phi`, `nuoc_cham`, `cha_lua`);
  - nguyên liệu mới;
  - `gameplay.scoopSec` (`pho`: 1.6, `sup_cua`: 1.6, `nuoc_cham_bun`: 1.4), `scoopBand: [0.7, 0.9]`;
  - món `tao_pho`, `sup_cua_bat`, `bun_bat`, `tao_pho_tran_chau`, `sup_cua_bac_thao`, `tao_pho_la_dua`;
  - `tutorials[46]`; chữ.
- `src/components/Tray.js`:
  - case `bac`;
  - `scoop(id, frac)`;
  - `requirements` có `scoop`;
  - `evaluate`: thiếu múc → `missing`; `fill` < band → `underfill`; `spilt` → `spilt`; sai nồi → `notOrdered`;
  - vẽ bát có mức và vạch.
- `src/components/Station.js`: ô múc (giữ có mức, buông ⇒ `onScoop(id, frac)`); "Rót một chạm" ⇒ múc đúng 0.8.
- `src/screens/GameScreen.js`: `onScoop`, `hintSteps`, `heroUse` (múc tốn 1 phần), lời báo sai `underfill` / `spilt`.
- `src/components/UI.js`: `UI.scoop(e, {el, sec, isPaused, onRelease(frac)})`.
- Test: `$T/s4-scoop.js`:
  - buông trong vạch → đúng món;
  - buông 0,5 → "chưa đủ", múc thêm → đạt;
  - giữ quá → tràn, giao bị tính sai;
  - tạm dừng không dâng;
  - một chạm → 0,8;
  - anh Hiếu sửa / đứng quầy món bát;
  - gợi ý đúng thứ tự;
  - ghi chữ không trùng.

### Task 3: Bánh cuốn (tráng bột)
**Files:**
- `config.js`: `bot_gao`, `thit_bam`, `moc_nhi`, `cha_lua`; món `banh_cuon`, `banh_cuon_cha_lua`; `gameplay.spreadTurns: 2`.
- `Tray.js`:
  - `noi_trang`: `bot_gao` ⇒ `batter`;
  - nhân chỉ sau khi tráng;
  - `canSpread()`, `canRoll()` mở rộng cho `bac`;
  - finish sau khi cuốn;
  - `evaluate`: `notSpread` / `notRolled`.
- `GameScreen.js`:
  - `openGesture(tray, "spread")`: đếm góc quay quanh tâm, đủ `spreadTurns` vòng ⇒ `tray.spread = true`; đều tay ⇒ `perfect`;
  - một chạm / giảm chuyển động;
  - `hintSteps`.
- Test: `$T/s4-cuon.js`:
  - đủ bước → đúng;
  - thiếu tráng → `notSpread`;
  - nhân trước khi tráng bị chặn;
  - xoay đủ 2 vòng (giả lập pointer theo vòng tròn) → tráng xong;
  - một chạm.

### Task 4: Chả nướng & combo Bún chả
**Files:** `config.js` (`cha_song` là đế quầy Nướng, `mo_hanh`; món `cha_nuong` zone `nuong`; combo `combo_bun_cha` = [`cha_nuong`, `bun_bat`]), `Tray.js` nếu cần cho đế mới.
**Test:** `$T/s4-buncha.js`: chả nướng đúng; khách combo nhận đủ 2 món → tính giá combo.

### Task 5: Nội dung, khách quen, trang trí, hình
**Files:**
- `config.js`: `regulars.ba_tu`, `regulars.chu_thang`, decor `ganh_tre`, `den_long_pho`, `tach_tra` (quà).
- `save.js`: `regularCustomers`.
- `gen.py`: doodle cho mọi nguyên liệu, món, khách mới.
- `personal.js`: hoàn thiện truyện.

**Test:** `$T/s4-content.js`:
- mọi emoji mới có doodle;
- 2 khách quen 4 chương, chưa có trước Mùa 4;
- đồ trang trí bán từ Mùa 4;
- 15 thẻ công thức.

### Task 6: Âm thanh
**Files:** `audio.js` (`ladle`, `steam`, nhạc `bac`), GameScreen (múc → `ladle`, tráng → `steam`, ca Mùa 4 → nhạc `bac`).
**Test:** `$T/s4-audio.js`.

### Task 7: Cân bằng
- **Files:** `$T/sim.js` (thời gian món `bac`: múc ≈1,6s + 1, tráng ≈2,5s), `config.js` ngày 46–60.
- **Mục tiêu:** tốc độ 1, mức giúp 2: tỉ lệ đạt mục tiêu 0,85–1,0, khách bỏ đi trung bình ≤ 1,5.

### Task 8: Phát hành 2.8
- README mục 27; Có gì mới 2.8; bộ nhớ đệm v2.8.0; thêm các test s4 vào `suite.sh`.
- Rà soát độc lập toàn nhánh; sửa Critical/Important theo TDD.
- Toàn bộ bộ test ALL PASS; commit; đẩy lên.
