// ============================================================
// استكمال الواجهة الأمامية (الفنيون المطوّر + السكان 3 تابات + محلات وصيدليات + لوحة الإدارة)
// ============================================================

const EXTRAS_KEYS = {
  techComplaints: "emarat_tech_complaints",
  customNews: "emarat_custom_news",
  groupLinks: "emarat_group_links",
  shopOverrides: "emarat_shop_overrides",
  residents: "emarat_residents",
  currentResident: "emarat_current_resident"
};

let techComplaints = loadJSON(EXTRAS_KEYS.techComplaints, []);
let customNews = loadJSON(EXTRAS_KEYS.customNews, NEWS);
let savedGroupLinks = loadJSON(EXTRAS_KEYS.groupLinks, {});
let savedShopOverrides = loadJSON(EXTRAS_KEYS.shopOverrides, {});
let residentsList = loadJSON(EXTRAS_KEYS.residents, []);
let currentResident = loadJSON(EXTRAS_KEYS.currentResident, null);

// تطبيق التعديلات المحفوظة من لوحة الإدارة على العمارات والأخبار فور التشغيل
BUILDINGS.forEach((b) => {
  if (savedGroupLinks[b.id]) b.whatsapp = savedGroupLinks[b.id];
  if (savedShopOverrides[b.id] !== undefined) b.hasShops = savedShopOverrides[b.id];
});

if (Array.isArray(customNews) && customNews.length > 0 && typeof renderNews === "function") {
  NEWS.length = 0;
  customNews.forEach((n) => NEWS.push(n));
  renderNews();
}

const PROS_DIRECTORY = [
  { id: "t1", cat: "tech", name: "أحمد السباك", job: "سباكة وصيانة", phone: "01000000001", rating: "4.8", verified: 3 },
  { id: "t2", cat: "tech", name: "محمود كهربائي", job: "كهرباء وتأسيس شقق", phone: "01000000002", rating: "4.9", verified: 4 },
  { id: "t4", cat: "tech", name: "ورشة النور للألوميتال", job: "ألوميتال وواجهات", phone: "01000000004", rating: "4.6", verified: 2 },
  { id: "e1", cat: "edu", name: "أ. منى عبدالرحمن", job: "دروس رياضيات (ابتدائي وإعدادي)", phone: "01000000011", rating: "4.9", verified: 3 },
  { id: "e2", cat: "edu", name: "ممرض منزلي - خالد", job: "تمريض منزلي وحقن ومحاليل", phone: "01000000012", rating: "4.8", verified: 4 },
  { id: "d1", cat: "daily", name: "سوبر ماركت الخير", job: "بقالة وتوصيل للمنازل", phone: "01000000003", rating: "4.7", verified: 3 },
  { id: "d2", cat: "daily", name: "مغسلة النظافة السريعة", job: "غسيل وكوي واستلام من الشقة", phone: "01000000014", rating: "4.6", verified: 2 }
];

const SHOPS_NEARBY = [
  { name: "سوبر ماركت الخير", cat: "super", delivery: true, phone: "01000000003", desc: "توصيل سريع لكل مجموعات المشروع" },
  { name: "صيدلية حدائق أكتوبر", cat: "pharmacy", delivery: true, phone: "01000000021", desc: "أدوية ومستلزمات طبية • توصيل 24 ساعة" },
  { name: "مخبز البركة البلدي", cat: "bakery", delivery: false, phone: "01000000022", desc: "عيش بلدي ومخبوزات يومية" },
  { name: "مطعم الشام", cat: "food", delivery: true, phone: "01000000023", desc: "وجبات سريعة ومشويات وتوصيل للعمارات" },
  { name: "صيدلية النور", cat: "pharmacy", delivery: true, phone: "01000000024", desc: "قياس ضغط وسكر + توصيل للمنزل" }
];

// ============================================================
// 1. دليل الفنيون المطوّر (3 أقسام + مراجعة + شكوى خاصة)
// ============================================================
let prosTab = "tech";

function openProsDirectory() {
  const tabs = [
    { id: "tech", label: "فنيون وصيانة" },
    { id: "edu", label: "تعليم وصحة" },
    { id: "daily", label: "خدمات يومية" }
  ];
  const filtered = PROS_DIRECTORY.filter((p) => p.cat === prosTab);

  const tabsHtml = tabs
    .map((t) => `<button class="mini-btn${prosTab === t.id ? " ok" : ""}" data-pros-tab="${t.id}">${t.label}</button>`)
    .join("");

  const cardsHtml = filtered
    .map(
      (p) => `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <div class="item-title">${p.name}</div>
          <span class="badge badge-warn">★ ${p.rating}</span>
        </div>
        <div class="item-meta">${p.job} • <span class="badge badge-ok">راجعنا ${p.verified} من 4</span></div>
        <div class="item-actions">
          <a class="primary-btn" style="text-decoration:none;" href="tel:${p.phone}">📞 ${p.phone}</a>
          <button class="danger-btn" data-report-pro="${p.id}">⚠️ شكوى خاصة</button>
        </div>
      </div>`
    )
    .join("");

  openToolModal(
    "🔧 دليل الفنيين والخدمات (3 أقسام)",
    `
      <div class="check-btns" style="margin-bottom:6px;">${tabsHtml}</div>
      <div class="stack-list">${cardsHtml}</div>
      <div id="pro-complaint-box" class="card hidden" style="margin-top:8px;"></div>
    `
  );

  const body = document.getElementById("tool-modal-body");
  body.querySelectorAll("[data-pros-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      prosTab = btn.dataset.prosTab;
      openProsDirectory();
    });
  });
  body.querySelectorAll("[data-report-pro]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pro = PROS_DIRECTORY.find((x) => x.id === btn.dataset.reportPro);
      const box = document.getElementById("pro-complaint-box");
      box.classList.remove("hidden");
      box.innerHTML = `
        <div class="item-title">شكوى خاصة للإدارة عن: ${pro.name}</div>
        <form id="pro-comp-form" class="form-card" style="margin-top:6px;">
          <input type="text" id="pc-sender" placeholder="اسمك / رقم عمارتك (اختياري)" />
          <textarea id="pc-text" rows="2" placeholder="اكتب تفاصيل المشكلة (لا تظهر لباقي السكان)…" required></textarea>
          <button type="submit" class="danger-btn">إرسال للإدارة</button>
        </form>
      `;
      document.getElementById("pro-comp-form").addEventListener("submit", (e) => {
        e.preventDefault();
        techComplaints.unshift({
          id: "tc" + Date.now(),
          proName: pro.name,
          sender: document.getElementById("pc-sender").value.trim() || "مجهول",
          text: document.getElementById("pc-text").value.trim(),
          time: "الآن"
        });
        saveJSON(EXTRAS_KEYS.techComplaints, techComplaints);
        box.innerHTML = `<span class="badge badge-ok">تم إرسال الشكوى للإدارة بسرية تامة</span>`;
        showToast("تم إرسال الشكوى للإدارة");
      });
    });
  });
}

// ============================================================
// 2. تبويب السكان (الكلام / الصور / الجروبات)
// ============================================================
let commTab = "talk";

function openCommunityHub() {
  let contentHtml = "";
  if (commTab === "talk") {
    contentHtml = posts
      .map(
        (p) => `
        <div class="card">
          <div class="item-meta"><strong>${p.author}</strong> • ${p.time}</div>
          <div class="item-text">${p.text}</div>
        </div>`
      )
      .join("");
  } else if (commTab === "photos") {
    const imgs = [];
    Object.keys(buildingPhotos).forEach((bId) => {
      (buildingPhotos[bId] || []).forEach((src) => imgs.push({ bId, src }));
    });
    contentHtml =
      imgs.length === 0
        ? `<div class="hint">لم يتم رفع صور بعد. افتح أي عمارة واضغط "+ اختر صورة".</div>`
        : `<div class="photo-grid-all">${imgs
            .map((im) => `<div><img src="${im.src}" class="photo-thumb" style="width:100%;height:96px;" /><div class="hint" style="text-align:center;">عمارة ${im.bId}</div></div>`)
            .join("")}</div>`;
  } else {
    contentHtml =
      `<button class="primary-btn" id="hub-open-810-groups" style="width:100%;margin-bottom:8px;">فتح جروبات الـ 810 عمارة</button>` +
      `<div class="item-title" style="margin-bottom:6px;">جروبات شركات التنفيذ</div>` +
      CONTRACTORS.map(
        (name) => `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:13px;font-weight:700;">${name}</span>
          <a class="secondary-btn" style="text-decoration:none;font-size:11px;" target="_blank" href="https://chat.whatsapp.com/">واتساب</a>
        </div>`
      ).join("");
  }

  openToolModal(
    "💬 السكان والجيران",
    `
      <div class="check-btns" style="margin-bottom:8px;">
        <button class="mini-btn${commTab === "talk" ? " ok" : ""}" data-comm-tab="talk">الكلام</button>
        <button class="mini-btn${commTab === "photos" ? " ok" : ""}" data-comm-tab="photos">الصور</button>
        <button class="mini-btn${commTab === "groups" ? " ok" : ""}" data-comm-tab="groups">الجروبات</button>
      </div>
      <div class="stack-list">${contentHtml}</div>
    `
  );

  const body = document.getElementById("tool-modal-body");
  body.querySelectorAll("[data-comm-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      commTab = btn.dataset.commTab;
      openCommunityHub();
    });
  });
  document.getElementById("hub-open-810-groups")?.addEventListener("click", openGroupsTool);
}

// ============================================================
// 3. محلات وصيدليات (من يوصّل إلى المشروع)
// ============================================================
let shopFilter = "all";

function openShopsNearby() {
  const filters = [
    { id: "all", label: "الكل" },
    { id: "delivery", label: "يوصّل إلينا" },
    { id: "pharmacy", label: "صيدليات" },
    { id: "super", label: "سوبر ماركت" },
    { id: "food", label: "مطاعم" },
    { id: "bakery", label: "مخابز" }
  ];
  const filtered = SHOPS_NEARBY.filter((s) => {
    if (shopFilter === "all") return true;
    if (shopFilter === "delivery") return s.delivery;
    return s.cat === shopFilter;
  });

  openToolModal(
    "🛍️ محلات وصيدليات قريبة",
    `
      <div class="chip-list" style="margin-bottom:6px;">
        ${filters.map((f) => `<button class="mini-btn${shopFilter === f.id ? " ok" : ""}" data-sh-filter="${f.id}">${f.label}</button>`).join("")}
      </div>
      <div class="stack-list">
        ${filtered
          .map(
            (s) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div class="item-title">${s.name}</div>
              ${s.delivery ? '<span class="badge badge-ok">يوصّل للمشروع</span>' : ""}
            </div>
            <div class="item-meta">${s.desc}</div>
            <div class="item-actions">
              <a class="primary-btn" style="text-decoration:none;" href="tel:${s.phone}">📞 اتصال</a>
              <a class="secondary-btn" style="text-decoration:none;" target="_blank" href="https://wa.me/2${s.phone}">واتساب</a>
            </div>
          </div>`
          )
          .join("")}
      </div>
    `
  );

  document.getElementById("tool-modal-body").querySelectorAll("[data-sh-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      shopFilter = btn.dataset.shFilter;
      openShopsNearby();
    });
  });
}

// ============================================================
// 4. لوحة الإدارة الخاصة بك (Admin Panel — نسخة Frontend تجريبية)
// ============================================================
let adminUnlocked = false;
let adminTab = "news";

function openAdminPanel() {
  if (!adminUnlocked) {
    openToolModal(
      "🔐 لوحة الإدارة الخاصة",
      `
        <div class="hint">نسخة Frontend تجريبية (الرمز الافتراضي: <strong>1234</strong> — الحماية الحقيقية تُضاف عند ربط Firebase Auth).</div>
        <form id="admin-pin-form" class="form-card">
          <input type="password" id="admin-pin-input" placeholder="أدخل رمز الإدارة" required />
          <button type="submit" class="primary-btn">دخول</button>
        </form>
      `
    );
    document.getElementById("admin-pin-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (document.getElementById("admin-pin-input").value === "1234") {
        adminUnlocked = true;
        openAdminPanel();
      } else {
        showToast("الرمز غير صحيح");
      }
    });
    return;
  }

  let tabHtml = "";
  if (adminTab === "news") {
    tabHtml = `
      <form id="adm-news-form" class="form-card">
        <input type="text" id="adm-news-title" placeholder="عنوان الخبر" required />
        <textarea id="adm-news-text" rows="2" placeholder="تفاصيل الخبر…" required></textarea>
        <button type="submit" class="primary-btn">نشر خبر جديد</button>
      </form>
      <div class="stack-list">
        ${NEWS.map(
          (n, idx) => `
          <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div><div class="item-title">${n.title}</div><div class="hint">${n.date}</div></div>
            <button class="danger-btn" data-del-news="${idx}">حذف</button>
          </div>`
        ).join("")}
      </div>
    `;
  } else if (adminTab === "complaints") {
    tabHtml =
      techComplaints.length === 0
        ? `<div class="hint">لا توجد شكاوى فنيين حاليًا.</div>`
        : techComplaints
            .map(
              (c, i) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div class="item-title">ضد: ${c.proName}</div>
              <button class="mini-btn bad" data-del-tc="${i}">تمت المراجعة</button>
            </div>
            <div class="item-meta">المرسل: ${c.sender} • ${c.time}</div>
            <div class="item-text">${c.text}</div>
          </div>`
            )
            .join("");
  } else if (adminTab === "groups") {
    tabHtml = `
      <form id="adm-grp-form" class="form-card">
        <input type="number" id="adm-grp-id" min="1" max="810" placeholder="رقم العمارة (1 – 810)" required />
        <input type="url" id="adm-grp-url" placeholder="رابط جروب الواتساب https://chat.whatsapp.com/..." required />
        <button type="submit" class="primary-btn">حفظ رابط الجروب</button>
      </form>
    `;
  } else if (adminTab === "pending") {
    const pending = typeof pendingPros !== "undefined" ? pendingPros : [];
    tabHtml =
      pending.length === 0
        ? `<div class="hint">لا توجد طلبات فنيين أو محلات قيد المراجعة.</div>`
        : pending
            .map(
              (p, i) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div class="item-title">${p.name} <span class="badge badge-primary">${p.type}</span></div>
              <button class="mini-btn bad" data-del-pending="${i}">حذف</button>
            </div>
            <div class="item-meta">${p.job} • 📞 ${p.phone}${p.delivery ? " • يوصّل للمشروع" : ""}</div>
            <div class="item-actions">
              <button class="mini-btn ok" data-approve-pending="${i}">✓ قبول وإضافة للدليل</button>
            </div>
          </div>`
            )
            .join("");
  } else if (adminTab === "residents") {
    tabHtml =
      residentsList.length === 0
        ? `<div class="hint">لا يوجد سكان مسجلون بعد.</div>`
        : residentsList
            .map(
              (r, i) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div class="item-title">${r.name} (عمارة ${r.bldg})</div>
              <button class="mini-btn bad" data-del-res="${i}">حذف</button>
            </div>
            <div class="item-meta">📞 ${r.phone} • ${r.status}${r.job ? " • " + r.job : ""}</div>
          </div>`
            )
            .join("");
  } else {
    tabHtml = `
      <form id="adm-shop-form" class="form-card">
        <input type="number" id="adm-shop-id" min="1" max="810" placeholder="رقم العمارة (1 – 810)" required />
        <select id="adm-shop-val">
          <option value="true">بها محلات بالدور الأرضي</option>
          <option value="false">سكنية فقط (بدون محلات)</option>
        </select>
        <button type="submit" class="primary-btn">تحديث حالة العمارة</button>
      </form>
    `;
  }

  openToolModal(
    "⚙️ لوحة الإدارة",
    `
      <div class="check-btns" style="margin-bottom:8px;flex-wrap:wrap;">
        <button class="mini-btn${adminTab === "news" ? " ok" : ""}" data-adm-tab="news">الأخبار</button>
        <button class="mini-btn${adminTab === "complaints" ? " ok" : ""}" data-adm-tab="complaints">شكاوى (${techComplaints.length})</button>
        <button class="mini-btn${adminTab === "pending" ? " ok" : ""}" data-adm-tab="pending">طلبات الفنيين (${typeof pendingPros !== "undefined" ? pendingPros.length : 0})</button>
        <button class="mini-btn${adminTab === "residents" ? " ok" : ""}" data-adm-tab="residents">المسجلون (${residentsList.length})</button>
        <button class="mini-btn${adminTab === "groups" ? " ok" : ""}" data-adm-tab="groups">الجروبات</button>
        <button class="mini-btn${adminTab === "shops" ? " ok" : ""}" data-adm-tab="shops">المحلات</button>
      </div>
      ${tabHtml}
    `
  );

  const body = document.getElementById("tool-modal-body");
  body.querySelectorAll("[data-adm-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      adminTab = btn.dataset.admTab;
      openAdminPanel();
    });
  });

  document.getElementById("adm-news-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    NEWS.unshift({
      id: "n" + Date.now(),
      title: document.getElementById("adm-news-title").value.trim(),
      text: document.getElementById("adm-news-text").value.trim(),
      date: "الآن"
    });
    saveJSON(EXTRAS_KEYS.customNews, NEWS);
    renderNews();
    openAdminPanel();
    showToast("تم نشر الخبر");
  });

  body.querySelectorAll("[data-del-news]").forEach((btn) => {
    btn.addEventListener("click", () => {
      NEWS.splice(Number(btn.dataset.delNews), 1);
      saveJSON(EXTRAS_KEYS.customNews, NEWS);
      renderNews();
      openAdminPanel();
    });
  });

  body.querySelectorAll("[data-del-tc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      techComplaints.splice(Number(btn.dataset.delTc), 1);
      saveJSON(EXTRAS_KEYS.techComplaints, techComplaints);
      openAdminPanel();
    });
  });

  body.querySelectorAll("[data-del-res]").forEach((btn) => {
    btn.addEventListener("click", () => {
      residentsList.splice(Number(btn.dataset.delRes), 1);
      saveJSON(EXTRAS_KEYS.residents, residentsList);
      openAdminPanel();
    });
  });

  body.querySelectorAll("[data-del-pending]").forEach((btn) => {
    btn.addEventListener("click", () => {
      pendingPros.splice(Number(btn.dataset.delPending), 1);
      saveJSON(EXTRAS2_KEYS.pendingPros, pendingPros);
      openAdminPanel();
    });
  });

  body.querySelectorAll("[data-approve-pending]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.approvePending);
      const item = pendingPros[idx];
      if (item) {
        PROS_DIRECTORY.unshift({
          id: item.id,
          cat: item.type === "محل" ? "daily" : "tech",
          name: item.name,
          job: item.job,
          phone: item.phone,
          rating: "5.0",
          verified: 4
        });
        pendingPros.splice(idx, 1);
        saveJSON(EXTRAS2_KEYS.pendingPros, pendingPros);
        showToast(`تم قبول ${item.name} وإضافته للدليل`);
        openAdminPanel();
      }
    });
  });

  document.getElementById("adm-grp-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const bId = Number(document.getElementById("adm-grp-id").value);
    const url = document.getElementById("adm-grp-url").value.trim();
    const b = BUILDINGS.find((x) => x.id === bId);
    if (b) {
      b.whatsapp = url;
      savedGroupLinks[bId] = url;
      saveJSON(EXTRAS_KEYS.groupLinks, savedGroupLinks);
      showToast(`تم حفظ رابط جروب عمارة ${bId}`);
      if (currentBuildingId === bId) openBuildingDetail(bId);
    }
  });

  document.getElementById("adm-shop-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const bId = Number(document.getElementById("adm-shop-id").value);
    const val = document.getElementById("adm-shop-val").value === "true";
    const b = BUILDINGS.find((x) => x.id === bId);
    if (b) {
      b.hasShops = val;
      savedShopOverrides[bId] = val;
      saveJSON(EXTRAS_KEYS.shopOverrides, savedShopOverrides);
      showToast(`تم تحديث عمارة ${bId}`);
      if (currentBuildingId === bId) openBuildingDetail(bId);
    }
  });
}

// ============================================================
// شريط صور السكان في الرئيسية + إضافة صورة سريعة
// ============================================================
function renderHomePhotosStrip() {
  const countEl = document.getElementById("home-photos-count");
  const stripEl = document.getElementById("home-photos-strip");
  if (!countEl || !stripEl) return;

  const items = [];
  const bldgSet = new Set();
  Object.keys(buildingPhotos).forEach((bId) => {
    (buildingPhotos[bId] || []).forEach((src) => {
      items.push({ bId: Number(bId), src });
      bldgSet.add(bId);
    });
  });

  countEl.textContent = `${items.length} صورة من ${bldgSet.size} عمارة`;
  if (items.length === 0) {
    stripEl.innerHTML = `<span class="hint">لا توجد صور بعد — اضغط "+ أضف صورة" لإضافة أول صورة لعمارتك.</span>`;
    return;
  }

  stripEl.innerHTML = items
    .slice(0, 12)
    .map(
      (it) =>
        `<div style="flex-shrink:0;text-align:center;cursor:pointer;" data-home-photo-bldg="${it.bId}">
          <img src="${it.src}" class="photo-thumb" alt="عمارة ${it.bId}" />
          <div class="hint" style="font-size:10px;">عمارة ${it.bId}</div>
        </div>`
    )
    .join("");

  stripEl.querySelectorAll("[data-home-photo-bldg]").forEach((el) => {
    el.addEventListener("click", () => openBuildingDetail(Number(el.dataset.homePhotoBldg)));
  });
}

function openQuickPhotoUpload() {
  openToolModal(
    "📷 أضف صورة لعمارتك",
    `
      <div class="hint">تُحفظ الصورة محليًا على جهازك (للصور الخارجية فقط بدون وجوه أو لوحات سيارات).</div>
      <form id="quick-photo-form" class="form-card">
        <label class="hint">رقم العمارة (1 – 810)</label>
        <input type="number" id="qp-bldg" min="1" max="810" value="${myBuildingId || currentBuildingId || ""}" placeholder="مثال: 470" required />
        <label class="hint">اختر الصورة</label>
        <input type="file" id="qp-file" accept="image/*" required />
        <button type="submit" class="primary-btn">حفظ الصورة</button>
      </form>
    `
  );

  document.getElementById("quick-photo-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const bId = Number(document.getElementById("qp-bldg").value);
    const file = document.getElementById("qp-file").files && document.getElementById("qp-file").files[0];
    if (!bId || !file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (!buildingPhotos[bId]) buildingPhotos[bId] = [];
        if (buildingPhotos[bId].length >= 6) {
          showToast("الحد الأقصى 6 صور لكل عمارة");
          return;
        }
        buildingPhotos[bId].push(reader.result);
        saveJSON(STORAGE_KEYS.photos, buildingPhotos);
        renderHomePhotosStrip();
        closeToolModal();
        showToast(`تم حفظ الصورة لعمارة ${bId}`);
        if (currentBuildingId === bId) openBuildingDetail(bId);
      } catch {
        showToast("حجم الصورة كبير للتخزين المحلي");
      }
    };
    reader.readAsDataURL(file);
  });
}

// ============================================================
// تسجيل السكان في دليل الجيران (3 أوضاع: تسجيل جديد / دخول / حذف بياناتي)
// ============================================================
let signupMode = "new";

function openResidentSignup() {
  let formHtml = "";
  if (signupMode === "new") {
    formHtml = `
      <form id="res-new-form" class="form-card">
        <input type="number" id="res-bldg" min="1" max="810" value="${myBuildingId || ""}" placeholder="رقم العمارة (1 – 810)" required />
        <input type="text" id="res-name" placeholder="الاسم الكامل" required />
        <input type="tel" id="res-phone" placeholder="رقم الموبايل / واتساب" required />
        <select id="res-status">
          <option value="أسكن في العمارة">أسكن في العمارة</option>
          <option value="استلمت ولم أسكن بعد">استلمت ولم أسكن بعد</option>
          <option value="لم أستلم بعد">لم أستلم بعد</option>
        </select>
        <input type="text" id="res-job" placeholder="المهنة (اختياري)" />
        <button type="submit" class="primary-btn">سجّلني</button>
      </form>`;
  } else if (signupMode === "login") {
    formHtml = `
      <form id="res-login-form" class="form-card">
        <input type="number" id="rl-bldg" min="1" max="810" placeholder="رقم العمارة" required />
        <input type="tel" id="rl-phone" placeholder="رقم الموبايل المسجّل" required />
        <button type="submit" class="primary-btn">ادخل الجروب</button>
      </form>`;
  } else {
    formHtml = `
      <form id="res-del-form" class="form-card">
        <input type="number" id="rd-bldg" min="1" max="810" placeholder="رقم العمارة" required />
        <input type="tel" id="rd-phone" placeholder="رقم الموبايل المسجّل" required />
        <button type="submit" class="danger-btn">اطلب حذف بياناتي</button>
      </form>`;
  }

  const loggedBanner = currentResident
    ? `<div class="tool-summary-bar">مرحبًا <strong>${currentResident.name}</strong> — عمارة <strong>${currentResident.bldg}</strong> (${currentResident.status})</div>`
    : "";

  openToolModal(
    "📝 جروب دليل السكان",
    `
      ${loggedBanner}
      <div class="check-btns" style="margin-bottom:6px;flex-wrap:wrap;">
        <button class="mini-btn${signupMode === "new" ? " ok" : ""}" data-rs-mode="new">تسجيل جديد</button>
        <button class="mini-btn${signupMode === "login" ? " ok" : ""}" data-rs-mode="login">سجّلت من قبل</button>
        <button class="mini-btn${signupMode === "delete" ? " bad" : ""}" data-rs-mode="delete">حذف بياناتي</button>
      </div>
      ${formHtml}
      <div class="hint">البيانات محفوظة محليًا على هذا الجهاز (وعند ربط Firebase تصبح مشتركة ومحمية).</div>
    `
  );

  const body = document.getElementById("tool-modal-body");
  body.querySelectorAll("[data-rs-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      signupMode = btn.dataset.rsMode;
      openResidentSignup();
    });
  });

  document.getElementById("res-new-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const rec = {
      bldg: Number(document.getElementById("res-bldg").value),
      name: document.getElementById("res-name").value.trim(),
      phone: document.getElementById("res-phone").value.trim(),
      status: document.getElementById("res-status").value,
      job: document.getElementById("res-job").value.trim()
    };
    residentsList = residentsList.filter((r) => !(r.bldg === rec.bldg && r.phone === rec.phone));
    residentsList.unshift(rec);
    currentResident = rec;
    myBuildingId = rec.bldg;
    saveJSON(EXTRAS_KEYS.residents, residentsList);
    saveJSON(EXTRAS_KEYS.currentResident, currentResident);
    saveJSON(STORAGE_KEYS.myBuilding, myBuildingId);
    renderMyBuildingCard();
    renderMarkers();
    showToast(`أهلًا بك يا ${rec.name} — تم حفظ عمارة ${rec.bldg}`);
    openResidentSignup();
  });

  document.getElementById("res-login-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const bldg = Number(document.getElementById("rl-bldg").value);
    const phone = document.getElementById("rl-phone").value.trim();
    const found = residentsList.find((r) => r.bldg === bldg && r.phone === phone);
    if (!found) {
      showToast("لم نجد بيانات مطابقة — جرّب تسجيل جديد");
      return;
    }
    currentResident = found;
    myBuildingId = found.bldg;
    saveJSON(EXTRAS_KEYS.currentResident, currentResident);
    saveJSON(STORAGE_KEYS.myBuilding, myBuildingId);
    renderMyBuildingCard();
    renderMarkers();
    showToast(`أهلًا بعودتك يا ${found.name}`);
    openResidentSignup();
  });

  document.getElementById("res-del-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const bldg = Number(document.getElementById("rd-bldg").value);
    const phone = document.getElementById("rd-phone").value.trim();
    const before = residentsList.length;
    residentsList = residentsList.filter((r) => !(r.bldg === bldg && r.phone === phone));
    if (residentsList.length === before) {
      showToast("لا توجد بيانات مطابقة للحذف");
      return;
    }
    if (currentResident && currentResident.bldg === bldg && currentResident.phone === phone) {
      currentResident = null;
      saveJSON(EXTRAS_KEYS.currentResident, null);
    }
    saveJSON(EXTRAS_KEYS.residents, residentsList);
    showToast("تم حذف بياناتك بنجاح");
    openResidentSignup();
  });
}

// ربط الأزرار الجديدة
document.getElementById("open-resident-signup-btn")?.addEventListener("click", openResidentSignup);
document.getElementById("home-add-photo-btn")?.addEventListener("click", openQuickPhotoUpload);
document.getElementById("home-all-photos-btn")?.addEventListener("click", () => {
  commTab = "photos";
  openCommunityHub();
});
document.getElementById("open-pros-btn")?.addEventListener("click", openProsDirectory);
document.getElementById("open-shops-btn")?.addEventListener("click", openShopsNearby);
document.getElementById("open-community-hub-btn")?.addEventListener("click", openCommunityHub);
document.getElementById("open-admin-btn")?.addEventListener("click", openAdminPanel);

renderHomePhotosStrip();
