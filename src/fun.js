// fun.js — Những thứ làm game thú vị hơn: ngày đặc biệt, thư hằng tuần, trang trí theo mùa,
// giờ cao điểm, khách đặc biệt, thú cưng có việc làm, kỷ lục, huy hiệu, nhiệm vụ tuần,
// món sáng tạo, hẹn hò sau ca.
window.BT = window.BT || { Screens: {} };

(function () {
  const UI = BT.UI;
  const pad = (n) => (n < 10 ? "0" : "") + n;
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  const daysBetween = (a, b) => Math.floor((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);

  const Fun = {
    today,

    // Lần chơi đầu (dùng cho thư hằng tuần)
    ensureFirstPlay() {
      const S = BT.Save.state;
      if (!S.firstPlay) { S.firstPlay = today(); BT.Save.persist(); }
    },

    // ---------------- Ngày đặc biệt ----------------
    specialToday() {
      const P = window.PERSONAL;
      const t = today();
      const md = t.slice(5);
      const ann = (P.anniversary || "").slice(5);
      const d = (P.specialDays || []).find((x) => (x.date === "anniversary" ? ann : x.date) === md);
      if (d) return Object.assign({ key: t }, d);
      if (ann && t.slice(8) === ann.slice(3) && t.slice(5) !== ann) return { key: t, kind: "month", title: UI.t("monthiversaryTitle"), message: P.monthiversaryMessage, gift: 0 };
      return null;
    },
    // Quà hôm nay chưa nhận?
    giftDue() {
      const d = this.specialToday();
      const S = BT.Save.state;
      return d && !S.specialSeen[d.key] ? d : null;
    },
    claimGift(d) {
      const S = BT.Save.state;
      if (S.specialSeen[d.key]) return false;   // đã nhận rồi (Menu dựng lại trước khi bấm)
      S.specialSeen[d.key] = true;
      if (d.gift) S.wallet += d.gift;
      BT.Save.persist();
    },

    // ---------------- Thư hằng tuần ----------------
    lettersAvailable() {
      const S = BT.Save.state;
      const all = (window.PERSONAL.weeklyLetters || []).length;
      if (!S.firstPlay) return Math.min(all, 1);
      return Math.min(all, Math.floor(Math.max(0, daysBetween(S.firstPlay, today())) / 7) + 1);
    },
    unreadLetters() { return Math.max(0, this.lettersAvailable() - (BT.Save.state.lettersRead || 0)); },
    openMail() {
      const S = BT.Save.state;
      const n = this.lettersAvailable();
      const L = window.PERSONAL.weeklyLetters || [];
      const list = UI.el("div", "fb-list");
      for (let i = n - 1; i >= 0; i--) {
        const row = UI.el("div", "fb-item solved mail-item");
        row.appendChild(UI.el("div", "fb-answer", UI.t("mailWeek", { n: i + 1 })));
        row.appendChild(UI.el("div", "fb-line", UI.fmt(L[i])));
        list.appendChild(row);
      }
      if (n < L.length) list.appendChild(UI.el("div", "fb-locked", UI.t("mailNext")));
      S.lettersRead = n;
      BT.Save.persist();
      BT.Audio.play("letter");
      UI.modal({ title: UI.t("mailTitle"), body: list, className: "modal-flirt-book modal-mail", dismissable: true, buttons: [{ label: UI.t("btnClose"), cls: "btn-pink" }] });
    },

    // ---------------- Trang trí theo mùa tự bật ----------------
    skin() {
      const S = BT.Save.state;
      if (S.settings.autoSeasonSkin !== false) {
        const k = BT.Progress.seasonalSkin();
        if (k) return k.id;
      }
      return S.activeSkin;
    },
    inSeasonSkin() {
      const S = BT.Save.state;
      return S.settings.autoSeasonSkin !== false ? BT.Progress.seasonalSkin() : null;
    }
  };

  // ---------------- Huy hiệu ----------------
  Fun.badgeValue = function (stat) {
    const S = BT.Save.state;
    switch (stat) {
      case "served": return S.life.served;
      case "perfect": return S.life.perfect;
      case "crispy": return S.life.crispy;
      case "flirt": return BT.Flirt.count().solved;
      case "dailyStreak": return S.daily.streak;
      case "endlessBest": return S.endless.best;
      case "season1": return S.endingSeen ? 1 : 0;
      case "season2": return S.s2 && S.s2.endingSeen ? 1 : 0;
      case "season3": return S.s3 && S.s3.endingSeen ? 1 : 0;
      case "season4": return S.s4 && S.s4.endingSeen ? 1 : 0;
      case "vips": return S.life.vips;
      case "customs": return S.life.customsSold;
      case "rushes": return S.life.rushes;
      case "dates": return S.life.datesWon;
      case "gold": return S.goldHearts;
      case "ngplus": return S.ng || 0;
      case "tarotSeen": return Object.keys(S.tarotSeen || {}).length;
      default: return 0;
    }
  };
  // Mở các huy hiệu vừa đạt, cộng thưởng; trả về danh sách id mới
  Fun.checkBadges = function () {
    const S = BT.Save.state;
    const got = [];
    CONFIG.badges.forEach((b) => {
      if (S.badges[b.id] || this.badgeValue(b.stat) < b.n) return;
      S.badges[b.id] = true;
      S.wallet += b.reward;
      got.push(b.id);
    });
    if (got.length) BT.Save.persist();
    return got;
  };
  Fun.openBadges = function () {
    const S = BT.Save.state;
    const grid = UI.el("div", "badge-grid");
    CONFIG.badges.forEach((b) => {
      const on = !!S.badges[b.id];
      const it = UI.el("div", "badge" + (on ? " on" : ""));
      it.appendChild(UI.el("div", "badge-icon", on ? "★" : "☆"));
      it.appendChild(UI.el("div", "badge-name", b.name));
      it.appendChild(UI.el("div", "badge-desc", b.desc));
      grid.appendChild(it);
    });
    UI.modal({ title: UI.t("badgesTitle"), body: grid, className: "modal-badges", dismissable: true, buttons: [{ label: UI.t("btnClose"), cls: "btn-pink" }] });
  };

  // ---------------- Nhiệm vụ tuần ----------------
  Fun.weekKey = function () {
    const d = new Date();
    const back = (d.getDay() + 6) % 7;   // thứ Hai đầu tuần
    const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back);
    return m.getFullYear() + "-" + pad(m.getMonth() + 1) + "-" + pad(m.getDate());
  };
  Fun.weeklyDef = function (id) {
    const w = CONFIG.weeklyQuests.find((x) => x.id === id);
    const q = CONFIG.quests.find((x) => x.id === id);
    return Object.assign({}, q, w);
  };
  Fun.weekly = function () {
    const S = BT.Save.state;
    const key = this.weekKey();
    if (S.weekly.week !== key || !S.weekly.list.length) {
      const lv = BT.MS ? BT.MS.current().level : 1;
      const pool = CONFIG.weeklyQuests.filter((q) => (q.fromDay || 1) <= lv);
      const list = [];
      while (list.length < CONFIG.weeklyCount && pool.length) {
        const q = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        list.push({ id: q.id, progress: 0 });
      }
      S.weekly = { week: key, list, claimed: false };
      BT.Save.persist();
    }
    return S.weekly;
  };
  Fun.weeklyAdd = function (stat, value) {
    const w = this.weekly();
    w.list.forEach((q) => {
      if (q.id !== stat) return;
      const def = this.weeklyDef(q.id);
      q.progress = def.best ? Math.max(q.progress, value) : q.progress + value;
    });
  };
  Fun.weeklyDone = function () { const w = this.weekly(); return w.list.length > 0 && w.list.every((q) => q.progress >= this.weeklyDef(q.id).n); };
  Fun.nextWeeklyDecor = function () { const S = BT.Save.state; return CONFIG.decor.find((d) => d.weekly && !S.decor.includes(d.id)) || null; };
  Fun.claimWeekly = function () {
    const S = BT.Save.state;
    const w = this.weekly();
    if (w.claimed || !this.weeklyDone()) return null;
    w.claimed = true;
    const d = this.nextWeeklyDecor();
    if (d) S.decor.push(d.id); else S.wallet += CONFIG.weeklyRewardCoins;
    BT.Save.persist();
    return d ? { decor: d.id, name: d.name } : { coins: CONFIG.weeklyRewardCoins };
  };
  Fun.openWeekly = function (onDone) {
    const w = this.weekly();
    const body = UI.el("div", "weekly");
    w.list.forEach((q) => {
      const def = this.weeklyDef(q.id);
      const row = UI.el("div", "quest-row wq-row");
      const n = def.n;
      row.appendChild(UI.el("div", "quest-text", UI.fmt(def.text, { n, x: UI.money(n) })));
      row.appendChild(UI.el("div", "quest-prog", Math.min(q.progress, n) + "/" + n));
      body.appendChild(row);
    });
    const d = this.nextWeeklyDecor();
    body.appendChild(UI.el("div", "info-note", w.claimed ? UI.t("weekClaimed") : d ? UI.t("weekReward", { name: d.name }) : UI.t("weekRewardCoins", { x: UI.money(CONFIG.weeklyRewardCoins) })));
    const buttons = [];
    if (!w.claimed && this.weeklyDone()) buttons.push({ label: UI.t("weekClaim"), cls: "btn-pink", onClick: () => { const r = this.claimWeekly(); if (r) { UI.confetti(60); UI.toast(r.name ? UI.t("weekGot", { name: r.name }) : UI.t("weekGot", { name: UI.money(r.coins) }), 2600); } if (onDone) onDone(); } });
    buttons.push({ label: UI.t("btnClose"), cls: buttons.length ? "btn-white" : "btn-pink" });
    UI.modal({ title: UI.t("weekTitle"), body, className: "modal-weekly", dismissable: true, buttons });
  };

  // ---------------- Món sáng tạo ----------------
  const CD = () => CONFIG.customDish;
  Fun.level = function () { return BT.MS ? BT.MS.current().level : 1; };
  // Quầy được tạo món: trộn/cuốn/chè, đã mở theo cấp
  Fun.customZones = function () {
    const lv = this.level();
    return CONFIG.zones.filter((z) => CD().zones.includes(z.id) && z.openDay <= lv && CONFIG.build.playableZones.includes(z.id)).map((z) => z.id);
  };
  // Nguyên liệu được chọn cho quầy (trừ đế & bước kết thúc của quầy đó)
  Fun.customIngs = function (zone) {
    const lv = this.level();
    const roles = CONFIG.zoneRoles[zone] || { base: [], finish: [] };
    const skip = roles.base.concat(roles.finish, CD().finish[zone] || []);
    return Object.keys(CONFIG.ingredients).filter((id) => { const g = CONFIG.ingredients[id]; return g.zones.includes(zone) && g.openDay <= lv && BT.inSeason(g) && !skip.includes(id); });
  };
  Fun.customPrice = function (zone, toppings) {
    const base = CONFIG.zoneRoles[zone].base[0];
    const all = [base].concat(toppings, (CD().finish[zone] || []).filter((x) => CONFIG.ingredients[x]));
    const cost = all.reduce((s, id) => s + CONFIG.ingredients[id].price / 5, 0);
    return Math.round(cost * CD().priceMult + CD().priceAdd);
  };
  Fun.customRecipe = function (id) {
    const c = (BT.Save.state.customs || []).find((x) => x.id === id);
    if (!c) return undefined;
    return { id: c.id, name: c.name, short: c.name, emoji: CD().emoji[c.zone], zone: c.zone, base: CONFIG.zoneRoles[c.zone].base[0],
      toppings: c.toppings.slice(), finish: CD().finish[c.zone].slice(), price: this.customPrice(c.zone, c.toppings), openDay: 1, custom: true };
  };
  Fun.customRecipes = function () { return (BT.Save.state.customs || []).map((c) => this.customRecipe(c.id)); };
  Fun.createCustom = function ({ zone, name, toppings }) {
    const S = BT.Save.state;
    const nm = String(name || "").trim();
    const tp = (toppings || []).slice();
    if (S.customs.length >= CD().max) return { ok: false, why: "full" };
    if (!this.customZones().includes(zone)) return { ok: false, why: "zone" };
    if (!nm || nm.length > CD().nameMax) return { ok: false, why: "name" };
    if (tp.length < CD().minIng || tp.length > CD().maxIng || new Set(tp).size !== tp.length) return { ok: false, why: "count" };
    const okIngs = this.customIngs(zone);
    if (!tp.every((id) => okIngs.includes(id))) return { ok: false, why: "ing" };
    let n = 0;
    while (S.customs.some((c) => c.id === "custom_" + n)) n++;
    const id = "custom_" + n;
    S.customs.push({ id, zone, name: nm, toppings: tp });
    BT.Save.persist();
    return { ok: true, id };
  };
  Fun.deleteCustom = function (id) {
    const S = BT.Save.state;
    S.customs = S.customs.filter((c) => c.id !== id);
    BT.Save.persist();
  };
  Fun.openKitchen = function () {
    const S = BT.Save.state;
    const body = UI.el("div", "kitchen");
    body.appendChild(UI.el("div", "info-note", UI.t("kitchenIntro", { n: CD().max })));
    S.customs.forEach((c) => {
      const r = this.customRecipe(c.id);
      const row = UI.el("div", "custom-row");
      const txt = UI.el("div", "custom-txt");
      txt.appendChild(UI.el("div", "custom-name", r.emoji + " " + r.name + " · " + UI.money(r.price)));
      txt.appendChild(UI.el("div", "custom-ings", r.toppings.map((id) => UI.ing(id).short).join(", ")));
      row.appendChild(txt);
      row.appendChild(UI.button(UI.t("kitchenDelete"), "btn-white small", () => { this.deleteCustom(c.id); UI.closeAllModals(); this.openKitchen(); }));
      body.appendChild(row);
    });
    const full = S.customs.length >= CD().max;
    const nb = UI.button(full ? UI.t("kitchenFull") : UI.t("kitchenNew"), "btn-pink small new-custom", () => { if (full) return; UI.closeAllModals(); this.openNewCustom(); });
    if (full) nb.disabled = true;
    body.appendChild(nb);
    UI.modal({ title: UI.t("kitchenTitle"), body, className: "modal-kitchen", dismissable: true, buttons: [{ label: UI.t("btnClose"), cls: "btn-white" }] });
  };
  Fun.openNewCustom = function () {
    const zones = this.customZones();
    let zone = zones[0];
    let picked = [];
    const body = UI.el("div", "kitchen-new");
    const input = document.createElement("input");
    input.type = "text"; input.maxLength = CD().nameMax; input.placeholder = UI.t("kitchenNamePh"); input.className = "kitchen-name";
    body.appendChild(input);
    const zrow = UI.el("div", "kitchen-zones");
    const chipsBox = UI.el("div", "ing-chips");
    const price = UI.el("div", "kitchen-price");
    const draw = () => {
      zrow.innerHTML = "";
      zones.forEach((z) => {
        const zc = CONFIG.zones.find((x) => x.id === z);
        zrow.appendChild(UI.button(zc.icon + " " + zc.name, "btn-white small zone-chip" + (z === zone ? " on" : ""), () => { zone = z; picked = []; draw(); }));
      });
      chipsBox.innerHTML = "";
      this.customIngs(zone).forEach((id) => {
        const k = picked.indexOf(id);
        const g = UI.ing(id);
        const chip = UI.button((k >= 0 ? (k + 1) + ". " : "") + g.emoji + " " + g.short, "btn-white small ing-chip" + (k >= 0 ? " on" : ""), () => {
          if (k >= 0) picked.splice(k, 1); else if (picked.length < CD().maxIng) picked.push(id);
          draw();
        });
        chipsBox.appendChild(chip);
      });
      price.textContent = UI.t(zone === "che" ? "kitchenHintChe" : "kitchenHint", { a: CD().minIng, b: CD().maxIng }) + (picked.length ? " · " + UI.money(this.customPrice(zone, picked)) : "");
    };
    body.appendChild(zrow);
    body.appendChild(chipsBox);
    body.appendChild(price);
    draw();
    UI.modal({ title: UI.t("kitchenNew"), body, className: "modal-kitchen-new", dismissable: true, buttons: [
      { label: UI.t("kitchenSave"), cls: "btn-pink", keepOpen: true, onClick: (api) => {
        const r = this.createCustom({ zone, name: input.value, toppings: picked });
        if (!r.ok) { UI.toast(UI.t("kitchenErr_" + r.why, { a: CD().minIng, b: CD().maxIng, n: CD().nameMax })); return; }
        api.close(true);
        UI.toast(UI.t("kitchenMade", { name: input.value.trim() }), 2400);
        this.openKitchen();
      } },
      { label: UI.t("btnClose"), cls: "btn-white" }
    ] });
  };

  // ---------------- Hẹn hò sau ca (lật thẻ) ----------------
  Fun.dateGame = function (onEnd) {
    const DG = CONFIG.dateGame;
    const S = BT.Save.state;
    const keys = [];
    for (let i = 0; i < DG.pairs; i++) keys.push(i, i);
    for (let i = keys.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [keys[i], keys[j]] = [keys[j], keys[i]]; }
    const body = UI.el("div", "date-game");
    const timer = UI.el("div", "date-timer", "");
    body.appendChild(timer);
    const grid = UI.el("div", "date-grid");
    body.appendChild(grid);
    const gm = { over: false, won: false, left: DG.seconds, open: [], matched: 0 };
    let api = null;
    let iv = null;
    const draw = () => { timer.textContent = UI.t("dateTimer", { n: Math.ceil(gm.left) }); };
    const end = (won) => {
      if (gm.over) return;
      gm.over = true; gm.won = won;
      clearInterval(iv);
      if (api) api.close(true);
      const box = UI.el("div", "date-end");
      if (won) {
        S.wallet += DG.reward;
        S.life.datesWon++;
        const notes = window.PERSONAL.dateNotes || [];
        let note = null;
        if (S.datesNotes.length < notes.length) { S.datesNotes.push(S.datesNotes.length); note = notes[S.datesNotes.length - 1]; }
        BT.Save.persist();
        box.appendChild(UI.el("div", "date-note", note ? UI.fmt(note) : UI.t("dateAllNotes")));
        box.appendChild(UI.el("div", "date-reward", UI.t("dateReward", { x: UI.money(DG.reward) })));
        UI.confetti(50);
        BT.Audio.play("letter");
      } else {
        box.appendChild(UI.el("div", "date-note", UI.pick(window.PERSONAL.dateLose || [UI.t("dateLose")])));
      }
      UI.modal({ title: UI.t(won ? "dateWinTitle" : "dateLoseTitle"), body: box, className: won ? "modal-date-win" : "modal-date-lose", dismissable: true,
        buttons: [{ label: UI.t("btnClose"), cls: "btn-pink" }] });
      if (onEnd) onEnd(won);
    };
    gm.tick = (dt) => { if (gm.over) return; gm.left -= dt; draw(); if (gm.left <= 0) end(false); };
    keys.forEach((k) => {
      const c = UI.el("button", "mcard");
      c.type = "button";
      c.dataset.k = String(k);
      const face = UI.el("span", "mface", DG.icons[k]);
      c.appendChild(UI.el("span", "mback tarot-back", "🔮"));
      c.appendChild(face);
      c.addEventListener("click", () => {
        if (gm.over || c.classList.contains("up") || gm.open.length >= 2) return;
        c.classList.add("up");
        BT.Audio.play("pop");
        gm.open.push(c);
        if (gm.open.length < 2) return;
        const [a, b] = gm.open;
        if (a.dataset.k === b.dataset.k) {
          a.classList.add("done"); b.classList.add("done");
          gm.open = [];
          gm.matched++;
          if (gm.matched >= DG.pairs) setTimeout(() => end(true), 250);
        } else {
          setTimeout(() => { a.classList.remove("up"); b.classList.remove("up"); gm.open = []; }, DG.flipBackMs);
        }
      });
      grid.appendChild(c);
    });
    draw();
    api = UI.modal({ title: UI.t("dateTitle"), body, className: "modal-date", dismissable: false, buttons: [] });
    iv = setInterval(() => { if (!document.body.contains(grid)) { clearInterval(iv); return; } gm.tick(1); }, 1000);
    return gm;
  };
  Fun.openDateBook = function () {
    const S = BT.Save.state;
    const notes = window.PERSONAL.dateNotes || [];
    const list = UI.el("div", "fb-list");
    notes.forEach((n, i) => {
      const got = S.datesNotes.includes(i);
      const row = UI.el("div", "fb-item " + (got ? "solved" : "locked"));
      if (got) { row.appendChild(UI.el("div", "fb-answer", UI.t("dateNoteN", { n: i + 1 }))); row.appendChild(UI.el("div", "fb-line", UI.fmt(n))); }
      else row.appendChild(UI.el("div", "fb-locked", "🔒 " + UI.t("dateLocked")));
      list.appendChild(row);
    });
    UI.modal({ title: UI.t("dateBookTitle"), body: list, className: "modal-flirt-book modal-dates", dismissable: true, buttons: [{ label: UI.t("btnClose"), cls: "btn-pink" }] });
  };

  // ---------------- Bùa ----------------
  // Qua mốc lớn: chuẩn bị 3 bùa chưa có để chọn (lưu lại, tắt game vẫn còn)
  Fun.perkOffer = function () {
    const S = BT.Save.state;
    if (S.perkPending && S.perkPending.length) return S.perkPending;
    const pool = CONFIG.perks.filter((p) => !S.perks.includes(p.id)).map((p) => p.id);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    S.perkPending = pool.length ? pool.slice(0, CONFIG.perkOffer) : null;
    BT.Save.persist();
    return S.perkPending;
  };
  // Một lá bài Tarot (mặt úp / mặt ngửa). card: { num, name, en, icon }, rev: lá ngược
  Fun.tarotCard = function (card, opts) {
    opts = opts || {};
    const el = UI.el("button", "tarot-card" + (opts.up ? " up" : "") + (opts.rev ? " rev" : ""));
    el.type = "button";
    const inner = UI.el("span", "tarot-inner");
    const back = UI.el("span", "tarot-back-face");
    back.appendChild(UI.el("span", "tarot-back-icon", "🔮"));
    const face = UI.el("span", "tarot-face");
    face.appendChild(UI.el("span", "tarot-num", card.num));
    face.appendChild(UI.el("span", "tarot-icon", card.icon));
    face.appendChild(UI.el("span", "tarot-name", card.name));
    face.appendChild(UI.el("span", "tarot-en", card.en));
    inner.appendChild(back);
    inner.appendChild(face);
    el.appendChild(inner);
    return el;
  };
  // Qua mốc lớn: 3 lá úp, chạm để lật từng lá, lật rồi mới chọn
  Fun.openPerkPick = function (onDone) {
    const S = BT.Save.state;
    if (!S.perkPending || !S.perkPending.length || document.querySelector(".modal-perk")) return;
    const body = UI.el("div", "perk-pick");
    body.appendChild(UI.el("div", "info-note", UI.t("perkIntro")));
    const row = UI.el("div", "tarot-row");
    body.appendChild(row);
    const desc = UI.el("div", "tarot-desc", UI.t("perkFlipHint"));
    body.appendChild(desc);
    let api = null;
    S.perkPending.forEach((id) => {
      const p = CONFIG.perks.find((x) => x.id === id);
      if (!p) return;
      const wrap = UI.el("div", "tarot-slot");
      const card = this.tarotCard(p);
      card.dataset.id = id;
      card.addEventListener("click", () => {
        if (!card.classList.contains("up")) {
          card.classList.add("up");
          BT.Audio.play("pop");
          UI.setText(desc, p.name + " (" + p.en + "): " + p.desc);
          const take = UI.button(UI.t("perkTake"), "btn-pink small tarot-take", (e) => {
            e.stopPropagation();
            if (!S.perks.includes(id)) S.perks.push(id);
            S.perkPending = null;
            BT.Save.persist();
            api.close(true);
            UI.confetti(50);
            BT.Audio.play("coin");
            UI.toast(UI.t("perkGot", { name: p.name }), 2600);
            if (onDone) onDone();
          });
          card.appendChild(take);
        } else UI.setText(desc, p.name + " (" + p.en + "): " + p.desc);
      });
      wrap.appendChild(card);
      row.appendChild(wrap);
    });
    api = UI.modal({ title: UI.t("perkTitle"), body, className: "modal-perk", dismissable: false, buttons: [] });
  };
  Fun.openPerks = function () {
    const S = BT.Save.state;
    const list = UI.el("div", "perk-list");
    if (!S.perks.length) list.appendChild(UI.el("div", "info-note", UI.t("perkNone")));
    CONFIG.perks.forEach((p) => {
      const on = S.perks.includes(p.id);
      const it = UI.el("div", "perk-item" + (on ? " on" : ""));
      it.appendChild(this.tarotCard(p, { up: on }));
      const t = UI.el("span", "perk-txt");
      t.appendChild(UI.el("b", "", on ? p.num + " · " + p.name : "???"));
      if (on) t.appendChild(UI.el("span", "perk-en", p.en));
      t.appendChild(UI.el("span", "perk-desc", on ? p.desc : ""));
      it.appendChild(t);
      list.appendChild(it);
    });
    UI.modal({ title: UI.t("perksTitle"), body: list, className: "modal-perks", dismissable: true, buttons: [{ label: UI.t("btnClose"), cls: "btn-pink" }] });
  };

  // ---------------- Lá bài hôm nay ----------------
  Fun.tarotToday = function () {
    const t = BT.Save.state.tarot;
    return t && t.date === today() ? t : null;
  };
  // Hiệu ứng nhỏ của lá xuôi hôm nay: { tip, patience, love } (mặc định 1)
  // Lá bài hôm nay xuôi + lá Hiện tại của trải bài tuần xuôi: nhân dồn
  Fun.tarotEffect = function () {
    const out = { tip: 1, patience: 1, love: 1 };
    const add = (t) => {
      if (!t || t.rev) return;
      const c = CONFIG.tarot.cards[t.idx];
      Object.keys((c && c.effect) || {}).forEach((k) => { out[k] *= c.effect[k]; });
    };
    add(this.tarotToday());
    const sp = this.spreadThisWeek();
    if (sp) add(sp.cards[1]);
    return out;
  };
  Fun.tarotEffectText = function (c) {
    const k = Object.keys(c.effect || {})[0];
    return k ? UI.t("tarotEff_" + k, { p: Math.round((c.effect[k] - 1) * 100) }) : "";
  };
  Fun.drawTarot = function () {
    const S = BT.Save.state;
    if (this.tarotToday()) return S.tarot;
    S.tarot = { date: today(), idx: Math.floor(Math.random() * CONFIG.tarot.cards.length), rev: Math.random() < CONFIG.tarot.reversedRate };
    this.noteTarot(S.tarot.idx, S.tarot.rev);
    BT.Save.persist();
    return S.tarot;
  };
  Fun.tarotReading = function (t) {
    const c = CONFIG.tarot.cards[t.idx];
    const R = (window.PERSONAL.tarotReadings || [])[t.idx] || {};
    const box = UI.el("div", "tarot-reading");
    box.appendChild(UI.el("div", "tarot-rd-title", c.num + " · " + c.name + " (" + c.en + ") · " + UI.t(t.rev ? "tarotRev" : "tarotUp")));
    box.appendChild(UI.el("div", "tarot-rd-text", (t.rev ? R.rev : R.up) || ""));
    box.appendChild(UI.el("div", "tarot-rd-eff", t.rev ? UI.t("tarotRevNote") : this.tarotEffectText(c)));
    return box;
  };
  Fun.openTarotDaily = function (onDone) {
    const body = UI.el("div", "tarot-daily");
    const row = UI.el("div", "tarot-row");
    body.appendChild(row);
    const done = this.tarotToday();
    if (done) {
      const c = CONFIG.tarot.cards[done.idx];
      row.appendChild(this.tarotCard(c, { up: true, rev: done.rev }));
      body.appendChild(this.tarotReading(done));
    } else {
      body.insertBefore(UI.el("div", "info-note", UI.t("tarotIntro")), row);
      for (let k = 0; k < 3; k++) {
        const back = this.tarotCard({ num: "", name: "", en: "", icon: "" });
        back.addEventListener("click", () => {
          if (this.tarotToday()) return;
          const t = this.drawTarot();
          const c = CONFIG.tarot.cards[t.idx];
          const real = this.tarotCard(c, { rev: t.rev });
          row.replaceChild(real, back);
          row.querySelectorAll(".tarot-card").forEach((x) => { if (x !== real) x.classList.add("gone"); });
          void real.offsetWidth;
          real.classList.add("up");
          BT.Audio.play("letter");
          body.appendChild(this.tarotReading(t));
          if (onDone) onDone();
        });
        row.appendChild(back);
      }
    }
    UI.modal({ title: UI.t("tarotTitle"), body, className: "modal-tarot-daily", dismissable: true, buttons: [{ label: UI.t("btnClose"), cls: "btn-pink" }] });
  };

  // ---------------- Bếp tập ----------------
  // Món tập được: đã mở ở cấp hiện tại (kể cả món sáng tạo đủ nguyên liệu)
  Fun.practiceDishes = function () {
    const lv = this.level();
    const zones = CONFIG.zones.filter((z) => z.openDay <= lv && CONFIG.build.playableZones.includes(z.id)).map((z) => z.id);
    const opened = (id) => !CONFIG.ingredients[id] || (CONFIG.ingredients[id].openDay <= lv && BT.inSeason(CONFIG.ingredients[id]));
    BT.recipeLevel = lv;
    const base = CONFIG.recipes.filter((r) => !r.combo && r.openDay <= lv && BT.inSeason(r) && zones.includes(r.zone)).map((r) => UI.recipe(r.id));
    const customs = this.customRecipes().filter((r) => zones.includes(r.zone) && [r.base, ...r.toppings, ...r.finish].every(opened));
    return base.concat(customs);
  };
  BT.startPractice = function (router, id, opts) {
    const S = BT.Save.state;
    const MS = BT.MS;
    // Đang tập dở (đổi món) → trả lại kho/tiền trước rồi chụp lại
    if (S.dayBackup && S.dayBackup.day === "practice" && !S.dayBackup.finished) BT.Save.restoreDay();
    if (router.current && router.current.practice) router.current.over = true;
    BT.Save.snapshotDay("practice");
    Object.keys(CONFIG.ingredients).forEach((k) => { S.inventory[k] = Math.max(BT.Save.stock(k), 99); });
    S.today = { day: "practice", expense: 0 };
    BT.Save.persist();
    const sid = S.season || 1;
    const lv = MS.current().level;
    const run = { mode: "practice", key: "practice", season: sid, ms: S.ms.index, level: lv, cfg: MS.shiftCfg(S.ms.index, false, "sunny", sid),
      event: "sunny", scripted: false, practiceDish: id };
    router.go("Game", { run }, opts);
  };
  BT.openPractice = function (router, inGame) {
    UI.closeAllModals();
    const list = UI.el("div", "pr-list");
    list.appendChild(UI.el("div", "info-note", UI.t("practiceIntro")));
    Fun.practiceDishes().forEach((r) => {
      const b = UI.button(r.emoji + " " + r.name, "btn-white small pr-dish", () => { UI.closeAllModals(); BT.startPractice(router, r.id, inGame ? { replace: true } : undefined); });
      b.dataset.id = r.id;
      list.appendChild(b);
    });
    UI.modal({ title: UI.t("practiceTitle"), body: list, className: "modal-practice", dismissable: true, buttons: [{ label: UI.t("btnClose"), cls: "btn-white" }] });
  };

  // ---------------- Trải bài 3 lá mỗi tuần ----------------
  // Quá khứ / Hiện tại / Tương lai của tiệm. Lá Hiện tại xuôi cho hiệu ứng nhỏ cả tuần.
  Fun.spreadThisWeek = function () {
    const sp = BT.Save.state.spread;
    return sp && sp.week === this.weekKey() ? sp : null;
  };
  Fun.drawSpread = function () {
    const S = BT.Save.state;
    const cur = this.spreadThisWeek();
    if (cur) return cur;
    if (S.spread && S.spread.cards) {
      S.spreadLog.push(S.spread);
      while (S.spreadLog.length > CONFIG.spread.logMax) S.spreadLog.shift();
    }
    const pool = CONFIG.tarot.cards.map((c, i) => i);
    const cards = [];
    for (let k = 0; k < 3; k++) {
      const idx = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      cards.push({ idx, rev: Math.random() < CONFIG.tarot.reversedRate });
    }
    S.spread = { week: this.weekKey(), cards };
    cards.forEach((c) => this.noteTarot(c.idx, c.rev));
    BT.Save.persist();
    return S.spread;
  };
  Fun.spreadSummary = function (sp) {
    const up = sp.cards.filter((c) => !c.rev).length;
    return (window.PERSONAL.spreadSummary || [])[up] || "";
  };
  Fun.openSpread = function (onDone) {
    const body = UI.el("div", "spread");
    const cur = this.spreadThisWeek();
    if (!cur) body.appendChild(UI.el("div", "info-note", UI.t("spreadIntro")));
    const row = UI.el("div", "tarot-row spread-row");
    const reads = UI.el("div", "spread-reads");
    body.appendChild(row);
    body.appendChild(reads);
    const shown = [false, false, false];
    const reading = (i, t) => {
      const box = this.tarotReading(t);
      box.insertBefore(UI.el("div", "spread-rd-pos", UI.t("spreadPos" + i)), box.firstChild);
      if (i !== 1) { const e = box.querySelector(".tarot-rd-eff"); if (e) e.remove(); }
      else if (!t.rev) { const e = box.querySelector(".tarot-rd-eff"); if (e) UI.setText(e, UI.t("spreadEff", { e: e.textContent.replace(UI.t("tarotTodayPrefix"), "") })); }
      box.dataset.i = i;
      // giữ thứ tự Quá khứ → Tương lai dù lật lá nào trước
      const after = [...reads.children].find((x) => Number(x.dataset.i) > i);
      reads.insertBefore(box, after || null);
    };
    const finish = () => {
      if (!shown.every(Boolean) || body.querySelector(".spread-sum")) return;
      body.appendChild(UI.el("div", "spread-sum", this.spreadSummary(this.spreadThisWeek())));
    };
    for (let i = 0; i < 3; i++) {
      const slot = UI.el("div", "spread-slot");
      slot.appendChild(UI.el("div", "spread-pos", UI.t("spreadPos" + i)));
      if (cur) {
        const t = cur.cards[i];
        slot.appendChild(this.tarotCard(CONFIG.tarot.cards[t.idx], { up: true, rev: t.rev }));
        reading(i, t);
        shown[i] = true;
      } else {
        const back = this.tarotCard({ num: "", name: "", en: "", icon: "" });
        back.addEventListener("click", () => {
          if (shown[i]) return;
          const sp = this.drawSpread();
          const t = sp.cards[i];
          const real = this.tarotCard(CONFIG.tarot.cards[t.idx], { rev: t.rev });
          slot.replaceChild(real, back);
          void real.offsetWidth;
          real.classList.add("up");
          shown[i] = true;
          BT.Audio.play("letter");
          reading(i, t);
          finish();
          if (onDone) onDone();
        });
        slot.appendChild(back);
      }
      row.appendChild(slot);
    }
    finish();
    const buttons = [{ label: UI.t("btnClose"), cls: "btn-pink" }];
    if (BT.Save.state.spreadLog.length) buttons.unshift({ label: UI.t("spreadBookBtn"), cls: "btn-white", onClick: () => setTimeout(() => this.openSpreadBook(), 0) });
    UI.modal({ title: UI.t("spreadTitle"), body, className: "modal-spread", dismissable: true, buttons });
  };
  Fun.openSpreadBook = function () {
    const S = BT.Save.state;
    const body = UI.el("div", "spread-book");
    const all = S.spreadLog.slice().reverse();
    if (!all.length) body.appendChild(UI.el("div", "gy-empty", UI.t("spreadBookEmpty")));
    all.forEach((sp) => {
      const r = UI.el("div", "spread-log-row");
      r.appendChild(UI.el("div", "spread-log-week", UI.t("spreadWeekOf", { d: sp.week.split("-").reverse().join("/") })));
      r.appendChild(UI.el("div", "spread-log-cards", sp.cards.map((t, i) => UI.t("spreadPos" + i) + ": " + CONFIG.tarot.cards[t.idx].name + (t.rev ? " " + UI.t("spreadRevShort") : "")).join(" · ")));
      body.appendChild(r);
    });
    UI.modal({ title: UI.t("spreadBookTitle"), body, className: "modal-spread-book", dismissable: true, buttons: [{ label: UI.t("btnClose"), cls: "btn-pink" }] });
  };

  // ---------------- Sổ 22 lá ----------------
  // Ghi lá Ẩn chính đã gặp (bài hằng ngày, trải bài tuần, khách nhờ bói): lần đầu, số lần xuôi/ngược.
  Fun.noteTarot = function (idx, rev, date) {
    const S = BT.Save.state;
    S.tarotSeen = S.tarotSeen || {};
    const e = S.tarotSeen[idx] || (S.tarotSeen[idx] = { first: date || today(), up: 0, rev: 0 });
    if (rev) e.rev++; else e.up++;
  };
  // Bản lưu cũ: lấy lại các lá đã rút trước khi có sổ
  Fun.backfillTarot = function () {
    const S = BT.Save.state;
    S.tarotSeen = S.tarotSeen || {};
    const add = (t, date) => { if (t && t.idx >= 0 && !S.tarotSeen[t.idx]) this.noteTarot(t.idx, t.rev, date); };
    if (S.tarot) add(S.tarot, S.tarot.date);
    (S.spreadLog || []).concat(S.spread ? [S.spread] : []).forEach((sp) => (sp.cards || []).forEach((c) => add(c, sp.week)));
  };
  Fun.openTarotBook = function () {
    this.backfillTarot();
    BT.Save.persist();
    const S = BT.Save.state;
    const body = UI.el("div", "tarot-book");
    const n = Object.keys(S.tarotSeen).length;
    body.appendChild(UI.el("div", "info-note", UI.t("tarotBookIntro", { a: n, b: CONFIG.tarot.cards.length })));
    const grid = UI.el("div", "tb-grid");
    CONFIG.tarot.cards.forEach((c, i) => {
      const e = S.tarotSeen[i];
      const cell = UI.el("button", "tb-cell" + (e ? " seen" : ""));
      cell.type = "button";
      cell.appendChild(UI.el("span", "tb-num", c.num));
      cell.appendChild(UI.el("span", "tb-icon", e ? c.icon : "🔮"));
      cell.appendChild(UI.el("span", "tb-name", e ? c.name : "?"));
      if (e) cell.addEventListener("click", () => {
        const R = (window.PERSONAL.tarotReadings || [])[i] || {};
        const b = UI.el("div", "tarot-reading");
        b.appendChild(UI.el("div", "tarot-rd-title", c.num + " · " + c.name + " (" + c.en + ")"));
        b.appendChild(UI.el("div", "tarot-rd-eff", UI.t("tarotBookSeen", { d: e.first.split("-").reverse().join("/"), u: e.up, r: e.rev })));
        if (R.up) b.appendChild(UI.el("div", "tarot-rd-text", R.up));
        if (R.rev) b.appendChild(UI.el("div", "tarot-rd-text", R.rev));
        UI.modal({ title: c.name, body: b, className: "modal-tarot-card", dismissable: true, buttons: [{ label: UI.t("btnClose"), cls: "btn-pink" }] });
      });
      grid.appendChild(cell);
    });
    body.appendChild(grid);
    UI.modal({ title: UI.t("tarotBookTitle"), body, className: "modal-tarot-book", dismissable: true, buttons: [{ label: UI.t("btnClose"), cls: "btn-pink" }] });
  };

  // ---------------- Sổ khách quen ----------------
  // Cấp cao nhất đã tới (Vòng mới+ quay về Mùa 1 nhưng truyện đã mở vẫn đọc được)
  Fun.maxLevel = function () {
    const S = BT.Save.state;
    let lv = this.level();
    if ((S.ng || 0) > 0) lv = Math.max(lv, CONFIG.seasons[CONFIG.seasons.length - 1].majorDays.slice(-1)[0]);
    CONFIG.seasons.forEach((se) => {
      const st = se.id === (S.season || 1) ? S.ms : (S.msBySeason || {})[se.id];
      if (st && st.cleared > 0) lv = Math.max(lv, BT.MS.get(Math.min(st.cleared, BT.MS.count(se.id)), se.id).level);
      if (se.id > 1 && S["s" + se.id] && S["s" + se.id].started) lv = Math.max(lv, se.majorDays[0]);
    });
    return lv;
  };
  Fun.openRegulars = function () {
    const S = BT.Save.state;
    const lv = this.maxLevel();
    const body = UI.el("div", "rg-book");
    Object.keys(CONFIG.regulars).forEach((id) => {
      const def = CONFIG.regulars[id];
      if (def.startDay > lv) return;
      const avail = def.chapters.filter((c) => (c.fromLevel || 0) <= lv);
      const done = S.regularCustomers[id] || 0;
      const g = UI.el("div", "rg-group");
      const head = UI.el("div", "rg-head");
      head.appendChild(UI.icon(def.doodle || def.avatar));
      head.appendChild(UI.el("b", "rg-name", def.name));
      head.appendChild(UI.el("span", "rg-count", Math.min(done, avail.length) + "/" + avail.length));
      if (done > 0 && done >= avail.length) head.appendChild(UI.el("span", "rg-loyal", UI.t("rgLoyal")));
      g.appendChild(head);
      avail.forEach((c, i) => {
        const row = UI.el("div", "rg-ch " + (i < done ? "solved" : "locked"));
        row.appendChild(UI.el("div", "rg-ch-title", UI.t("rgChapter", { n: i + 1 })));
        row.appendChild(UI.el("div", "rg-ch-text", i < done ? UI.fmt(c.text) : "🔒 " + UI.t("rgLocked")));
        g.appendChild(row);
      });
      body.appendChild(g);
    });
    UI.modal({ title: UI.t("rgTitle"), body, className: "modal-regulars", dismissable: true, buttons: [{ label: UI.t("btnClose"), cls: "btn-pink" }] });
  };

  // ---------------- Sổ sách tiệm ----------------
  Fun.trimLedger = function () {
    const L = BT.Save.state.ledger;
    while (L.shifts.length > CONFIG.ledger.keep) L.shifts.shift();
  };
  Fun.addLedgerShift = function (rec) {
    const L = BT.Save.state.ledger;
    L.shifts.push(Object.assign({ d: today() }, rec));
    this.trimLedger();
  };
  Fun.openLedger = function () {
    const L = BT.Save.state.ledger;
    const body = UI.el("div", "ledger");
    // Biểu đồ cột: thu nhập 10 ca gần nhất, vạch mục tiêu
    body.appendChild(UI.el("div", "lg-h", UI.t("lgIncome")));
    const last = L.shifts.slice(-CONFIG.ledger.show);
    const chart = UI.el("div", "lg-chart");
    const max = Math.max(1, ...last.map((x) => Math.max(x.inc, x.tgt || 0)));
    for (let i = 0; i < CONFIG.ledger.show; i++) {
      const x = last[i - (CONFIG.ledger.show - last.length)];
      const col = UI.el("div", "lg-col");
      const bar = UI.el("div", "lg-bar" + (x ? (x.tgt && x.inc >= x.tgt ? " pass" : x.tgt ? " fail" : " free") : " empty"));
      bar.style.height = x ? Math.max(3, Math.round(x.inc / max * 100)) + "%" : "3%";
      if (x) bar.title = x.t + ": " + UI.money(x.inc) + (x.tgt ? " / " + UI.money(x.tgt) : "");
      col.appendChild(bar);
      if (x && x.tgt) { const t = UI.el("div", "lg-tgt"); t.style.bottom = Math.round(x.tgt / max * 100) + "%"; col.appendChild(t); }
      chart.appendChild(col);
    }
    body.appendChild(chart);
    if (!last.length) body.appendChild(UI.el("div", "gy-empty", UI.t("lgEmpty")));
    else {
      const avg = Math.round(last.reduce((a, x) => a + x.inc, 0) / last.length);
      const pass = last.filter((x) => x.tgt && x.inc >= x.tgt).length;
      body.appendChild(UI.el("div", "lg-sum", UI.t("lgSum", { n: last.length, a: UI.money(avg), p: pass })));
    }
    // Món bán chạy
    body.appendChild(UI.el("div", "lg-h", UI.t("lgTop")));
    const top = Object.keys(L.dishes).filter((id) => CONFIG.recipes.some((r) => r.id === id)).sort((a, b) => L.dishes[b] - L.dishes[a]).slice(0, 5);
    if (!top.length) body.appendChild(UI.el("div", "gy-empty", UI.t("lgEmpty")));
    top.forEach((id, i) => { const r = UI.recipe(id); body.appendChild(UI.el("div", "lg-row", (i + 1) + ". " + r.emoji + " " + r.name + " · " + UI.t("lgSold", { n: L.dishes[id] }))); });
    // Quầy hay làm sai
    body.appendChild(UI.el("div", "lg-h", UI.t("lgWrong")));
    const zs = Object.keys(L.wrongs).filter((z) => L.wrongs[z] > 0).sort((a, b) => L.wrongs[b] - L.wrongs[a]);
    if (!zs.length) body.appendChild(UI.el("div", "gy-empty", UI.t("lgNoWrong")));
    zs.slice(0, 3).forEach((z) => { const zone = CONFIG.zones.find((x) => x.id === z); body.appendChild(UI.el("div", "lg-row", (zone ? zone.icon + " " + zone.name : z) + " · " + UI.t("lgWrongN", { n: L.wrongs[z] }))); });
    if (zs.length) { const zone = CONFIG.zones.find((x) => x.id === zs[0]); body.appendChild(UI.el("div", "info-note", UI.t("lgTip", { z: zone ? zone.name : zs[0] }))); }
    UI.modal({ title: UI.t("lgTitle"), body, className: "modal-ledger", dismissable: true, buttons: [{ label: UI.t("btnClose"), cls: "btn-pink" }] });
  };

  // ---------------- Hộp góp ý ----------------
  // Bống ghi cảm nhận ngay trong game (kèm mùa/mốc lúc viết) rồi gửi anh Hiếu qua bảng Chia sẻ.
  // Lưu trong save nên cũng đi theo file sao lưu.
  Fun.feedbackCtx = function () {
    const S = BT.Save.state;
    return UI.t("fbCtx", { s: S.season || 1, n: (S.ms && S.ms.index) || 1 });
  };
  Fun.addFeedback = function (kind, text) {
    const S = BT.Save.state;
    const t = String(text || "").trim().slice(0, CONFIG.feedback.maxLen);
    if (!t) return null;
    const d = new Date();
    const at = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const item = { at, kind: CONFIG.feedback.kinds.some((k) => k.id === kind) ? kind : CONFIG.feedback.kinds[0].id, text: t, ctx: this.feedbackCtx() };
    S.feedback.push(item);
    while (S.feedback.length > CONFIG.feedback.max) S.feedback.shift();
    BT.Save.persist();
    return item;
  };
  Fun.feedbackText = function () {
    const kind = (id) => (CONFIG.feedback.kinds.find((k) => k.id === id) || {}).label || "";
    return UI.t("fbShareHead") + "\n\n" + BT.Save.state.feedback.map((f) => "• [" + f.at + " · " + f.ctx + "] " + kind(f.kind) + "\n  " + f.text).join("\n\n");
  };
  Fun.sendFeedback = async function () {
    const text = this.feedbackText();
    try {
      if (navigator.share) { await navigator.share({ title: UI.t("fbTitle"), text }); return true; }
    } catch (e) {
      if (e && e.name === "AbortError") return false;
    }
    try { await navigator.clipboard.writeText(text); UI.toast(UI.t("fbCopied"), 2600); return true; } catch (e) { /* bỏ qua */ }
    UI.toast(UI.t("fbNoShare"), 3000);
    return false;
  };
  Fun.openFeedback = function () {
    const S = BT.Save.state;
    const body = UI.el("div", "feedback");
    body.appendChild(UI.el("div", "info-note", UI.t("fbIntro")));
    let kind = CONFIG.feedback.kinds[0].id;
    const kinds = UI.el("div", "gy-kinds");
    CONFIG.feedback.kinds.forEach((k) => {
      const b = UI.button(k.label, "btn-white small gy-kind" + (k.id === kind ? " on" : ""), () => {
        kind = k.id; kinds.querySelectorAll(".gy-kind").forEach((x) => x.classList.toggle("on", x === b));
      });
      b.dataset.k = k.id;
      kinds.appendChild(b);
    });
    body.appendChild(kinds);
    const ta = document.createElement("textarea");
    ta.className = "gy-text";
    ta.maxLength = CONFIG.feedback.maxLen;
    ta.rows = 3;
    ta.placeholder = UI.t("fbPlaceholder");
    body.appendChild(ta);
    const save = UI.button(UI.t("fbSave"), "btn-pink small gy-save", () => {
      if (!this.addFeedback(kind, ta.value)) return;
      ta.value = "";
      save.disabled = true;
      BT.Audio.play("coin");
      UI.toast(UI.t("fbSaved"), 2000);
      draw();
    });
    save.disabled = true;
    ta.addEventListener("input", () => { save.disabled = !ta.value.trim(); });
    body.appendChild(save);
    const list = UI.el("div", "gy-list");
    body.appendChild(list);
    const send = UI.button(UI.t("fbSend"), "btn-purple small gy-send", () => this.sendFeedback());
    body.appendChild(send);
    const draw = () => {
      list.innerHTML = "";
      send.style.display = S.feedback.length ? "" : "none";
      if (!S.feedback.length) { list.appendChild(UI.el("div", "gy-empty", UI.t("fbEmpty"))); return; }
      S.feedback.slice().reverse().forEach((f) => {
        const row = UI.el("div", "gy-item");
        const k = CONFIG.feedback.kinds.find((x) => x.id === f.kind);
        row.appendChild(UI.el("div", "gy-meta", (k ? k.label + " · " : "") + f.at + " · " + f.ctx));
        row.appendChild(UI.el("div", "gy-line", f.text));
        const del = UI.button("✕", "gy-del", () => {
          const i = S.feedback.indexOf(f);
          if (i >= 0) S.feedback.splice(i, 1);
          BT.Save.persist();
          draw();
        });
        del.setAttribute("aria-label", UI.t("fbDelete"));
        row.appendChild(del);
        list.appendChild(row);
      });
    };
    draw();
    UI.modal({ title: UI.t("fbTitle"), body, className: "modal-feedback", dismissable: true, buttons: [{ label: UI.t("btnClose"), cls: "btn-white" }] });
  };

  BT.Fun = Fun;
})();
