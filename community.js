// ============================================================
// أقسام السكان والمجتمع (المجموعة 3)
// 1. المواصلات (جاي منين؟ + خطوط السير)
// 2. جروبات العمارات (810 عمارة + شريط التغطية)
// 3. حقك وواجبك (أسئلة شائعة قابلة للفتح والغلق)
// 4. المنطقة بتنوّر (وضع ليلي على الخريطة)
// ============================================================

const ORIGINS = [
  { name: "ميدان الحصري (6 أكتوبر)", route: "ميكروباص أو أتوبيس حدائق أكتوبر ← الطريق الشمالي ← المشروع" },
  { name: "ميدان الجيزة", route: "خطوط حدائق أكتوبر من الجيزة أو المترو + ميكروباص ← مدخل الغابة الشجرية" },
  { name: "رمسيس / وسط البلد", route: "أتوبيس إلى الحصري أو الجيزة ثم خط حدائق أكتوبر الداخلي" },
  { name: "ميدان التحرير", route: "الأتوبيس الترددي / محور 26 يوليو ← الحصري ← حدائق أكتوبر" },
  { name: "المهندسين", route: "ميكروباص محور 26 يوليو ← الحصري ← حدائق أكتوبر" },
  { name: "مدينة نصر", route: "الأتوبيس الترددي أو أتوبيس إلى الجيزة/الحصري ثم مواصلات حدائق أكتوبر" },
  { name: "الرماية / الهرم", route: "ميكروباص طريق الفيوم أو الواحات ← مدخل حدائق أكتوبر" }
];

const TRANSIT_LINES = [
  { code: "M22", name: "خط M22 (حدائق أكتوبر — الجيزة)", desc: "يمر بمحور حدائق أكتوبر الرئيسي ثم طريق الواحات وحتى الجيزة." },
  { code: "G1", name: "خط G1 (الحصري — حدائق أكتوبر)", desc: "يربط ميدان الحصري بالمناطق السكنية في حدائق أكتوبر." },
  { code: "G2", name: "خط G2 (الرماية — حدائق أكتوبر)", desc: "من ميدان الرماية عبر طريق الفيوم إلى حدائق أكتوبر." },
  { code: "N1", name: "خط N1 (الحي السابع — المشروع)", desc: "خط داخلي يربط الأحياء المجاورة بالمداخل الرئيسية." },
  { code: "BRT", name: "الأتوبيس الترددي (أقرب محور)", desc: "اربط عليه من الدائري ثم ميكروباص داخلي إلى حدائق أكتوبر." }
];

const RIGHTS_FAQ = [
  { q: "فاتك موعد الاستلام؟", a: "تواصل مع جهاز مدينة حدائق أكتوبر لحجز موعد استلام بديل واحتفظ بإيصال التخصيص وإثبات الشخصية." },
  { q: "مدة السنة مهمة", a: "احرص على استلام الوحدة واستكمال إجراءات العدادات والسكن وفق الشروط المعلنة في كراسة التخصيص." },
  { q: "ممنوع تغيير وجه العمارة والبلكونة", a: "الحفاظ على المظهر الموحد للواجهة والبلكونات وتجنب التعديلات الخارجية غير المصرح بها." },
  { q: "ممنوع التصرف لمدة 7 سنوات", a: "تخضع وحدات الإسكان لضوابط قانونية بشأن البيع أو التأجير أو تغيير النشاط خلال المدة المحددة في العقد." },
  { q: "قبل شراء البوتاجاز أو السخان", a: "تأكد من توافق المقاسات ومخارج الغاز والكهرباء والتهوية داخل المطبخ والحمام قبل الشراء والتركيب." },
  { q: "الرسوم والوسطاء", a: "تعامل فقط من خلال القنوات الرسمية (جهاز المدينة / البنك / شركة المرافق) واحتفظ بكل الإيصالات." }
];

// nightMode is declared in app.js

// ============================================================
// 1. المواصلات
// ============================================================
function openTransitTool() {
  const originOpts = ORIGINS.map((o, i) => `<option value="${i}">${o.name}</option>`).join("");
  const linesHtml = TRANSIT_LINES.map(
    (l) => `
    <details class="faq-item">
      <summary><span class="badge badge-primary">${l.code}</span> ${l.name}</summary>
      <p>${l.desc}</p>
    </details>`
  ).join("");

  openToolModal(
    "🚌 المواصلات والوصول للمشروع",
    `
      <form id="transit-form" class="form-card">
        <label class="hint">جاي منين؟</label>
        <select id="tr-origin">${originOpts}</select>
        <label class="hint">رقم العمارة (اختياري)</label>
        <input type="number" id="tr-bldg" min="1" max="810" value="${myBuildingId || ""}" placeholder="مثال: 470" />
        <button type="submit" class="primary-btn">اعرض الطريق</button>
      </form>
      <div id="transit-result" class="generated-msg hidden"></div>
      <div class="check-group" style="margin-top:6px;">
        <h3>خطوط المواصلات القريبة</h3>
        ${linesHtml}
      </div>
    `
  );

  document.getElementById("transit-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const o = ORIGINS[Number(document.getElementById("tr-origin").value)];
    const bId = Number(document.getElementById("tr-bldg").value);
    const b = BUILDINGS.find((x) => x.id === bId);
    const target = b ? `عمارة ${b.id} (${b.group})` : "مشروع الغابة الشجرية";
    const destCoords = b ? `${b.lat},${b.lng}` : `${MAP_CENTER[0]},${MAP_CENTER[1]}`;
    const distInfo = b ? `\nالمسافة من المدخل الشمالي: ${formatDistance(getDistanceMeters(b.lat, b.lng, 29.929662, 31.015038))}` : "";

    const res = document.getElementById("transit-result");
    res.innerHTML =
      `<strong>من:</strong> ${o.name}<br>` +
      `<strong>إلى:</strong> ${target}<br>` +
      `<strong>الطريق المقترح:</strong> ${o.route}${distInfo}<br>` +
      `<a class="link-btn" target="_blank" href="https://www.google.com/maps/dir/?api=1&destination=${destCoords}&travelmode=transit">افتح المسار على Google Maps ←</a>`;
    res.classList.remove("hidden");
  });
}

// ============================================================
// 2. جروبات العمارات (810 عمارة)
// ============================================================
let grpRangeStart = 1;
let grpFilter = "all";

function openGroupsTool() {
  const hasGroup = (b) => Boolean(b.whatsapp && b.whatsapp.trim() !== "" && b.whatsapp.trim() !== "https://chat.whatsapp.com/");
  const totalWithGroup = BUILDINGS.filter(hasGroup).length;
  const pct = Math.round((totalWithGroup / TOTAL_BUILDINGS) * 100);

  const rangeBtns = [];
  for (let start = 1; start <= TOTAL_BUILDINGS; start += 100) {
    const end = Math.min(start + 99, TOTAL_BUILDINGS);
    rangeBtns.push(`<button class="mini-btn${grpRangeStart === start ? " ok" : ""}" data-grange="${start}">${start}-${end}</button>`);
  }

  const endRange = Math.min(grpRangeStart + 99, TOTAL_BUILDINGS);
  const filtered = BUILDINGS.filter((b) => {
    if (b.id < grpRangeStart || b.id > endRange) return false;
    const hg = hasGroup(b);
    if (grpFilter === "yes" && !hg) return false;
    if (grpFilter === "no" && hg) return false;
    return true;
  });

  const gridHtml = filtered
    .map((b) => {
      const hg = hasGroup(b);
      return `<button class="chip" style="${hg ? "border-color:#0f766e;background:#f0fdfa;" : "opacity:0.75;"}" data-grp-bldg="${b.id}">${b.id}</button>`;
    })
    .join("");

  openToolModal(
    "💬 جروبات العمارات (810 عمارة)",
    `
      <div class="tool-summary-bar">
        تغطية الجروبات: <strong>${totalWithGroup} / ${TOTAL_BUILDINGS}</strong> عمارة (${pct}%)
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
      <div class="chip-list">${rangeBtns.join("")}</div>
      <div class="check-btns" style="margin-top:4px;">
        <button class="mini-btn${grpFilter === "all" ? " ok" : ""}" data-gfilter="all">الكل</button>
        <button class="mini-btn${grpFilter === "yes" ? " ok" : ""}" data-gfilter="yes">لها جروب</button>
        <button class="mini-btn${grpFilter === "no" ? " bad" : ""}" data-gfilter="no">تحتاج جروبًا</button>
      </div>
      <div class="chip-list" style="max-height:280px;overflow-y:auto;">${gridHtml || '<span class="hint">لا توجد عمارات مطابقة.</span>'}</div>
    `
  );

  const body = document.getElementById("tool-modal-body");
  body.querySelectorAll("[data-grange]").forEach((btn) => {
    btn.addEventListener("click", () => {
      grpRangeStart = Number(btn.dataset.grange);
      openGroupsTool();
    });
  });
  body.querySelectorAll("[data-gfilter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      grpFilter = btn.dataset.gfilter;
      openGroupsTool();
    });
  });
  body.querySelectorAll("[data-grp-bldg]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeToolModal();
      openBuildingDetail(Number(btn.dataset.grpBldg));
    });
  });
}

// ============================================================
// 3. حقك وواجبك
// ============================================================
function openRightsTool() {
  const faqHtml = RIGHTS_FAQ.map(
    (item) => `
    <details class="faq-item">
      <summary>${item.q}</summary>
      <p>${item.a}</p>
    </details>`
  ).join("");

  openToolModal(
    "⚖️ حقك وواجبك قبل وبعد الاستلام",
    `
      <div class="checklist-wrap">${faqHtml}</div>
      <div class="check-group" style="margin-top:6px;">
        <h3>أرقام الجهات الرسمية</h3>
        <div class="emergency-grid">
          <a class="emergency-card" href="tel:15100"><span>جهاز المدينة</span><span>15100</span></a>
          <a class="emergency-card" href="tel:16528"><span>شكاوى الوزراء</span><span>16528</span></a>
          <a class="emergency-card" href="tel:121"><span>الكهرباء</span><span>121</span></a>
          <a class="emergency-card" href="tel:125"><span>المياه</span><span>125</span></a>
        </div>
      </div>
      <button class="primary-btn" id="rights-to-ck-btn" style="width:100%;margin-top:6px;">📋 افتح قائمة استلام الشقة (49 بند)</button>
    `
  );

  document.getElementById("rights-to-ck-btn").addEventListener("click", openChecklistTool);
}

// ============================================================
// 4. المنطقة بتنوّر (وضع ليلي)
// ============================================================
function toggleNightMode() {
  nightMode = !nightMode;
  document.body.classList.toggle("night-mode", nightMode);
  const btn = document.getElementById("toggle-night-btn");
  if (btn) {
    btn.classList.toggle("active", nightMode);
    btn.textContent = nightMode ? "☀️ وضع النهار" : "🌙 المنطقة بتنوّر";
  }
  const litCount = BUILDINGS.filter((b) => b.lit).length;
  showMobileMap();
  showToast(nightMode ? `الوضع الليلي: ${litCount} من ${TOTAL_BUILDINGS} عمارة منوّرة` : "تم الرجوع لوضع النهار");
}

// ربط أزرار المجموعة 3
document.getElementById("open-transit-btn")?.addEventListener("click", openTransitTool);
document.getElementById("open-groups-btn")?.addEventListener("click", openGroupsTool);
document.getElementById("open-rights-btn")?.addEventListener("click", openRightsTool);
document.getElementById("toggle-night-btn")?.addEventListener("click", toggleNightMode);
