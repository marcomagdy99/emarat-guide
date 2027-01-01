// ============================================================
// استكمال آخر 5 ميزات Frontend (extras2.js)
// 1. أفكار لشقتك + هل يدخل الأثاث؟ (مخطط 2D تفاعلي)
// 2. اشترِ مع جيرانك (الشراء الجماعي)
// 3. شارك الدليل مع جيرانك + طباعة ملصق
// 4. أنيميشن "شغّل اليوم كله" لحساب الشمس
// 5. تطوير ردود وتصنيفات كلام السكان
// ============================================================

const EXTRAS2_KEYS = {
  furniture: "emarat_furniture_plan",
  groupBuy: "emarat_group_buy",
  groupBuyJoined: "emarat_group_buy_joined",
  pendingPros: "emarat_pending_pros",
  postReplies: "emarat_post_replies"
};

let pendingPros = loadJSON(EXTRAS2_KEYS.pendingPros, []);
let postReplies = loadJSON(EXTRAS2_KEYS.postReplies, {});
let activePostTopic = "الكل";
const POST_TOPICS = ["الكل", "مواصلات", "مرافق وخدمات", "استلام وتشطيب", "مفقودات", "طرق"];

// المقاسات الحقيقية لشقة 90م² من المخطط المعماري المرفق
const FIT_ROOMS = {
  living: { name: "الريسبشن / المعيشة", w: 338, h: 298 },
  dining: { name: "منطقة السفرة", w: 270, h: 310 },
  master: { name: "غرفة النوم الرئيسية", w: 397, h: 373 },
  bed2: { name: "غرفة نوم 2", w: 338, h: 311 },
  bed3: { name: "غرفة نوم 3", w: 338, h: 310 },
  kitchen: { name: "المطبخ", w: 297, h: 210 },
  bath: { name: "الحمام", w: 258, h: 173 },
  balcony: { name: "البلكونة", w: 288, h: 125 }
};

const READY_DESIGNS = {
  master: [
    { name: "سرير كبير", w: 180, h: 200, x: 110, y: 20 },
    { name: "دولاب", w: 220, h: 60, x: 90, y: 295 },
    { name: "كومود", w: 50, h: 45, x: 52, y: 28 },
    { name: "كومود", w: 50, h: 45, x: 298, y: 28 },
    { name: "تسريحة", w: 110, h: 45, x: 265, y: 150 }
  ],
  bed2: [
    { name: "سرير 1", w: 100, h: 190, x: 16, y: 20 },
    { name: "سرير 2", w: 100, h: 190, x: 220, y: 20 },
    { name: "دولاب", w: 160, h: 55, x: 90, y: 242 },
    { name: "مكتب", w: 90, h: 50, x: 124, y: 24 }
  ],
  bed3: [
    { name: "سرير 1", w: 100, h: 190, x: 16, y: 20 },
    { name: "سرير 2", w: 100, h: 190, x: 220, y: 20 },
    { name: "دولاب", w: 160, h: 55, x: 90, y: 240 }
  ],
  living: [
    { name: "كنبة ركنة", w: 220, h: 90, x: 60, y: 186 },
    { name: "ترابيزة", w: 100, h: 60, x: 120, y: 106 },
    { name: "وحدة TV", w: 160, h: 42, x: 90, y: 14 }
  ],
  dining: [
    { name: "سفرة 6 كراسي", w: 180, h: 90, x: 45, y: 110 },
    { name: "بوفيه", w: 140, h: 45, x: 65, y: 18 }
  ],
  kitchen: [
    { name: "بوتاجاز", w: 70, h: 60, x: 16, y: 16 },
    { name: "حوض + رخامة", w: 130, h: 60, x: 96, y: 16 },
    { name: "ثلاجة", w: 70, h: 70, x: 212, y: 124 },
    { name: "غسالة", w: 60, h: 60, x: 16, y: 132 }
  ],
  bath: [
    { name: "بانيو / شاور", w: 110, h: 80, x: 12, y: 12 },
    { name: "حوض", w: 65, h: 45, x: 175, y: 18 },
    { name: "تواليت", w: 50, h: 68, x: 182, y: 90 }
  ],
  balcony: [
    { name: "ترابيزة صغيرة", w: 70, h: 70, x: 110, y: 26 },
    { name: "كرسي 1", w: 52, h: 52, x: 38, y: 36 },
    { name: "كرسي 2", w: 52, h: 52, x: 198, y: 36 }
  ]
};

const FURNITURE_PRESETS = [
  { name: "سرير كبير", w: 180, h: 200 },
  { name: "سرير مفرد", w: 100, h: 190 },
  { name: "دولاب", w: 200, h: 60 },
  { name: "كنبة 3 مقاعد", w: 220, h: 90 },
  { name: "ترابيزة سفرة", w: 160, h: 90 },
  { name: "مكتب", w: 120, h: 60 },
  { name: "ثلاجة", w: 70, h: 70 },
  { name: "غسالة", w: 60, h: 60 }
];

const DEFAULT_GROUP_BUY = [
  { id: "gb1", name: "تكييفات (شراء جماعي بخصم)", target: 20, count: 0 },
  { id: "gb2", name: "مطابخ جاهزة / ألوميتال", target: 15, count: 0 },
  { id: "gb3", name: "سخانات غاز / كهرباء", target: 15, count: 0 },
  { id: "gb4", name: "فلاتر مياه", target: 20, count: 0 },
  { id: "gb5", name: "أبواب مصفحة / كوالين أمان", target: 15, count: 0 }
];

let furniturePlan = loadJSON(EXTRAS2_KEYS.furniture, {});
let groupBuyItems = loadJSON(EXTRAS2_KEYS.groupBuy, DEFAULT_GROUP_BUY);
let groupBuyJoined = loadJSON(EXTRAS2_KEYS.groupBuyJoined, {});
let activeFitRoom = "master";
let selectedPieceIdx = -1;
let fit3dMode = false;
let fitRotX = 56;
let fitRotZ = -24;

// ============================================================
// 1. أفكار لشقتك + هل يدخل الأثاث؟
// ============================================================
function openFurnitureTool() {
  const r = FIT_ROOMS[activeFitRoom];
  if (!furniturePlan[activeFitRoom]) furniturePlan[activeFitRoom] = [];
  const pieces = furniturePlan[activeFitRoom];

  const roomOpts = Object.keys(FIT_ROOMS)
    .map((k) => `<option value="${k}"${k === activeFitRoom ? " selected" : ""}>${FIT_ROOMS[k].name} (${FIT_ROOMS[k].w}×${FIT_ROOMS[k].h} سم)</option>`)
    .join("");

  const presetBtns = FURNITURE_PRESETS.map(
    (p, i) => `<button class="mini-btn" data-fp-add="${i}">+ ${p.name}</button>`
  ).join("");

  const scale = 0.58;
  const svgW = Math.round(r.w * scale);
  const svgH = Math.round(r.h * scale);

  const rectsHtml = pieces
    .map((pc, i) => {
      const fits = pc.x >= 0 && pc.y >= 0 && pc.x + pc.w <= r.w && pc.y + pc.h <= r.h;
      const fill = i === selectedPieceIdx ? "#facc15" : fits ? "#bbf7d0" : "#fecaca";
      const stroke = i === selectedPieceIdx ? "#0f172a" : fits ? "#166534" : "#dc2626";
      return `
        <g data-fp-idx="${i}" style="cursor:pointer;">
          <rect x="${pc.x * scale}" y="${pc.y * scale}" width="${pc.w * scale}" height="${pc.h * scale}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1.5" />
          <text x="${(pc.x + pc.w / 2) * scale}" y="${(pc.y + pc.h / 2) * scale + 4}" text-anchor="middle" style="font-family:Cairo,sans-serif;font-size:10px;font-weight:700;fill:#0f172a;pointer-events:none;">${pc.name}</text>
        </g>`;
    })
    .join("");

  const selControls =
    selectedPieceIdx >= 0 && pieces[selectedPieceIdx]
      ? `
      <div class="tool-summary-bar" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;">
        <span><strong>${pieces[selectedPieceIdx].name}</strong> (${pieces[selectedPieceIdx].w}×${pieces[selectedPieceIdx].h} سم)</span>
        <button class="mini-btn" id="fp-move-left">←</button>
        <button class="mini-btn" id="fp-move-right">→</button>
        <button class="mini-btn" id="fp-move-up">↑</button>
        <button class="mini-btn" id="fp-move-down">↓</button>
        <button class="mini-btn ok" id="fp-rotate">🔄 لفّها</button>
        <button class="mini-btn bad" id="fp-delete">🗑 حذف</button>
      </div>`
      : `<div class="hint" style="text-align:center;">اضغط على أي قطعة فوق لتحريكها أو لفّها أو حذفها.</div>`;

  const stageHtml = fit3dMode
    ? `
      <div class="fit-3d-stage" id="fit-3d-stage">
        <div class="fit-3d-room" id="fit-3d-room" style="width:${svgW}px;height:${svgH}px;transform:rotateX(${fitRotX}deg) rotateZ(${fitRotZ}deg);">
          <div class="fit-3d-wall-back">${r.name} • ${(r.w / 100).toFixed(2)}×${(r.h / 100).toFixed(2)} م</div>
          <div class="fit-3d-wall-side"></div>
          ${pieces
            .map((pc, i) => {
              const fits = pc.x >= 0 && pc.y >= 0 && pc.x + pc.w <= r.w && pc.y + pc.h <= r.h;
              const cls = `fit-3d-piece${i === selectedPieceIdx ? " selected" : ""}${!fits ? " out" : ""}`;
              return `<div class="${cls}" data-fp-idx="${i}" style="left:${pc.x * scale}px;top:${pc.y * scale}px;width:${pc.w * scale}px;height:${pc.h * scale}px;">${pc.name}</div>`;
            })
            .join("")}
        </div>
      </div>
      <div class="preset-row" style="margin-top:0;">
        <button class="preset-btn" data-f3d="56,-24">منظور 3D</button>
        <button class="preset-btn" data-f3d="0,0">من فوق</button>
        <button class="preset-btn" data-f3d="68,0">من الأمام</button>
      </div>`
    : `
      <div class="fit-stage">
        <svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" style="background:#fff;border:2px solid #166534;border-radius:8px;max-width:100%;height:auto;">
          ${rectsHtml}
        </svg>
      </div>`;

  openToolModal(
    "🛋️ أفكار لشقتك — هل يدخل الأثاث؟",
    `
      <div style="display:flex;gap:6px;align-items:center;">
        <select id="fp-room-select" class="tool-input" style="flex:1;">${roomOpts}</select>
        <button class="secondary-btn" id="fp-ready-design" style="white-space:nowrap;">✨ تصميم جاهز</button>
        <button class="${fit3dMode ? "primary-btn" : "secondary-btn"}" id="fp-toggle-3d" style="white-space:nowrap;">${fit3dMode ? "📐 2D" : "🧊 3D"}</button>
      </div>
      ${stageHtml}
      ${selControls}
      <div class="chip-list">${presetBtns}</div>
      <form id="fp-custom-form" class="tool-btn-row" style="grid-template-columns:1.4fr 1fr 1fr auto;gap:5px;margin-top:4px;">
        <input type="text" id="fp-cname" placeholder="اسم القطعة" class="cost-input" style="width:100%;" required />
        <input type="number" id="fp-cw" placeholder="عرض سم" min="20" max="450" class="cost-input" style="width:100%;" required />
        <input type="number" id="fp-ch" placeholder="عمق سم" min="20" max="450" class="cost-input" style="width:100%;" required />
        <button type="submit" class="primary-btn" style="padding:4px 10px;">+</button>
      </form>
      <button class="danger-btn" id="fp-clear" style="width:100%;">امسح كل القطع من هذه الغرفة</button>
    `
  );

  const body = document.getElementById("tool-modal-body");
  document.getElementById("fp-room-select").addEventListener("change", (e) => {
    activeFitRoom = e.target.value;
    selectedPieceIdx = -1;
    openFurnitureTool();
  });

  document.getElementById("fp-toggle-3d").addEventListener("click", () => {
    fit3dMode = !fit3dMode;
    openFurnitureTool();
  });

  document.getElementById("fp-ready-design").addEventListener("click", () => {
    const preset = READY_DESIGNS[activeFitRoom] || [];
    furniturePlan[activeFitRoom] = preset.map((p) => ({ ...p }));
    selectedPieceIdx = -1;
    fit3dMode = true;
    saveJSON(EXTRAS2_KEYS.furniture, furniturePlan);
    openFurnitureTool();
    showToast("تم تطبيق تصميم 3D جاهز للغرفة");
  });

  if (fit3dMode) {
    const st = document.getElementById("fit-3d-stage");
    const rm = document.getElementById("fit-3d-room");
    let drag = false;
    let sx = 0;
    let sy = 0;
    st.addEventListener("pointerdown", (e) => {
      if (e.target.closest("[data-fp-idx]")) return;
      drag = true;
      sx = e.clientX;
      sy = e.clientY;
    });
    window.addEventListener("pointermove", (e) => {
      if (!drag || !rm) return;
      fitRotZ = fitRotZ + (e.clientX - sx) * 0.5;
      fitRotX = Math.max(0, Math.min(78, fitRotX - (e.clientY - sy) * 0.4));
      sx = e.clientX;
      sy = e.clientY;
      rm.style.transform = `rotateX(${fitRotX}deg) rotateZ(${fitRotZ}deg)`;
    });
    window.addEventListener("pointerup", () => {
      drag = false;
    });
    body.querySelectorAll("[data-f3d]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [rx, rz] = btn.dataset.f3d.split(",").map(Number);
        fitRotX = rx;
        fitRotZ = rz;
        if (rm) rm.style.transform = `rotateX(${fitRotX}deg) rotateZ(${fitRotZ}deg)`;
      });
    });
  }

  body.querySelectorAll("[data-fp-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = FURNITURE_PRESETS[Number(btn.dataset.fpAdd)];
      furniturePlan[activeFitRoom].push({ name: p.name, w: p.w, h: p.h, x: 15, y: 15 });
      selectedPieceIdx = furniturePlan[activeFitRoom].length - 1;
      saveJSON(EXTRAS2_KEYS.furniture, furniturePlan);
      openFurnitureTool();
    });
  });

  body.querySelectorAll("[data-fp-idx]").forEach((g) => {
    g.addEventListener("click", () => {
      selectedPieceIdx = Number(g.getAttribute("data-fp-idx"));
      openFurnitureTool();
    });
  });

  const move = (dx, dy) => {
    const pc = furniturePlan[activeFitRoom][selectedPieceIdx];
    if (!pc) return;
    pc.x += dx;
    pc.y += dy;
    saveJSON(EXTRAS2_KEYS.furniture, furniturePlan);
    openFurnitureTool();
  };
  document.getElementById("fp-move-left")?.addEventListener("click", () => move(-20, 0));
  document.getElementById("fp-move-right")?.addEventListener("click", () => move(20, 0));
  document.getElementById("fp-move-up")?.addEventListener("click", () => move(0, -20));
  document.getElementById("fp-move-down")?.addEventListener("click", () => move(0, 20));
  document.getElementById("fp-rotate")?.addEventListener("click", () => {
    const pc = furniturePlan[activeFitRoom][selectedPieceIdx];
    if (!pc) return;
    const tmp = pc.w;
    pc.w = pc.h;
    pc.h = tmp;
    saveJSON(EXTRAS2_KEYS.furniture, furniturePlan);
    openFurnitureTool();
  });
  document.getElementById("fp-delete")?.addEventListener("click", () => {
    furniturePlan[activeFitRoom].splice(selectedPieceIdx, 1);
    selectedPieceIdx = -1;
    saveJSON(EXTRAS2_KEYS.furniture, furniturePlan);
    openFurnitureTool();
  });
  document.getElementById("fp-clear").addEventListener("click", () => {
    furniturePlan[activeFitRoom] = [];
    selectedPieceIdx = -1;
    saveJSON(EXTRAS2_KEYS.furniture, furniturePlan);
    openFurnitureTool();
  });
  document.getElementById("fp-custom-form").addEventListener("submit", (e) => {
    e.preventDefault();
    furniturePlan[activeFitRoom].push({
      name: document.getElementById("fp-cname").value.trim(),
      w: Number(document.getElementById("fp-cw").value),
      h: Number(document.getElementById("fp-ch").value),
      x: 10,
      y: 10
    });
    selectedPieceIdx = furniturePlan[activeFitRoom].length - 1;
    saveJSON(EXTRAS2_KEYS.furniture, furniturePlan);
    openFurnitureTool();
  });
}

// ============================================================
// 2. اشترِ مع جيرانك (الشراء الجماعي)
// ============================================================
function openGroupBuyTool() {
  const rows = groupBuyItems
    .map((item) => {
      const joined = Boolean(groupBuyJoined[item.id]);
      const pct = Math.min(100, Math.round((item.count / item.target) * 100));
      return `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div class="item-title">${item.name}</div>
            <button class="${joined ? "primary-btn" : "secondary-btn"}" style="padding:5px 10px;font-size:11px;" data-gb-toggle="${item.id}">
              ${joined ? "✓ مسجّل" : "+ أنا محتاج"}
            </button>
          </div>
          <div class="item-meta">${item.count} / ${item.target} جار مسجّل</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>`;
    })
    .join("");

  openToolModal(
    "🤝 اشترِ مع جيرانك (شراء جماعي)",
    `
      <div class="hint">كل ما يزيد عدد الجيران في نفس الطلب، تقدروا تجيبوا سعر وخصم أفضل.</div>
      <div class="stack-list">${rows}</div>
      <form id="gb-add-form" class="form-card" style="margin-top:6px;">
        <input type="text" id="gb-new-name" placeholder="اقترح منتج أو خدمة أخرى للشراء الجماعي…" required />
        <button type="submit" class="primary-btn">إضافة اقتراح</button>
      </form>
    `
  );

  document.getElementById("tool-modal-body").querySelectorAll("[data-gb-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.gbToggle;
      const item = groupBuyItems.find((x) => x.id === id);
      if (!item) return;
      if (groupBuyJoined[id]) {
        delete groupBuyJoined[id];
        item.count = Math.max(0, item.count - 1);
      } else {
        groupBuyJoined[id] = true;
        item.count += 1;
      }
      saveJSON(EXTRAS2_KEYS.groupBuy, groupBuyItems);
      saveJSON(EXTRAS2_KEYS.groupBuyJoined, groupBuyJoined);
      openGroupBuyTool();
    });
  });

  document.getElementById("gb-add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("gb-new-name").value.trim();
    if (!name) return;
    const id = "gb" + Date.now();
    groupBuyItems.push({ id, name, target: 15, count: 1 });
    groupBuyJoined[id] = true;
    saveJSON(EXTRAS2_KEYS.groupBuy, groupBuyItems);
    saveJSON(EXTRAS2_KEYS.groupBuyJoined, groupBuyJoined);
    openGroupBuyTool();
    showToast("تم إضافة اقتراحك");
  });
}

// ============================================================
// 3. شارك الدليل مع جيرانك + طباعة ملصق
// ============================================================
function openShareGuideTool() {
  const url = window.location.origin + window.location.pathname;
  const msg = `دليل سكان الغابة الشجرية (810 عمارة)\nخريطة 2D و3D، عنواني للدليفري، المواصلات، استلام الشقة، الفنيين، والطوارئ:\n${url}`;
  openToolModal(
    "📤 شارك الدليل مع جيرانك",
    `
      <div class="card" style="text-align:center;border:2px dashed #166534;">
        <h3 style="color:#166534;margin-bottom:4px;">دليل سكان الغابة الشجرية</h3>
        <div class="hint">حدائق أكتوبر • 810 عمارة • بدون حساب أو كلمة سر</div>
        <div style="margin-top:8px;font-weight:800;font-size:13px;direction:ltr;">${url}</div>
      </div>
      <div class="detail-actions">
        <button class="secondary-btn" id="sh-copy-btn">📋 نسخ الرابط</button>
        <a class="primary-btn" target="_blank" href="https://wa.me/?text=${encodeURIComponent(msg)}">إرسال واتساب</a>
      </div>
      <button class="secondary-btn" id="sh-print-btn" style="width:100%;">🖨️ طباعة الملصق للعمارة</button>
    `
  );
  document.getElementById("sh-copy-btn").addEventListener("click", () => {
    navigator.clipboard?.writeText(url);
    showToast("تم نسخ رابط الدليل");
  });
  document.getElementById("sh-print-btn").addEventListener("click", () => window.print());
}

// ============================================================
// 4. أنيميشن "شغّل اليوم كله" داخل تفاصيل العمارة
// ============================================================
let sunAnimTimer = null;

function injectSunPlayButton() {
  const slider = document.getElementById("sun-hour-slider");
  if (!slider || document.getElementById("sun-play-btn")) return;
  const btn = document.createElement("button");
  btn.id = "sun-play-btn";
  btn.type = "button";
  btn.className = "mini-btn ok";
  btn.textContent = "▶ شغّل اليوم";
  btn.style.whiteSpace = "nowrap";
  slider.parentElement.appendChild(btn);

  btn.addEventListener("click", () => {
    if (sunAnimTimer) {
      clearInterval(sunAnimTimer);
      sunAnimTimer = null;
      btn.textContent = "▶ شغّل اليوم";
      return;
    }
    btn.textContent = "⏸ إيقاف";
    sunAnimTimer = setInterval(() => {
      const s = document.getElementById("sun-hour-slider");
      if (!s) {
        clearInterval(sunAnimTimer);
        sunAnimTimer = null;
        return;
      }
      let next = Number(s.value) + 1;
      if (next > 18) next = 6;
      s.value = String(next);
      s.dispatchEvent(new Event("input"));
    }, 650);
  });
}

const _origOpenDetailForSun = openBuildingDetail;
openBuildingDetail = function (id) {
  if (sunAnimTimer) {
    clearInterval(sunAnimTimer);
    sunAnimTimer = null;
  }
  _origOpenDetailForSun(id);
  injectSunPlayButton();
};

// ربط الأزرار الجديدة
document.getElementById("open-furniture-btn")?.addEventListener("click", openFurnitureTool);
document.getElementById("open-groupbuy-btn")?.addEventListener("click", openGroupBuyTool);
document.getElementById("open-share-btn")?.addEventListener("click", openShareGuideTool);

// ============================================================
// 5. تطوير "ماذا يقول الجيران؟" (تصنيفات موضوعات + ردود)
// ============================================================
function enhancedRenderPosts() {
  const listEl = document.getElementById("posts-list");
  if (!listEl) return;

  let filterBar = document.getElementById("post-topic-filters");
  if (!filterBar) {
    filterBar = document.createElement("div");
    filterBar.id = "post-topic-filters";
    filterBar.className = "chip-list";
    listEl.parentElement.insertBefore(filterBar, listEl);
  }
  filterBar.innerHTML = POST_TOPICS.map(
    (t) => `<button class="mini-btn${activePostTopic === t ? " ok" : ""}" data-ptopic="${t}">${t}</button>`
  ).join("");
  filterBar.querySelectorAll("[data-ptopic]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activePostTopic = btn.dataset.ptopic;
      enhancedRenderPosts();
    });
  });

  const shown = posts.filter((p) => activePostTopic === "الكل" || (p.topic || "مرافق وخدمات") === activePostTopic);
  listEl.innerHTML =
    shown.length === 0
      ? `<div class="hint">لا توجد منشورات تحت تصنيف "${activePostTopic}" بعد.</div>`
      : shown
          .map((p) => {
            const topic = p.topic || "مرافق وخدمات";
            const replies = postReplies[p.id] || [];
            const repliesHtml = replies
              .map((r) => `<div style="border-top:1px dashed #e2e8f0;padding-top:5px;margin-top:5px;font-size:12px;"><strong>${r.author}:</strong> ${r.text}</div>`)
              .join("");
            return `
              <div class="card">
                <div class="item-meta"><strong>${p.author}</strong> • ${p.time} • <span class="badge badge-primary">${topic}</span></div>
                <div class="item-text">${p.text}</div>
                <div class="item-actions">
                  <button class="secondary-btn" data-like="${p.id}">👍 أعجبني (${p.likes})</button>
                  <button class="secondary-btn" data-reply-toggle="${p.id}">💬 رد (${replies.length})</button>
                </div>
                <div id="reply-box-${p.id}" class="hidden" style="margin-top:8px;">
                  ${repliesHtml}
                  <form data-reply-form="${p.id}" class="form-card" style="margin-top:6px;">
                    <input type="text" placeholder="اسمك" required />
                    <input type="text" placeholder="اكتب ردك…" required />
                    <button type="submit" class="primary-btn" style="padding:5px 10px;font-size:12px;">إرسال الرد</button>
                  </form>
                </div>
              </div>`;
          })
          .join("");

  listEl.querySelectorAll("[data-reply-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(`reply-box-${btn.dataset.replyToggle}`)?.classList.toggle("hidden");
    });
  });

  listEl.querySelectorAll("[data-reply-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const pid = form.getAttribute("data-reply-form");
      const inputs = form.querySelectorAll("input");
      if (!postReplies[pid]) postReplies[pid] = [];
      postReplies[pid].push({ author: inputs[0].value.trim(), text: inputs[1].value.trim() });
      saveJSON(EXTRAS2_KEYS.postReplies, postReplies);
      enhancedRenderPosts();
      document.getElementById(`reply-box-${pid}`)?.classList.remove("hidden");
      showToast("تم إضافة ردك");
    });
  });
}

// إضافة اختيار الموضوع عند نشر منشور جديد
const postForm = document.getElementById("post-form");
if (postForm && !document.getElementById("post-topic-select")) {
  const sel = document.createElement("select");
  sel.id = "post-topic-select";
  sel.innerHTML = POST_TOPICS.filter((t) => t !== "الكل").map((t) => `<option value="${t}">${t}</option>`).join("");
  postForm.insertBefore(sel, postForm.querySelector("button[type='submit']"));
}

const _origRenderPosts = renderPosts;
renderPosts = enhancedRenderPosts;
renderPosts();

// ============================================================
// 6. تسجيل فني / محل (سجّل نفسك أو رشّح فنيًا / عندي محل)
// ============================================================
let regType = "pro";

function openProShopRegister() {
  const bodyHtml =
    regType === "pro"
      ? `
      <form id="ps-reg-form" class="form-card">
        <input type="text" id="ps-name" placeholder="اسم الفني أو مقدم الخدمة" required />
        <input type="text" id="ps-job" placeholder="التخصص (سباك، كهربائي، مدرس، ممرض…)" required />
        <input type="tel" id="ps-phone" placeholder="رقم الموبايل / واتساب" required />
        <button type="submit" class="primary-btn">إرسال للمراجعة</button>
      </form>`
      : `
      <form id="ps-reg-form" class="form-card">
        <input type="text" id="ps-name" placeholder="اسم المحل أو الصيدلية" required />
        <input type="text" id="ps-job" placeholder="النشاط (سوبر ماركت، صيدلية، مطعم…)" required />
        <input type="tel" id="ps-phone" placeholder="رقم التليفون / التوصيل" required />
        <label style="font-size:12px;display:flex;align-items:center;gap:6px;"><input type="checkbox" id="ps-deliv" /> يوصّل للعمارات داخل المشروع</label>
        <button type="submit" class="primary-btn">إرسال للمراجعة</button>
      </form>`;

  openToolModal(
    "➕ سجّل نفسك أو رشّح فنيًا / محلًا",
    `
      <div class="check-btns" style="margin-bottom:6px;">
        <button class="mini-btn${regType === "pro" ? " ok" : ""}" data-pst="pro">فني أو خدمة</button>
        <button class="mini-btn${regType === "shop" ? " ok" : ""}" data-pst="shop">عندي محل</button>
      </div>
      ${bodyHtml}
      <div class="hint">يصل الطلب للوحة الإدارة للمراجعة قبل نشره للجيران.</div>
    `
  );

  document.getElementById("tool-modal-body").querySelectorAll("[data-pst]").forEach((btn) => {
    btn.addEventListener("click", () => {
      regType = btn.dataset.pst;
      openProShopRegister();
    });
  });

  document.getElementById("ps-reg-form").addEventListener("submit", (e) => {
    e.preventDefault();
    pendingPros.unshift({
      id: "pr" + Date.now(),
      type: regType === "pro" ? "فني/خدمة" : "محل",
      name: document.getElementById("ps-name").value.trim(),
      job: document.getElementById("ps-job").value.trim(),
      phone: document.getElementById("ps-phone").value.trim(),
      delivery: Boolean(document.getElementById("ps-deliv")?.checked),
      time: "الآن"
    });
    saveJSON(EXTRAS2_KEYS.pendingPros, pendingPros);
    closeToolModal();
    showToast("تم إرسال الطلب لمراجعة الإدارة");
  });
}

document.getElementById("open-register-pro-btn")?.addEventListener("click", openProShopRegister);
