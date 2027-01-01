// ============================================================
// أدوات الاستلام والتشطيب (المجموعة 2)
// 1. استلام الشقة (49 بند)
// 2. حاسبة الكميات (90م²)
// 3. شكوى جاهزة
// 4. ترتيب الشراء (18 خطوة)
// ============================================================

const CHECKLIST_DATA = [
  {
    cat: "النجارة والأبواب",
    items: [
      "باب الشقة يغلق ويفتح بسلاسة",
      "كالون ومفصلات باب الشقة سليمة",
      "عين سحرية ومقبض باب الشقة",
      "أبواب الغرف بدون خدوش أو تقشير",
      "كوالين ومقابض أبواب الغرف تعمل",
      "باب الحمام والمطبخ يغلق بإحكام",
      "حلوق الأبواب ثابتة ومستقيمة",
      "عدم وجود فراغات كبيرة أسفل الأبواب"
    ]
  },
  {
    cat: "الشبابيك والألوميتال",
    items: [
      "جميع الضلف تنزلق بسلاسة",
      "الزجاج سليم بدون شروخ أو كسر",
      "السكاكين والأقفال محكمة الغلق",
      "وجود سلك الحشرات وسلامته",
      "عدم تسريب هواء أو أتربة من الإطار",
      "السيليكون حول الحلق الخارجي كامل",
      "شباك الحمام والمطبخ (المناور) سليم"
    ]
  },
  {
    cat: "السباكة",
    items: [
      "ضغط المياه قوي في جميع المخارج",
      "صرف الحوض يسحب بدون انسداد",
      "صرف البانيو أو الشاور سليم",
      "صرف الغسالة والمطبخ لا يرشح",
      "قاعدة التواليت ثابتة والسيفون يعمل",
      "المحابس الرئيسية والفرعية تعمل",
      "عدم وجود رطوبة أو تنقيط أسفل الأحواض",
      "ميول الأرضية تتجه نحو البلاعة"
    ]
  },
  {
    cat: "الكهرباء",
    items: [
      "لوحة القواطع مرقمة وتفصل وتعمل",
      "جميع مفاتيح الإضاءة تعمل",
      "جميع البرايز والفيش بها كهرباء",
      "تثبيت البرايز والمفاتيح داخل الحائط",
      "مخارج الدش والتليفون والإنترنت",
      "مخرج السخان والتكييف مستقل",
      "مخارج إضاءة المطبخ والحمام والبلكونة",
      "الجرس والإنتركم يعملان",
      "اختبار قاطع التسريب الأرضي إن وجد"
    ]
  },
  {
    cat: "السيراميك",
    items: [
      "عدم وجود بلاط مكسور أو مشروخ",
      "عدم وجود تطبل (صوت فارغ عند الطرق)",
      "استواء الفواصل واللحامات (السقية)",
      "الوزرات ثابتة وكاملة حول الغرف",
      "عدم وجود فروق ارتفاع بين البلاط",
      "سلامة سيراميك حوائط المطبخ والحمام"
    ]
  },
  {
    cat: "الحوائط والنقاشة",
    items: [
      "استواء الحوائط وعدم وجود تموجات",
      "عدم وجود شروخ أو تنميل بالدهان",
      "خلو الحوائط من آثار الرطوبة والملح",
      "تناسق لون الدهان بدون لطشات",
      "سلامة الأسقف وعدم وجود تقشير",
      "الزوايا والأركان مستقيمة ونظيفة",
      "عدم وجود بقع دهان على السيراميك والألوميتال",
      "سلامة دهان البلكونة والواجهة الخارجية"
    ]
  },
  {
    cat: "العدادات والأوراق",
    items: [
      "عداد الكهرباء راكب ومطابق للرقم",
      "عداد المياه راكب ويعمل بدون تسريب",
      "استلام نسخة المحضر والمفاتيح كاملة"
    ]
  }
];

// المقاسات الحقيقية لشقة 90م² من المخطط المعماري المرفق
const ROOM_PRESETS = {
  all: { name: "الشقة كاملة (90م²)", floor: 90, perimeter: 78, wallTile: 36, skirting: 62 },
  living: { name: "الريسبشن / المعيشة (3.38×2.98م)", floor: 10.1, perimeter: 12.7, wallTile: 0, skirting: 11.7 },
  dining: { name: "منطقة السفرة (2.70×3.10م)", floor: 8.4, perimeter: 11.6, wallTile: 0, skirting: 10.6 },
  master: { name: "غرفة النوم الرئيسية (3.97×3.73م)", floor: 14.8, perimeter: 15.4, wallTile: 0, skirting: 14.4 },
  bed2: { name: "غرفة نوم 2 (3.38×3.11م)", floor: 10.5, perimeter: 13.0, wallTile: 0, skirting: 12.0 },
  bed3: { name: "غرفة نوم 3 (3.38×3.10م)", floor: 10.5, perimeter: 13.0, wallTile: 0, skirting: 12.0 },
  kitchen: { name: "المطبخ (2.97×2.10م)", floor: 6.2, perimeter: 10.1, wallTile: 20, skirting: 0 },
  bath: { name: "الحمام (2.58×1.73م)", floor: 4.5, perimeter: 8.6, wallTile: 16, skirting: 0 },
  balcony: { name: "البلكونة (2.88×1.25م)", floor: 3.6, perimeter: 8.3, wallTile: 0, skirting: 7.0 }
};

const COMPLAINT_TYPES = [
  { id: "water", label: "انقطاع أو ضعف المياه", authority: "شركة المياه (125) / جهاز المدينة (15100)", hotline: "125" },
  { id: "power", label: "انقطاع الكهرباء", authority: "طوارئ الكهرباء (121)", hotline: "121" },
  { id: "gas", label: "رائحة غاز أو تسريب", authority: "طوارئ الغاز فورًا (129)", hotline: "129" },
  { id: "sewage", label: "طفح صرف صحي", authority: "خط الصرف الصحي (175) / جهاز المدينة (15100)", hotline: "175" },
  { id: "lights", label: "إنارة الشارع معطلة", authority: "جهاز مدينة حدائق أكتوبر (15100)", hotline: "15100" },
  { id: "trash", label: "القمامة والنظافة", authority: "جهاز المدينة (15100) / شكاوى مجلس الوزراء (16528)", hotline: "15100" },
  { id: "road", label: "الطريق أو حفرة خطرة", authority: "جهاز المدينة (15100)", hotline: "15100" },
  { id: "other", label: "مشكلة أخرى", authority: "بوابة الشكاوى الحكومية الموحدة (16528)", hotline: "16528" }
];

const PURCHASE_PHASES = [
  { phase: "1. قبل أي شراء", items: ["فحص الشقة بقائمة الاستلام", "تحديد الميزانية الإجمالية", "معاينة العدادات والتوصيلات"] },
  { phase: "2. التشطيب", items: ["خامات السباكة والأدوات الصحية", "الأسلاك والمفاتيح والبرايز", "الدهانات والمعجون", "السيراميك والوزر واللصق", "صيانة الألوميتال والأبواب"] },
  { phase: "3. لتسكن", items: ["المطبخ والرخامة", "السخان والبوتاجاز والشفاط", "الثلاجة والغسالة", "غرفة النوم والستائر", "الإنارة والنجف واللمبات", "كالون أمان وباب مصفح إن وجد"] },
  { phase: "4. بعد السكن", items: ["التكييفات والمراوح", "فلتر المياه", "الأجهزة الصغيرة والمفروشات", "توصيل الإنترنت والواي فاي"] }
];

const TOOLS_KEYS = {
  checklist: "emarat_checklist",
  checklistNotes: "emarat_checklist_notes",
  purchase: "emarat_purchase"
};

let checklistState = loadJSON(TOOLS_KEYS.checklist, {});
let checklistNotes = loadJSON(TOOLS_KEYS.checklistNotes, "");
let purchaseState = loadJSON(TOOLS_KEYS.purchase, {});

function openToolModal(title, bodyHtml) {
  document.getElementById("tool-modal-title").textContent = title;
  document.getElementById("tool-modal-body").innerHTML = bodyHtml;
  document.getElementById("tool-modal").classList.remove("hidden");
}

function closeToolModal() {
  document.getElementById("tool-modal").classList.add("hidden");
}

// ============================================================
// 1. استلام الشقة (49 بند)
// ============================================================
function openChecklistTool() {
  const total = CHECKLIST_DATA.reduce((acc, g) => acc + g.items.length, 0);
  let checked = 0;
  let issues = 0;

  const sectionsHtml = CHECKLIST_DATA.map((group, gi) => {
    const rows = group.items
      .map((item, ii) => {
        const key = `${gi}_${ii}`;
        const val = checklistState[key] || "";
        if (val) checked++;
        if (val === "issue") issues++;
        return `
          <div class="check-row">
            <span class="check-text">${item}</span>
            <div class="check-btns">
              <button class="mini-btn${val === "ok" ? " ok" : ""}" data-ck="${key}" data-val="ok">سليم</button>
              <button class="mini-btn${val === "issue" ? " bad" : ""}" data-ck="${key}" data-val="issue">مشكلة</button>
            </div>
          </div>`;
      })
      .join("");
    return `<div class="check-group"><h3>${group.cat} (${group.items.length})</h3>${rows}</div>`;
  }).join("");

  openToolModal(
    "📋 قائمة استلام الشقة (49 بند)",
    `
      <div class="tool-summary-bar">
        راجعت <strong>${checked}</strong> من <strong>${total}</strong> بند •
        <span style="color:#dc2626;font-weight:800;">${issues} مشكلة</span>
      </div>
      <div class="checklist-wrap">${sectionsHtml}</div>
      <textarea id="ck-notes" rows="2" placeholder="ملاحظات أخرى أثناء الاستلام…" class="tool-input">${checklistNotes}</textarea>
      <div class="detail-actions" style="margin-top:8px;">
        <button class="primary-btn" id="ck-wa-btn">📤 إرسال الملاحظات واتساب</button>
        <button class="danger-btn" id="ck-reset-btn">مسح القائمة</button>
      </div>
    `
  );

  const body = document.getElementById("tool-modal-body");
  body.querySelectorAll("[data-ck]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.ck;
      const v = btn.dataset.val;
      checklistState[k] = checklistState[k] === v ? "" : v;
      saveJSON(TOOLS_KEYS.checklist, checklistState);
      openChecklistTool();
    });
  });

  document.getElementById("ck-notes").addEventListener("input", (e) => {
    checklistNotes = e.target.value;
    saveJSON(TOOLS_KEYS.checklistNotes, checklistNotes);
  });

  document.getElementById("ck-wa-btn").addEventListener("click", () => {
    const issueLines = [];
    CHECKLIST_DATA.forEach((g, gi) => {
      g.items.forEach((item, ii) => {
        if (checklistState[`${gi}_${ii}`] === "issue") issueLines.push(`- (${g.cat}) ${item}`);
      });
    });
    const bText = myBuildingId ? `عمارة ${myBuildingId}` : "الشقة";
    const msg =
      `ملاحظات استلام ${bText} (راجعت ${checked}/${total}):\n` +
      (issueLines.length ? issueLines.join("\n") : "لا توجد مشاكل مسجلة.") +
      (checklistNotes.trim() ? `\n\nملاحظات إضافية:\n${checklistNotes.trim()}` : "");
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  });

  document.getElementById("ck-reset-btn").addEventListener("click", () => {
    checklistState = {};
    checklistNotes = "";
    saveJSON(TOOLS_KEYS.checklist, checklistState);
    saveJSON(TOOLS_KEYS.checklistNotes, "");
    openChecklistTool();
    showToast("تم مسح القائمة");
  });
}

// ============================================================
// 2. حاسبة الكميات (تشطيب 90م²)
// ============================================================
function openCalcTool() {
  const options = Object.keys(ROOM_PRESETS)
    .map((k) => `<option value="${k}">${ROOM_PRESETS[k].name}</option>`)
    .join("");

  openToolModal(
    "🧮 احسب كميات التشطيب (90م²)",
    `
      <div class="form-card">
        <label class="hint">النطاق:</label>
        <select id="calc-room">${options}</select>
        <div class="tool-btn-row" style="margin-top:0;">
          <div>
            <label class="hint">ارتفاع السقف (م)</label>
            <input type="number" id="calc-height" value="2.8" step="0.1" />
          </div>
          <div>
            <label class="hint">عدد أوجه الدهان</label>
            <input type="number" id="calc-coats" value="2" min="1" max="5" />
          </div>
        </div>
        <div class="tool-btn-row" style="margin-top:0;">
          <div>
            <label class="hint">تغطية الدهان (م²/لتر)</label>
            <input type="number" id="calc-cov" value="10" min="1" />
          </div>
          <div>
            <label class="hint">نسبة الهالك (%)</label>
            <input type="number" id="calc-waste" value="10" min="0" max="30" />
          </div>
        </div>
        <div class="tool-btn-row" style="margin-top:0;">
          <div>
            <label class="hint">سعر لتر الدهان (اختياري)</label>
            <input type="number" id="calc-paint-price" placeholder="جنيه" />
          </div>
          <div>
            <label class="hint">سعر م² السيراميك (اختياري)</label>
            <input type="number" id="calc-tile-price" placeholder="جنيه" />
          </div>
        </div>
      </div>
      <div id="calc-output" class="generated-msg" style="margin-top:10px;"></div>
      <button class="primary-btn" id="calc-wa-btn" style="width:100%;margin-top:8px;">📤 إرسال التقدير واتساب</button>
    `
  );

  let lastCalcMsg = "";
  function recalc() {
    const r = ROOM_PRESETS[document.getElementById("calc-room").value];
    const h = Number(document.getElementById("calc-height").value) || 2.8;
    const coats = Number(document.getElementById("calc-coats").value) || 2;
    const cov = Number(document.getElementById("calc-cov").value) || 10;
    const waste = (Number(document.getElementById("calc-waste").value) || 10) / 100;
    const pPrice = Number(document.getElementById("calc-paint-price").value) || 0;
    const tPrice = Number(document.getElementById("calc-tile-price").value) || 0;

    // خصم 15% للفتحات (الأبواب والشبابيك)
    const paintArea = (r.perimeter * h - r.wallTile) * 0.85;
    const paintLiters = Math.max(0, Math.ceil(((paintArea * coats) / cov) * (1 + waste)));
    const floorTiles = Math.ceil(r.floor * (1 + waste));
    const wallTiles = Math.ceil(r.wallTile * (1 + waste));
    const totalTiles = floorTiles + wallTiles;
    const tileBoxes = Math.ceil(totalTiles / 1.5);
    const skirting = Math.ceil(r.skirting * (1 + waste));

    const estCost = paintLiters * pPrice + totalTiles * tPrice;
    lastCalcMsg =
      `تقدير كميات التشطيب — ${r.name}\n` +
      `• الدهان: ${paintLiters} لتر (${coats} وش)\n` +
      `• سيراميك الأرضيات: ${floorTiles} م²\n` +
      (wallTiles > 0 ? `• سيراميك الحوائط: ${wallTiles} م²\n` : "") +
      `• إجمالي الكراتين تقريبًا (1.5م²/كرتونة): ${tileBoxes} كرتونة\n` +
      (skirting > 0 ? `• الوزر: ${skirting} متر طولي\n` : "") +
      (estCost > 0 ? `• التكلفة التقديرية (خامات): ${estCost.toLocaleString()} جنيه` : "");

    document.getElementById("calc-output").textContent = lastCalcMsg;
  }

  ["calc-room", "calc-height", "calc-coats", "calc-cov", "calc-waste", "calc-paint-price", "calc-tile-price"].forEach((id) => {
    document.getElementById(id).addEventListener("input", recalc);
    document.getElementById(id).addEventListener("change", recalc);
  });
  document.getElementById("calc-wa-btn").addEventListener("click", () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(lastCalcMsg)}`, "_blank");
  });
  recalc();
}

// ============================================================
// 3. شكوى جاهزة
// ============================================================
function openComplaintTool() {
  const opts = COMPLAINT_TYPES.map((t) => `<option value="${t.id}">${t.label}</option>`).join("");
  openToolModal(
    "📝 جهّز شكوى رسمية جاهزة",
    `
      <form id="comp-form" class="form-card">
        <label class="hint">نوع المشكلة</label>
        <select id="comp-type">${opts}</select>
        <div class="tool-btn-row" style="margin-top:0;">
          <div>
            <label class="hint">رقم العمارة</label>
            <input type="number" id="comp-bldg" min="1" max="810" value="${myBuildingId || ""}" placeholder="مثال: 470" required />
          </div>
          <div>
            <label class="hint">منذ متى؟</label>
            <select id="comp-since">
              <option>اليوم</option>
              <option>أمس</option>
              <option>منذ عدة أيام</option>
              <option>منذ أكثر من أسبوع</option>
              <option>منذ أكثر من شهر</option>
            </select>
          </div>
        </div>
        <textarea id="comp-details" rows="2" placeholder="تفاصيل إضافية (اختياري)…"></textarea>
        <button type="submit" class="primary-btn">تجهيز نص الشكوى</button>
      </form>
      <div id="comp-out" class="generated-msg hidden"></div>
      <div id="comp-actions" class="detail-actions hidden" style="margin-top:8px;">
        <button class="secondary-btn" id="comp-copy-btn">📋 نسخ الشكوى</button>
        <a class="primary-btn" id="comp-call-btn" href="#">📞 اتصال بالجهة</a>
      </div>
    `
  );

  let lastCompMsg = "";
  document.getElementById("comp-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const type = COMPLAINT_TYPES.find((x) => x.id === document.getElementById("comp-type").value);
    const bId = document.getElementById("comp-bldg").value;
    const since = document.getElementById("comp-since").value;
    const details = document.getElementById("comp-details").value.trim();
    const b = BUILDINGS.find((x) => x.id === Number(bId));
    const groupText = b ? b.group : "مشروع الغابة الشجرية";

    lastCompMsg =
      `شكوى بخصوص: ${type.label}\n` +
      `المكان: حدائق أكتوبر — مشروع الغابة الشجرية، ${groupText}، عمارة رقم ${bId}\n` +
      `بداية المشكلة: ${since}\n` +
      (details ? `التفاصيل: ${details}\n` : "") +
      `الجهة المختصة: ${type.authority}\n` +
      `نرجو سرعة المتابعة واتخاذ اللازم.`;

    document.getElementById("comp-out").textContent = lastCompMsg;
    document.getElementById("comp-out").classList.remove("hidden");
    document.getElementById("comp-actions").classList.remove("hidden");
    const callBtn = document.getElementById("comp-call-btn");
    callBtn.setAttribute("href", `tel:${type.hotline}`);
    callBtn.textContent = `📞 اتصال (${type.hotline})`;
  });

  document.getElementById("comp-copy-btn").addEventListener("click", () => {
    if (!lastCompMsg) return;
    navigator.clipboard?.writeText(lastCompMsg);
    showToast("تم نسخ نص الشكوى");
  });
}

// ============================================================
// 4. ترتيب الشراء (18 خطوة في 4 مراحل)
// ============================================================
function openPurchaseTool() {
  let totalSteps = 0;
  let doneSteps = 0;
  let totalCost = 0;

  const html = PURCHASE_PHASES.map((ph, pi) => {
    const rows = ph.items
      .map((item, ii) => {
        totalSteps++;
        const k = `${pi}_${ii}`;
        const st = purchaseState[k] || { done: false, cost: "" };
        if (st.done) doneSteps++;
        totalCost += Number(st.cost) || 0;
        return `
          <div class="check-row">
            <label style="display:flex;align-items:center;gap:6px;flex:1;cursor:pointer;font-size:12px;">
              <input type="checkbox" data-buy-done="${k}"${st.done ? " checked" : ""} />
              <span style="${st.done ? "text-decoration:line-through;color:#64748b;" : ""}">${item}</span>
            </label>
            <input type="number" data-buy-cost="${k}" value="${st.cost || ""}" placeholder="جنيه" class="cost-input" />
          </div>`;
      })
      .join("");
    return `<div class="check-group"><h3>${ph.phase}</h3>${rows}</div>`;
  }).join("");

  openToolModal(
    "🛒 ترتيب الشراء والميزانية (18 خطوة)",
    `
      <div class="tool-summary-bar">
        مكتمل: <strong>${doneSteps} / ${totalSteps}</strong> •
        الإجمالي: <strong id="buy-total-cost">${totalCost.toLocaleString()}</strong> جنيه
      </div>
      <div class="checklist-wrap">${html}</div>
      <div class="detail-actions" style="margin-top:8px;">
        <button class="primary-btn" id="buy-wa-btn">📤 إرسال الخطة واتساب</button>
        <button class="danger-btn" id="buy-reset-btn">تصفير</button>
      </div>
    `
  );

  const body = document.getElementById("tool-modal-body");
  body.querySelectorAll("[data-buy-done]").forEach((cb) => {
    cb.addEventListener("change", () => {
      const k = cb.dataset.buyDone;
      if (!purchaseState[k]) purchaseState[k] = { done: false, cost: "" };
      purchaseState[k].done = cb.checked;
      saveJSON(TOOLS_KEYS.purchase, purchaseState);
      openPurchaseTool();
    });
  });

  body.querySelectorAll("[data-buy-cost]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const k = inp.dataset.buyCost;
      if (!purchaseState[k]) purchaseState[k] = { done: false, cost: "" };
      purchaseState[k].cost = inp.value;
      saveJSON(TOOLS_KEYS.purchase, purchaseState);
      let sum = 0;
      Object.values(purchaseState).forEach((s) => (sum += Number(s.cost) || 0));
      document.getElementById("buy-total-cost").textContent = sum.toLocaleString();
    });
  });

  document.getElementById("buy-wa-btn").addEventListener("click", () => {
    let sum = 0;
    const lines = [];
    PURCHASE_PHASES.forEach((ph, pi) => {
      lines.push(`\n${ph.phase}:`);
      ph.items.forEach((item, ii) => {
        const st = purchaseState[`${pi}_${ii}`] || { done: false, cost: "" };
        const c = Number(st.cost) || 0;
        sum += c;
        lines.push(`${st.done ? "✅" : "⬜"} ${item}${c ? ` (${c.toLocaleString()} ج)` : ""}`);
      });
    });
    const msg = `خطة شراء وتجهيز الشقة:${lines.join("\n")}\n\nالإجمالي التقديري: ${sum.toLocaleString()} جنيه`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  });

  document.getElementById("buy-reset-btn").addEventListener("click", () => {
    purchaseState = {};
    saveJSON(TOOLS_KEYS.purchase, purchaseState);
    openPurchaseTool();
    showToast("تم تصفير خطة الشراء");
  });
}

// ربط أزرار المجموعة 2
document.getElementById("tool-modal-close")?.addEventListener("click", closeToolModal);
document.getElementById("tool-modal")?.addEventListener("click", (e) => {
  if (e.target.id === "tool-modal") closeToolModal();
});
document.getElementById("open-checklist-btn")?.addEventListener("click", openChecklistTool);
document.getElementById("open-calc-btn")?.addEventListener("click", openCalcTool);
document.getElementById("open-complaint-btn")?.addEventListener("click", openComplaintTool);
document.getElementById("open-purchase-btn")?.addEventListener("click", openPurchaseTool);
