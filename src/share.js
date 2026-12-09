// share.js — Ảnh tổng kết ca (1080×1080) vẽ bằng canvas ngay trên máy, gửi qua bảng Chia sẻ hoặc tải về.
window.BT = window.BT || { Screens: {} };

(function () {
  const W = 1080;
  const C = { bg: "#FFF6EC", pink: "#FF5C8A", pinkL: "#FFD6E2", brown: "#5D4037", gold: "#FFB300", grey: "#8D8580", white: "#FFFFFF" };
  const FONT = "'Baloo 2', 'Nunito', system-ui, sans-serif";
  const today = () => { const d = new Date(); return [d.getDate(), d.getMonth() + 1, d.getFullYear()].map((x) => String(x).padStart(2, "0")).join("/"); };
  // Bỏ emoji (canvas không có hình doodle) và khoảng trắng thừa
  const plain = (t) => String(t || "").replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}️]/gu, "").replace(/\s+/g, " ").trim();

  // Viết chữ vừa khung: thu nhỏ cỡ chữ tới min, vẫn dài thì cắt "…"
  function fitText(x, text, cx, y, maxW, size, min, weight, color) {
    let s = size;
    x.fillStyle = color;
    x.textAlign = "center";
    x.textBaseline = "middle";
    for (; s > min; s -= 2) { x.font = weight + " " + s + "px " + FONT; if (x.measureText(text).width <= maxW) break; }
    x.font = weight + " " + s + "px " + FONT;
    let t = text;
    while (t.length > 1 && x.measureText(t).width > maxW) t = t.slice(0, -2) + "…";
    x.fillText(t, cx, y);
  }

  function roundRect(x, l, t, w, h, r) {
    x.beginPath();
    x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r);
    x.closePath();
  }

  // Hình doodle (SVG) → Image; các nét chuẩn (.o/.l) cần style riêng khi vẽ ngoài trang
  function doodle(id) {
    const svg = (window.DOODLES || {})[id];
    if (!svg) return Promise.resolve(null);
    const st = "<style>.o,.l{fill:none;stroke:#5D4037;stroke-width:2.6px;stroke-linejoin:round}.l{stroke-linecap:round}</style>";
    const src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">' + st + svg + "</svg>");
    return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  }

  const ShareCard = {
    async draw(s) {
      s = s || {};
      const cv = document.createElement("canvas");
      cv.width = W; cv.height = W;
      const x = cv.getContext("2d");
      const P = window.PERSONAL || {};
      // nền + viền hồng
      x.fillStyle = C.bg; x.fillRect(0, 0, W, W);
      x.lineWidth = 18; x.strokeStyle = C.pink; roundRect(x, 30, 30, W - 60, W - 60, 48); x.stroke();
      // tên tiệm
      fitText(x, plain(P.shopName || "Bống tráng"), W / 2, 130, 860, 96, 48, "800", C.pink);
      fitText(x, plain(s.title || ""), W / 2, 225, 900, 54, 28, "700", C.brown);
      // bà chủ
      const img = await doodle("owner");
      if (img) x.drawImage(img, W / 2 - 105, 268, 210, 210);
      // sao
      if (!s.endless) {
        const st = Math.max(0, Math.min(3, s.stars || 0));
        fitText(x, "★".repeat(st) + "☆".repeat(3 - st), W / 2, 560, 600, 90, 40, "800", C.gold);
      }
      // ô số liệu
      roundRect(x, 110, 620, W - 220, 300, 36); x.fillStyle = C.white; x.fill();
      x.lineWidth = 6; x.strokeStyle = C.pinkL; x.stroke();
      const money = (v) => (BT.UI && BT.UI.money ? BT.UI.money(Math.round(v || 0)) : Math.round(v || 0) + "k");
      const income = s.income !== undefined ? s.income : (s.revenue || 0) + (s.tips || 0);
      const line1 = s.endless || !s.target ? T("shareIncome", { x: money(income) }) : T("shareIncomeTarget", { x: money(income), t: money(s.target) });
      fitText(x, line1, W / 2, 680, 780, 54, 28, "800", C.brown);
      const served = s.served !== undefined ? s.served : s.total;
      fitText(x, T("shareServed", { n: served || 0 }), W / 2, 760, 780, 46, 26, "700", C.brown);
      const r = s.topDish && BT.UI && BT.UI.recipe ? BT.UI.recipe(s.topDish) : null;
      if (r) fitText(x, T("shareTop", { d: plain(r.name) }), W / 2, 840, 780, 42, 24, "700", C.pink);
      // ngày
      fitText(x, today(), W / 2, 980, 600, 38, 24, "700", C.grey);
      return cv;
    },

    // Vẽ sẵn ảnh (gọi khi mở Tổng kết): Safari chỉ mở bảng Chia sẻ ngay trong lượt chạm, không chờ vẽ được
    prepare(s) {
      const job = { s, file: null, blob: null };
      job.ready = this.draw(s).then((cv) => new Promise((res) => cv.toBlob(res, "image/png"))).then((blob) => {
        job.blob = blob;
        const name = "bong-trang-" + Date.now() + ".png";
        job.name = name;
        job.file = blob && typeof File !== "undefined" ? new File([blob], name, { type: "image/png" }) : null;
        return job;
      }).catch(() => job);
      this.cache = job;
      return job.ready;
    },

    // "shared" | "downloaded" | "cancelled"
    async share(s) {
      // Ảnh đã vẽ sẵn → gọi bảng Chia sẻ ngay (trước mọi await) để còn trong lượt chạm
      let job = this.cache && this.cache.s === s && this.cache.file ? this.cache : null;
      let pending = null;
      if (job && navigator.share && navigator.canShare && navigator.canShare({ files: [job.file] })) pending = navigator.share({ files: [job.file], title: T("shareTitle") });
      if (!job) { job = await this.prepare(s); }
      const blob = job.blob;
      const name = job.name || "bong-trang-" + Date.now() + ".png";
      const file = job.file;
      try {
        if (!pending && file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) pending = navigator.share({ files: [file], title: T("shareTitle") });
        if (pending) { await pending; return "shared"; }
      } catch (e) {
        if (e && (e.name === "AbortError" || e.name === "InvalidStateError")) return "cancelled";
      }
      if (!blob) throw new Error("blob");   // không tạo được ảnh (thiếu bộ nhớ…): báo lỗi, không lưu file rỗng
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 40000);   // Safari/Firefox có thể còn đang đọc file
      return "downloaded";
    }
  };
  const T = (k, v) => (BT.UI && BT.UI.t ? BT.UI.t(k, v) : k);

  BT.ShareCard = ShareCard;
})();
