// ============================================================
// جداول تسليم وحدات مشروع 810 عمارة — جهاز تنمية مدينة حدائق أكتوبر
// الأشهر: أغسطس 2026 ← يناير 2027
// ملاحظة رسمية: يُخصص يوم الخميس من كل أسبوع لمن تعذر حضورهم (عدا العطلات الرسمية)
// ============================================================

const HANDOVER_SCHEDULE = [
  // أغسطس 2026
  { month: "أغسطس 2026", date: "2026-08-02", day: "الأحد", company: "شمال الصعيد", bldgs: [545, 546, 547] },
  { month: "أغسطس 2026", date: "2026-08-03", day: "الإثنين", company: "شمال الصعيد", bldgs: [548, 549, 550] },
  { month: "أغسطس 2026", date: "2026-08-04", day: "الثلاثاء", company: "شمال الصعيد", bldgs: [551, 552] },
  { month: "أغسطس 2026", date: "2026-08-05", day: "الأربعاء", company: "شمال الصعيد", bldgs: [563, 564, 565] },
  { month: "أغسطس 2026", date: "2026-08-09", day: "الأحد", company: "شمال الصعيد", bldgs: [566, 567, 568] },
  { month: "أغسطس 2026", date: "2026-08-10", day: "الإثنين", company: "شمال الصعيد", bldgs: [569, 570, 571] },
  { month: "أغسطس 2026", date: "2026-08-11", day: "الثلاثاء", company: "شمال الصعيد", bldgs: [572, 573] },
  { month: "أغسطس 2026", date: "2026-08-12", day: "الأربعاء", company: "دار العالمية", bldgs: [575, 576, 577] },
  { month: "أغسطس 2026", date: "2026-08-16", day: "الأحد", company: "دار العالمية", bldgs: [578, 579, 580, 581] },
  { month: "أغسطس 2026", date: "2026-08-17", day: "الإثنين", company: "دار العالمية", bldgs: [582, 583, 584, 585] },
  { month: "أغسطس 2026", date: "2026-08-18", day: "الثلاثاء", company: "سهمود", bldgs: [511, 512, 513] },
  { month: "أغسطس 2026", date: "2026-08-19", day: "الأربعاء", company: "سهمود", bldgs: [514, 515, 516] },
  { month: "أغسطس 2026", date: "2026-08-23", day: "الأحد", company: "سهمود", bldgs: [517, 518, 519] },
  { month: "أغسطس 2026", date: "2026-08-24", day: "الإثنين", company: "سهمود", bldgs: [520, 521, 522] },
  { month: "أغسطس 2026", date: "2026-08-25", day: "الثلاثاء", company: "سهمود", bldgs: [523, 524, 525] },
  { month: "أغسطس 2026", date: "2026-08-30", day: "الأحد", company: "سهمود", bldgs: [539, 540, 541] },
  { month: "أغسطس 2026", date: "2026-08-31", day: "الإثنين", company: "سهمود", bldgs: [542, 543] },

  // سبتمبر 2026
  { month: "سبتمبر 2026", date: "2026-09-01", day: "الثلاثاء", company: "دار العالمية", bldgs: [585, 586, 587] },
  { month: "سبتمبر 2026", date: "2026-09-02", day: "الأربعاء", company: "دار العالمية", bldgs: [588, 589, 590] },
  { month: "سبتمبر 2026", date: "2026-09-06", day: "الأحد", company: "دار العالمية", bldgs: [591, 592, 593] },
  { month: "سبتمبر 2026", date: "2026-09-07", day: "الإثنين", company: "دار العالمية", bldgs: [594, 595, 596] },
  { month: "سبتمبر 2026", date: "2026-09-08", day: "الثلاثاء", company: "سهمود", bldgs: [526, 527, 528] },
  { month: "سبتمبر 2026", date: "2026-09-09", day: "الأربعاء", company: "سهمود", bldgs: [529, 530, 531] },
  { month: "سبتمبر 2026", date: "2026-09-13", day: "الأحد", company: "سهمود", bldgs: [532, 533, 534] },
  { month: "سبتمبر 2026", date: "2026-09-14", day: "الإثنين", company: "سهمود", bldgs: [535, 536, 537] },
  { month: "سبتمبر 2026", date: "2026-09-15", day: "الثلاثاء", company: "سهمود", bldgs: [544] },
  { month: "سبتمبر 2026", date: "2026-09-15", day: "الثلاثاء", company: "الرواء", bldgs: [450, 451] },
  { month: "سبتمبر 2026", date: "2026-09-16", day: "الأربعاء", company: "الرواء", bldgs: [452, 453, 454] },
  { month: "سبتمبر 2026", date: "2026-09-20", day: "الأحد", company: "جنيدي", bldgs: [475, 476, 477] },
  { month: "سبتمبر 2026", date: "2026-09-21", day: "الإثنين", company: "جنيدي", bldgs: [478, 479, 480] },
  { month: "سبتمبر 2026", date: "2026-09-22", day: "الثلاثاء", company: "جنيدي", bldgs: [481, 482, 483] },
  { month: "سبتمبر 2026", date: "2026-09-23", day: "الأربعاء", company: "جنيدي", bldgs: [487] },
  { month: "سبتمبر 2026", date: "2026-09-23", day: "الأربعاء", company: "المدني", bldgs: [1, 4] },
  { month: "سبتمبر 2026", date: "2026-09-27", day: "الأحد", company: "المدني", bldgs: [5, 6, 7] },
  { month: "سبتمبر 2026", date: "2026-09-28", day: "الإثنين", company: "المدني", bldgs: [8, 10, 11] },
  { month: "سبتمبر 2026", date: "2026-09-29", day: "الثلاثاء", company: "المدني", bldgs: [12, 23] },

  // أكتوبر 2026
  { month: "أكتوبر 2026", date: "2026-10-04", day: "الأحد", company: "شمال الصعيد", bldgs: [557] },
  { month: "أكتوبر 2026", date: "2026-10-04", day: "الأحد", company: "سهمود", bldgs: [538] },
  { month: "أكتوبر 2026", date: "2026-10-05", day: "الإثنين", company: "جنيدي", bldgs: [34, 35, 37] },
  { month: "أكتوبر 2026", date: "2026-10-06", day: "الثلاثاء", company: "جنيدي", bldgs: [38, 39, 40] },
  { month: "أكتوبر 2026", date: "2026-10-07", day: "الأربعاء", company: "جنيدي", bldgs: [42, 43] },
  { month: "أكتوبر 2026", date: "2026-10-11", day: "الأحد", company: "الرواء", bldgs: [465, 466, 467] },
  { month: "أكتوبر 2026", date: "2026-10-12", day: "الإثنين", company: "الرواء", bldgs: [468, 469] },
  { month: "أكتوبر 2026", date: "2026-10-13", day: "الثلاثاء", company: "طارق البنا", bldgs: [775, 776, 777] },
  { month: "أكتوبر 2026", date: "2026-10-14", day: "الأربعاء", company: "طارق البنا", bldgs: [778, 780] },
  { month: "أكتوبر 2026", date: "2026-10-18", day: "الأحد", company: "الأقصى", bldgs: [801, 802, 803] },
  { month: "أكتوبر 2026", date: "2026-10-19", day: "الإثنين", company: "الأقصى", bldgs: [804, 805, 806] },
  { month: "أكتوبر 2026", date: "2026-10-20", day: "الثلاثاء", company: "الأقصى", bldgs: [807, 808, 809] },
  { month: "أكتوبر 2026", date: "2026-10-21", day: "الأربعاء", company: "الأقصى", bldgs: [810, 811, 812] },
  { month: "أكتوبر 2026", date: "2026-10-25", day: "الأحد", company: "الأقصى", bldgs: [813, 814, 815] },
  { month: "أكتوبر 2026", date: "2026-10-26", day: "الإثنين", company: "الأقصى", bldgs: [816] },
  { month: "أكتوبر 2026", date: "2026-10-26", day: "الإثنين", company: "إعمار", bldgs: [110] },
  { month: "أكتوبر 2026", date: "2026-10-27", day: "الثلاثاء", company: "إعمار", bldgs: [111, 113] },
  { month: "أكتوبر 2026", date: "2026-10-28", day: "الأربعاء", company: "إعمار", bldgs: [114, 115] },

  // نوفمبر 2026
  { month: "نوفمبر 2026", date: "2026-11-01", day: "الأحد", company: "المدني", bldgs: [13, 19, 20, 21] },
  { month: "نوفمبر 2026", date: "2026-11-02", day: "الإثنين", company: "جنيدي", bldgs: [24, 25, 26] },
  { month: "نوفمبر 2026", date: "2026-11-03", day: "الثلاثاء", company: "جنيدي", bldgs: [32, 41] },
  { month: "نوفمبر 2026", date: "2026-11-04", day: "الأربعاء", company: "الأقصى", bldgs: [709, 710, 711] },
  { month: "نوفمبر 2026", date: "2026-11-08", day: "الأحد", company: "الأقصى", bldgs: [712, 713, 791] },
  { month: "نوفمبر 2026", date: "2026-11-09", day: "الإثنين", company: "الأقصى", bldgs: [792, 793, 794] },
  { month: "نوفمبر 2026", date: "2026-11-10", day: "الثلاثاء", company: "الأقصى", bldgs: [795, 796, 797] },
  { month: "نوفمبر 2026", date: "2026-11-11", day: "الأربعاء", company: "الأقصى", bldgs: [798, 799, 800] },
  { month: "نوفمبر 2026", date: "2026-11-15", day: "الأحد", company: "إعمار", bldgs: [107, 108, 109] },
  { month: "نوفمبر 2026", date: "2026-11-16", day: "الإثنين", company: "إعمار", bldgs: [112, 116] },
  { month: "نوفمبر 2026", date: "2026-11-17", day: "الثلاثاء", company: "سلطان", bldgs: [153, 154] },
  { month: "نوفمبر 2026", date: "2026-11-18", day: "الأربعاء", company: "سلطان", bldgs: [155, 156, 157] },
  { month: "نوفمبر 2026", date: "2026-11-22", day: "الأحد", company: "الرواء", bldgs: [445, 446, 447] },
  { month: "نوفمبر 2026", date: "2026-11-23", day: "الإثنين", company: "الرواء", bldgs: [448, 449, 488] },
  { month: "نوفمبر 2026", date: "2026-11-24", day: "الثلاثاء", company: "الرواء", bldgs: [489, 490] },
  { month: "نوفمبر 2026", date: "2026-11-25", day: "الأربعاء", company: "الرواء", bldgs: [491, 492] },
  { month: "نوفمبر 2026", date: "2026-11-29", day: "الأحد", company: "طارق البنا", bldgs: [779, 781] },
  { month: "نوفمبر 2026", date: "2026-11-30", day: "الإثنين", company: "طارق البنا", bldgs: [782, 783, 784] },

  // ديسمبر 2026
  { month: "ديسمبر 2026", date: "2026-12-01", day: "الثلاثاء", company: "جنيدي", bldgs: [470, 471] },
  { month: "ديسمبر 2026", date: "2026-12-02", day: "الأربعاء", company: "جنيدي", bldgs: [472, 473] },
  { month: "ديسمبر 2026", date: "2026-12-06", day: "الأحد", company: "جنيدي", bldgs: [474] },
  { month: "ديسمبر 2026", date: "2026-12-07", day: "الإثنين", company: "يثرب", bldgs: [117, 118] },
  { month: "ديسمبر 2026", date: "2026-12-08", day: "الثلاثاء", company: "يثرب", bldgs: [119, 120] },
  { month: "ديسمبر 2026", date: "2026-12-09", day: "الأربعاء", company: "يثرب", bldgs: [139, 140] },
  { month: "ديسمبر 2026", date: "2026-12-13", day: "الأحد", company: "يثرب", bldgs: [141, 142] },
  { month: "ديسمبر 2026", date: "2026-12-14", day: "الإثنين", company: "سلطان", bldgs: [158, 159] },
  { month: "ديسمبر 2026", date: "2026-12-15", day: "الثلاثاء", company: "سلطان", bldgs: [160, 161, 162] },
  { month: "ديسمبر 2026", date: "2026-12-16", day: "الأربعاء", company: "الإيمان", bldgs: [143, 144] },
  { month: "ديسمبر 2026", date: "2026-12-20", day: "الأحد", company: "الإيمان", bldgs: [145, 146, 147] },
  { month: "ديسمبر 2026", date: "2026-12-21", day: "الإثنين", company: "المدني", bldgs: [2, 3, 9, 22] },
  { month: "ديسمبر 2026", date: "2026-12-22", day: "الثلاثاء", company: "جنيدي", bldgs: [27, 28] },
  { month: "ديسمبر 2026", date: "2026-12-23", day: "الأربعاء", company: "جنيدي", bldgs: [29, 30, 31] },
  { month: "ديسمبر 2026", date: "2026-12-27", day: "الأحد", company: "جنيدي", bldgs: [33, 36] },
  { month: "ديسمبر 2026", date: "2026-12-28", day: "الإثنين", company: "الرواء", bldgs: [440, 441] },
  { month: "ديسمبر 2026", date: "2026-12-29", day: "الثلاثاء", company: "الرواء", bldgs: [442, 443] },
  { month: "ديسمبر 2026", date: "2026-12-30", day: "الأربعاء", company: "الرواء", bldgs: [444] },

  // يناير 2027
  { month: "يناير 2027", date: "2027-01-03", day: "الأحد", company: "أوبال", bldgs: [498, 499] },
  { month: "يناير 2027", date: "2027-01-04", day: "الإثنين", company: "أوبال", bldgs: [500, 501] },
  { month: "يناير 2027", date: "2027-01-05", day: "الثلاثاء", company: "أوبال", bldgs: [502, 503] },
  { month: "يناير 2027", date: "2027-01-06", day: "الأربعاء", company: "أوبال", bldgs: [504, 505, 506] },
  { month: "يناير 2027", date: "2027-01-10", day: "الأحد", company: "الأقصى", bldgs: [704, 705] },
  { month: "يناير 2027", date: "2027-01-11", day: "الإثنين", company: "الأقصى", bldgs: [706, 707, 708] },
  { month: "يناير 2027", date: "2027-01-12", day: "الثلاثاء", company: "العالمية", bldgs: [125, 126] },
  { month: "يناير 2027", date: "2027-01-13", day: "الأربعاء", company: "العالمية", bldgs: [127, 128, 129] },
  { month: "يناير 2027", date: "2027-01-17", day: "الأحد", company: "يثرب", bldgs: [123, 124] },
  { month: "يناير 2027", date: "2027-01-18", day: "الإثنين", company: "يثرب", bldgs: [121, 122] },
  { month: "يناير 2027", date: "2027-01-19", day: "الثلاثاء", company: "أبو يحيى", bldgs: [630, 631] },
  { month: "يناير 2027", date: "2027-01-20", day: "الأربعاء", company: "أبو يحيى", bldgs: [633, 634] },
  { month: "يناير 2027", date: "2027-01-24", day: "الأحد", company: "أبو يحيى", bldgs: [635, 636, 637] },
  { month: "يناير 2027", date: "2027-01-25", day: "الإثنين", company: "طارق البنا", bldgs: [785, 786] },
  { month: "يناير 2027", date: "2027-01-26", day: "الثلاثاء", company: "طارق البنا", bldgs: [787, 788, 789] },
  { month: "يناير 2027", date: "2027-01-27", day: "الأربعاء", company: "طارق البنا", bldgs: [770, 774] },
  { month: "يناير 2027", date: "2027-01-31", day: "الأحد", company: "طارق البنا", bldgs: [763, 764, 765] }
];

// فهرس سريع للبحث برقم العمارة
const HANDOVER_BY_BLDG = {};
HANDOVER_SCHEDULE.forEach((row) => {
  row.bldgs.forEach((id) => {
    HANDOVER_BY_BLDG[id] = row;
  });
});

let activeHandoverMonth = "يناير 2027";
let handoverSearch = "";

function openHandoverSchedule() {
  const months = Array.from(new Set(HANDOVER_SCHEDULE.map((r) => r.month)));
  const q = handoverSearch.trim();

  const filtered = HANDOVER_SCHEDULE.filter((r) => {
    if (q) return r.bldgs.some((id) => String(id) === q) || r.company.includes(q);
    return r.month === activeHandoverMonth;
  });

  const rowsHtml = filtered
    .map(
      (r) => `
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;">
        <div>
          <div class="item-title" style="font-size:13px;">عمارات: ${r.bldgs.join(" ، ")}</div>
          <div class="item-meta">${r.company} • ${r.day} ${r.date}</div>
        </div>
        <span class="badge badge-primary">${r.month.split(" ")[0]}</span>
      </div>`
    )
    .join("");

  openToolModal(
    "📅 جدول تسليم العمارات الرسمي",
    `
      <div class="tool-summary-bar" style="font-size:12px;">
        يُخصص <strong>يوم الخميس</strong> من كل أسبوع لمن تعذر حضورهم (عدا العطلات الرسمية).
      </div>
      <input type="text" id="ho-search" class="tool-input" value="${handoverSearch}" placeholder="ابحث برقم العمارة أو اسم الشركة (مثال: 470 أو جنيدي)…" />
      <div class="chip-list">
        ${months.map((m) => `<button class="mini-btn${!q && activeHandoverMonth === m ? " ok" : ""}" data-ho-month="${m}">${m}</button>`).join("")}
      </div>
      <div class="stack-list" style="max-height:320px;overflow-y:auto;">${rowsHtml || '<div class="hint">لا توجد مواعيد مطابقة لهذا البحث.</div>'}</div>
    `
  );

  const searchEl = document.getElementById("ho-search");
  searchEl.addEventListener("input", () => {
    handoverSearch = searchEl.value;
    openHandoverSchedule();
    const next = document.getElementById("ho-search");
    if (next) {
      next.focus();
      next.setSelectionRange(next.value.length, next.value.length);
    }
  });

  document.getElementById("tool-modal-body").querySelectorAll("[data-ho-month]").forEach((btn) => {
    btn.addEventListener("click", () => {
      handoverSearch = "";
      activeHandoverMonth = btn.dataset.hoMonth;
      openHandoverSchedule();
    });
  });
}

// عرض موعد التسليم تلقائيًا داخل صفحة كل عمارة
const _origOpenDetailHO = openBuildingDetail;
openBuildingDetail = function (id) {
  _origOpenDetailHO(id);
  const info = HANDOVER_BY_BLDG[id];
  const detail = document.getElementById("sidebar-detail");
  if (!detail) return;
  const old = document.getElementById("bldg-handover-card");
  if (old) old.remove();

  const card = document.createElement("div");
  card.id = "bldg-handover-card";
  card.className = "card";
  card.style.background = "#fefce8";
  card.style.borderColor = "#fde047";
  card.innerHTML = info
    ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
         <div>
           <div class="item-title" style="font-size:13px;">📅 موعد التسليم الرسمي</div>
           <div class="item-meta"><strong>${info.day} ${info.date}</strong> • ${info.company}</div>
         </div>
         <button class="mini-btn ok" id="open-ho-from-bldg">الجدول الكامل</button>
       </div>`
    : `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
         <div class="hint">لم يُدرج موعد تسليم هذه العمارة في جداول أغسطس 2026 – يناير 2027.</div>
         <button class="mini-btn" id="open-ho-from-bldg">الجدول</button>
       </div>`;

  const topBar = detail.querySelector(".detail-top");
  if (topBar && topBar.nextSibling) {
    detail.insertBefore(card, topBar.nextSibling);
  }
  document.getElementById("open-ho-from-bldg")?.addEventListener("click", openHandoverSchedule);
};

document.getElementById("open-handover-btn")?.addEventListener("click", openHandoverSchedule);
