// ============================================================
// المنطق التفاعلي لدليل السكان والخريطة
// ============================================================

const STORAGE_KEYS = {
  myBuilding: "emarat_my_building",
  outages: "emarat_outages",
  comments: "emarat_comments",
  posts: "emarat_posts",
  entrances: "emarat_entrances",
  delivery: "emarat_delivery",
  photos: "emarat_photos"
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

let myBuildingId = loadJSON(STORAGE_KEYS.myBuilding, null);
let outages = loadJSON(STORAGE_KEYS.outages, {});
let comments = loadJSON(STORAGE_KEYS.comments, {});
let posts = loadJSON(STORAGE_KEYS.posts, DEFAULT_POSTS);
let entranceOverrides = loadJSON(STORAGE_KEYS.entrances, {});
let deliveryInfo = loadJSON(STORAGE_KEYS.delivery, {});
let buildingPhotos = loadJSON(STORAGE_KEYS.photos, {});
let activeFilter = "all";
let isSatellite = false;
let nightMode = false;
let currentBuildingId = null;
let selectedApt = 1;
let sunHour = 10;
let sunSeason = "3";
let rotX = -18;
let rotY = -28;

// Seed initial outages from data.js only if user hasn't set any yet
if (Object.keys(outages).length === 0) {
  BUILDINGS.forEach((b) => {
    if (b.water === "outage" || b.power === "outage") {
      outages[b.id] = { water: b.water === "outage", power: b.power === "outage" };
    }
  });
}

// ============================================================
// 1. تهيئة خريطة Leaflet
// ============================================================
const map = L.map("map", { zoomControl: false }).setView(MAP_CENTER, DEFAULT_ZOOM);

const osmLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap"
});

const satLayer = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  { attribution: "&copy; Esri" }
);

const roadsLayer = L.layerGroup().addTo(map);
const zonesLayer = L.layerGroup().addTo(map);
const footprintsLayer = L.layerGroup().addTo(map);
const focusLayer = L.layerGroup().addTo(map);
const markersLayer = L.layerGroup().addTo(map);

// أرضيات البلوكات المعمارية (رملي دافئ + عشب أخضر + أشجار تلقائية داخل كل فناء)
function renderZoneBlocks() {
  zonesLayer.clearLayers();
  if (isSatellite) return;

  GROUPS.forEach((g, idx) => {
    const blds = BUILDINGS.filter((b) => b.groupId === g.id);
    if (blds.length === 0) return;
    let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
    blds.forEach((b) => {
      if (b.lat < minLat) minLat = b.lat;
      if (b.lat > maxLat) maxLat = b.lat;
      if (b.lng < minLng) minLng = b.lng;
      if (b.lng > maxLng) maxLng = b.lng;
    });
    const padLat = 0.00024;
    const padLng = 0.00028;

    // الرصيف الخارجي + أرضية البلوك الكريمي الدافية
    L.rectangle(
      [
        [minLat - padLat, minLng - padLng],
        [maxLat + padLat, maxLng + padLng]
      ],
      {
        color: "#cfc5aa",
        weight: 2,
        opacity: 1,
        fillColor: nightMode ? "#1e293b" : "#efe9d8",
        fillOpacity: 1
      }
    )
      .on("click", () => {
        map.setView([g.lat, g.lng], 18);
        showToast(`${g.name} — اضغط على رقم أي عمارة`);
      })
      .addTo(zonesLayer);

    // بقع عشب أخضر ناعمة وأشجار تجميلية داخل أفنية البلوك
    if (!nightMode && map.getZoom() >= 15) {
      blds.forEach((b, bi) => {
        if (bi % 2 !== 0) return;
        const tLat = b.lat + (bi % 4 === 0 ? 0.00014 : -0.00014);
        const tLng = b.lng + (bi % 3 === 0 ? 0.00019 : -0.00019);
        L.circle([tLat, tLng], {
          radius: 9,
          stroke: false,
          fillColor: "#a8c686",
          fillOpacity: 0.65,
          interactive: false
        }).addTo(zonesLayer);

        if (map.getZoom() >= 16) {
          // ظل الشجرة
          L.circleMarker([tLat - 0.000018, tLng + 0.00002], {
            radius: 5.5,
            stroke: false,
            fillColor: "#475569",
            fillOpacity: 0.2,
            interactive: false
          }).addTo(zonesLayer);
          // تاج الشجرة
          L.circleMarker([tLat, tLng], {
            radius: 5.5,
            color: "#4d7c3f",
            weight: 0.8,
            fillColor: "#78a95d",
            fillOpacity: 0.92,
            interactive: false
          }).addTo(zonesLayer);
          // لمعة شمس فاتحة
          L.circleMarker([tLat + 0.000015, tLng - 0.000015], {
            radius: 2.6,
            stroke: false,
            fillColor: "#b7d996",
            fillOpacity: 0.9,
            interactive: false
          }).addTo(zonesLayer);
        }
      });
    }
  });
}

function renderRoadsAndZones() {
  roadsLayer.clearLayers();

  // مناطق خضراء وحدائق بحدود معمارية ناعمة
  if (typeof GREEN_AREAS !== "undefined") {
    GREEN_AREAS.forEach((area) => {
      L.polygon(area.coords, {
        color: "#65a30d",
        weight: 1.5,
        fillColor: "#bbf7d0",
        fillOpacity: isSatellite ? 0.16 : 0.72
      })
        .bindTooltip(area.name, { sticky: true })
        .addTo(roadsLayer);
    });
  }

  // أشجار تجميلية بطبقات (ظل + تاج أخضر غامق + لمعة شمس فاتحة)
  if (typeof TREES !== "undefined") {
    TREES.forEach((pt) => {
      if (!isSatellite) {
        L.circleMarker([pt[0] - 0.000035, pt[1] + 0.00004], {
          radius: 7.5,
          stroke: false,
          fillColor: nightMode ? "#020617" : "#475569",
          fillOpacity: nightMode ? 0.5 : 0.2,
          interactive: false
        }).addTo(roadsLayer);
      }
      L.circleMarker(pt, {
        radius: 7,
        color: "#14532d",
        weight: 1,
        fillColor: "#15803d",
        fillOpacity: 0.92,
        interactive: false
      }).addTo(roadsLayer);
      L.circleMarker([pt[0] + 0.000022, pt[1] - 0.000022], {
        radius: 3.5,
        stroke: false,
        fillColor: "#86efac",
        fillOpacity: 0.9,
        interactive: false
      }).addTo(roadsLayer);
    });
  }

  // رسم الطرق بشكل معماري واقعي (رصيف + أسفلت + خطوط بيضاء متقطعة)
  if (typeof ROADS !== "undefined") {
    ROADS.forEach((road) => {
      if (isSatellite) {
        const satStyle =
          road.type === "main"
            ? { color: "#f8fafc", weight: 5, opacity: 0.85 }
            : road.type === "collector"
            ? { color: "#4ade80", weight: 4, opacity: 0.9, dashArray: "8,6" }
            : { color: "#cbd5e1", weight: 2, opacity: 0.7 };
        L.polyline(road.coords, satStyle).bindTooltip(road.name, { sticky: true, direction: "top" }).addTo(roadsLayer);
      } else {
        // رصيف كريمي خارجي
        const sidewalk =
          road.type === "main"
            ? { color: "#e5e0d3", weight: 28, opacity: 1 }
            : road.type === "collector"
            ? { color: "#e5e0d3", weight: 20, opacity: 1 }
            : { color: "#e9e4d7", weight: 10, opacity: 1 };
        L.polyline(road.coords, sidewalk).addTo(roadsLayer);

        // طبقة الأسفلت الهادئ
        const asphalt =
          road.type === "main"
            ? { color: "#8c9298", weight: 21, opacity: 1 }
            : road.type === "collector"
            ? { color: "#9aa0a6", weight: 13.5, opacity: 1 }
            : { color: "#b4b9be", weight: 6, opacity: 1 };
        L.polyline(road.coords, asphalt).bindTooltip(road.name, { sticky: true, direction: "top" }).addTo(roadsLayer);

        // خطوط الحارات البيضاء المتقطعة
        if (road.type === "main" || road.type === "collector") {
          L.polyline(road.coords, {
            color: "#ffffff",
            weight: road.type === "main" ? 2 : 1.3,
            dashArray: "9,9",
            opacity: 0.9
          }).addTo(roadsLayer);
        }
      }

      // إظهار أسماء الطرق فقط عند التقريب أو للطرق المحيطية الرئيسية لتقليل الزحمة
      if (road.type === "main" || (road.type === "collector" && map.getZoom() >= 16)) {
        const p1 = road.coords[0];
        const p2 = road.coords[1];
        const midLat = (p1[0] + p2[0]) / 2;
        const midLng = (p1[1] + p2[1]) / 2;
        const cls = road.type === "collector" ? "road-label collector" : "road-label";
        const labelIcon = L.divIcon({
          className: "",
          html: `<div class="${cls}">${road.name}</div>`,
          iconSize: [120, 18],
          iconAnchor: [60, 9]
        });
        L.marker([midLat, midLng], { icon: labelIcon, interactive: false }).addTo(roadsLayer);
      }
    });
  }

  if (typeof ZONE_LABELS !== "undefined") {
    ZONE_LABELS.forEach((z) => {
      const icon = L.divIcon({
        className: "",
        html: `<div class="zone-label">${z.text}</div>`,
        iconSize: [140, 22],
        iconAnchor: [70, 11]
      });
      L.marker([z.lat, z.lng], { icon, interactive: false }).addTo(roadsLayer);
    });
  }
}

renderRoadsAndZones();

function getBuildingStatus(id) {
  return outages[id] || { water: false, power: false };
}

const DEFAULT_POSTS_VERSION = true;

// مسقط عمارة الإسكان الاجتماعي (شكل H مع فتحة سلم ومدخل أمامي وخلفي)
function getBuildingHShape(b) {
  const lat = b.lat;
  const lng = b.lng;
  const dy = 0.000108;
  const dx = 0.000150;
  const nw = 0.000038; // عرض فتحة السلم الوسطى
  const nd = 0.000032; // عمق التجويف
  return [
    [lat + dy, lng - dx],
    [lat + dy, lng - nw],
    [lat + dy - nd, lng - nw],
    [lat + dy - nd, lng + nw],
    [lat + dy, lng + nw],
    [lat + dy, lng + dx],
    [lat - dy, lng + dx],
    [lat - dy, lng + nw],
    [lat - dy + nd, lng + nw],
    [lat - dy + nd, lng - nw],
    [lat - dy, lng - nw],
    [lat - dy, lng - dx]
  ];
}

function renderFootprints() {
  footprintsLayer.clearLayers();
  BUILDINGS.forEach((b) => {
    const st = getBuildingStatus(b.id);
    const hasOutage = st.water || st.power;
    let fill = "#f7efe2"; // سقف كريمي دافئ بحدود بنية ناعمة
    let stroke = "#b09677";
    if (currentBuildingId === b.id) {
      fill = "#facc15";
      stroke = "#0f172a";
    } else if (hasOutage) {
      fill = "#fca5a5";
      stroke = "#b91c1c";
    } else if (myBuildingId === b.id) {
      fill = "#fde68a";
      stroke = "#b45309";
    } else if (nightMode && b.lit) {
      fill = "#fbbf24";
      stroke = "#92400e";
    } else if (nightMode) {
      fill = "#334155";
      stroke = "#1e293b";
    }

    const shape = getBuildingHShape(b);
    // ظل أرضي خفيف لإبراز بروز العمارة
    if (!isSatellite) {
      L.polygon(
        shape.map((p) => [p[0] - 0.000024, p[1] + 0.000028]),
        {
          stroke: false,
          fillColor: nightMode ? "#020617" : "#64748b",
          fillOpacity: nightMode ? 0.55 : 0.24,
          interactive: false
        }
      ).addTo(footprintsLayer);
    }

    L.polygon(shape, {
      color: stroke,
      weight: currentBuildingId === b.id ? 2.2 : 1.1,
      fillColor: fill,
      fillOpacity: 0.98
    })
      .on("click", () => openBuildingDetail(b.id))
      .addTo(footprintsLayer);
  });
}

function renderMarkers() {
  renderZoneBlocks();
  renderFootprints();
  markersLayer.clearLayers();
  const zoom = map.getZoom();

  // Buildings: show group clusters when zoomed out, individual buildings when zoomed in (or filtered to outage)
  if (activeFilter === "all" || activeFilter === "building" || activeFilter === "outage") {
    if (zoom < 17 && activeFilter !== "outage") {
      GROUPS.forEach((g) => {
        let groupHasOutage = false;
        for (let id = g.startId; id <= g.endId; id++) {
          const st = getBuildingStatus(id);
          if (st.water || st.power) {
            groupHasOutage = true;
            break;
          }
        }
        const cls = groupHasOutage ? "group-marker has-outage" : "group-marker";
        const shortName = g.contractor.length > 14 ? g.contractor.slice(0, 14) + "…" : g.contractor;
        const icon = L.divIcon({
          className: "",
          html: `<div class="${cls}"><span>${shortName}</span><span class="gm-range">${g.startId}–${g.endId}</span></div>`,
          iconSize: [86, 32],
          iconAnchor: [43, 16]
        });
        const marker = L.marker([g.lat, g.lng], { icon }).addTo(markersLayer);
        marker.on("click", () => {
          map.setView([g.lat, g.lng], 18);
          showToast(`${g.name} — اضغط على رقم أي عمارة`);
        });
      });
    } else {
      const bounds = map.getBounds();
      BUILDINGS.forEach((b) => {
        const st = getBuildingStatus(b.id);
        const hasOutage = st.water || st.power;
        if (activeFilter === "outage" && !hasOutage) return;
        if (activeFilter !== "outage" && !bounds.contains([b.lat, b.lng])) return;

        let cls = "bldg-marker";
        if (currentBuildingId === b.id) cls += " selected";
        else if (hasOutage) cls += " outage";
        else if (myBuildingId === b.id) cls += " mine";

        const icon = L.divIcon({
          className: "",
          html: `<div class="${cls}">${b.id}</div>`,
          iconSize: [42, 26],
          iconAnchor: [21, 13]
        });

        const marker = L.marker([b.lat, b.lng], { icon }).addTo(markersLayer);
        marker.on("click", () => openBuildingDetail(b.id));
      });
    }
  }

  // Services & Transport
  if (activeFilter === "all" || activeFilter === "service" || activeFilter === "transport") {
    SERVICES.forEach((s) => {
      if (activeFilter !== "all" && s.category !== activeFilter) return;

      const icon = L.divIcon({
        className: "",
        html: `<div class="pin-marker" title="${s.name}">${s.icon}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      L.marker([s.lat, s.lng], { icon })
        .bindPopup(`<strong>${s.icon} ${s.name}</strong><br>${s.desc}`)
        .addTo(markersLayer);
    });
  }

  // Technicians
  if (activeFilter === "all" || activeFilter === "tech") {
    TECHS.forEach((t) => {
      const icon = L.divIcon({
        className: "",
        html: `<div class="pin-marker" title="${t.name}">🔧</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      L.marker([t.lat, t.lng], { icon })
        .bindPopup(`<strong>${t.name}</strong><br>${t.job}<br><a href="tel:${t.phone}">${t.phone}</a>`)
        .addTo(markersLayer);
    });
  }
}

map.on("moveend zoomend", () => renderMarkers());

// Map Controls
document.getElementById("toggle-satellite-btn").addEventListener("click", (e) => {
  isSatellite = !isSatellite;
  if (isSatellite) {
    satLayer.addTo(map);
    e.currentTarget.classList.add("active");
    e.currentTarget.textContent = "🗺️ مخطط مسطح";
  } else {
    map.removeLayer(satLayer);
    e.currentTarget.classList.remove("active");
    e.currentTarget.textContent = "🛰️ قمر صناعي";
  }
  renderRoadsAndZones();
});

document.getElementById("zoom-in-btn").addEventListener("click", () => {
  if (typeof is3dMode !== "undefined" && is3dMode && typeof map3d !== "undefined" && map3d) {
    map3d.zoomIn();
  } else {
    map.zoomIn();
  }
});
document.getElementById("zoom-out-btn").addEventListener("click", () => {
  if (typeof is3dMode !== "undefined" && is3dMode && typeof map3d !== "undefined" && map3d) {
    map3d.zoomOut();
  } else {
    map.zoomOut();
  }
});
document.getElementById("fit-all-btn").addEventListener("click", () => {
  if (typeof is3dMode !== "undefined" && is3dMode && typeof map3d !== "undefined" && map3d) {
    map3d.flyTo({ center: [MAP_CENTER[1], MAP_CENTER[0]], zoom: 15.6, pitch: 55, bearing: -18 });
  } else {
    const pts = BUILDINGS.map((b) => [b.lat, b.lng]);
    if (pts.length) map.fitBounds(pts, { padding: [50, 50] });
  }
});

document.getElementById("locate-btn").addEventListener("click", () => {
  if (!navigator.geolocation) {
    showToast("المتصفح لا يدعم تحديد الموقع");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const latlng = [pos.coords.latitude, pos.coords.longitude];
      map.setView(latlng, 16);
      L.circleMarker(latlng, { radius: 8, color: "#2563eb", fillOpacity: 0.9 }).addTo(map);
      showToast("تم تحديد موقعك");
    },
    () => showToast("تعذر الوصول للموقع الحالي")
  );
});

// Filter pills
document.getElementById("filter-bar").addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-pill");
  if (!btn) return;
  activeFilter = btn.getAttribute("data-filter");
  document.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
  btn.classList.add("active");
  renderMarkers();
});

// ============================================================
// 2. البحث الفوري
// ============================================================
const searchInput = document.getElementById("search-input");
const searchResults = document.getElementById("search-results");

searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) {
    searchResults.classList.add("hidden");
    return;
  }

  const hits = [];
  for (let i = 0; i < BUILDINGS.length && hits.length < 15; i++) {
    const b = BUILDINGS[i];
    if (String(b.id) === q || String(b.id).startsWith(q) || `عمارة ${b.id}`.includes(q) || b.group.toLowerCase().includes(q)) {
      hits.push({ type: "building", id: b.id, label: `🏢 عمارة ${b.id}`, sub: b.group });
    }
  }
  SERVICES.forEach((s) => {
    if (s.name.toLowerCase().includes(q) && hits.length < 20) {
      hits.push({ type: "service", id: s.id, label: `${s.icon} ${s.name}`, sub: "خدمة بالمخطط", lat: s.lat, lng: s.lng });
    }
  });

  if (hits.length === 0) {
    searchResults.innerHTML = `<div class="search-item">لا توجد نتائج مطابقة</div>`;
  } else {
    searchResults.innerHTML = hits
      .map(
        (h) => `
        <button class="search-item" data-type="${h.type}" data-id="${h.id}">
          <span><strong>${h.label}</strong></span>
          <small style="color:#64748b">${h.sub}</small>
        </button>`
      )
      .join("");
  }
  searchResults.classList.remove("hidden");
});

searchResults.addEventListener("click", (e) => {
  const item = e.target.closest(".search-item");
  if (!item || !item.dataset.id) return;
  searchResults.classList.add("hidden");
  searchInput.value = "";

  if (item.dataset.type === "building") {
    openBuildingDetail(Number(item.dataset.id));
  } else {
    const s = SERVICES.find((x) => x.id === item.dataset.id);
    if (s) {
      showMobileMap();
      map.setView([s.lat, s.lng], 17);
      showToast(s.name);
    }
  }
});

// ============================================================
// 3. عرض الشريط الجانبي (الرئيسية)
// ============================================================
function renderUtilitySummary() {
  let waterCount = 0;
  let powerCount = 0;
  Object.values(outages).forEach((st) => {
    if (st.water) waterCount++;
    if (st.power) powerCount++;
  });

  const waterBtn = document.getElementById("utility-water-btn");
  const powerBtn = document.getElementById("utility-power-btn");
  document.getElementById("water-status-text").textContent =
    waterCount > 0 ? `بلاغ في ${waterCount} عمارة` : "لا توجد بلاغات";
  document.getElementById("power-status-text").textContent =
    powerCount > 0 ? `بلاغ في ${powerCount} عمارة` : "لا توجد بلاغات";

  waterBtn.classList.toggle("has-outage", waterCount > 0);
  powerBtn.classList.toggle("has-outage", powerCount > 0);
}

function renderMyBuildingCard() {
  const card = document.getElementById("my-building-card");
  if (!myBuildingId) {
    card.classList.add("hidden");
    return;
  }
  const b = BUILDINGS.find((x) => x.id === myBuildingId);
  if (!b) return;
  card.classList.remove("hidden");
  card.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <div>
        <span class="badge badge-warn">عمارتك المحفوظة</span>
        <div class="item-title" style="margin-top:4px;">عمارة ${b.id}</div>
        <div class="item-meta">${b.group}</div>
      </div>
      <button class="primary-btn" id="open-my-bldg-btn">فتح</button>
    </div>
  `;
  document.getElementById("open-my-bldg-btn").addEventListener("click", () => openBuildingDetail(b.id));
}

function renderBuildingsList() {
  document.getElementById("buildings-list").innerHTML = GROUPS.map(
    (g) => `<button class="chip" data-group="${g.id}">${g.startId}–${g.endId}</button>`
  ).join("");
}

function renderNews() {
  document.getElementById("news-count").textContent = NEWS.length;
  document.getElementById("news-list").innerHTML = NEWS.map(
    (n) => `
      <div class="card">
        <div class="item-title">${n.title}</div>
        <div class="item-meta">${n.date}</div>
        <div class="item-text">${n.text}</div>
      </div>`
  ).join("");
}

function renderPosts() {
  document.getElementById("posts-list").innerHTML = posts
    .map(
      (p) => `
      <div class="card">
        <div class="item-meta"><strong>${p.author}</strong> • ${p.time}</div>
        <div class="item-text">${p.text}</div>
        <div class="item-actions">
          <button class="secondary-btn" data-like="${p.id}">👍 أعجبني (${p.likes})</button>
        </div>
      </div>`
    )
    .join("");
}

function renderTechs() {
  document.getElementById("techs-list").innerHTML = TECHS.map(
    (t) => `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div class="item-title">${t.name}</div>
          <span class="badge badge-warn">★ ${t.rating}</span>
        </div>
        <div class="item-meta">${t.job}</div>
        <div class="item-actions">
          <a class="primary-btn" style="text-decoration:none" href="tel:${t.phone}">📞 ${t.phone}</a>
          <button class="secondary-btn" data-focus-tech="${t.id}">على الخريطة</button>
        </div>
      </div>`
  ).join("");
}

function renderServices() {
  document.getElementById("services-list").innerHTML = SERVICES.map(
    (s) => `
      <div class="card service-card" data-service="${s.id}">
        <div>
          <div class="item-title">${s.icon} ${s.name}</div>
          <div class="item-meta">${s.desc}</div>
        </div>
        <span style="color:#0f766e;font-weight:700">←</span>
      </div>`
  ).join("");
}

function renderEmergency() {
  document.getElementById("emergency-list").innerHTML = EMERGENCY.map(
    (em) => `
      <a class="emergency-card" href="tel:${em.number}">
        <span>${em.name}</span>
        <span>${em.number}</span>
      </a>`
  ).join("");
}

// ============================================================
// 4. تفاصيل العمارة
// ============================================================
function getEffectiveStreetSide(building) {
  if (!building) return "north";
  return (entranceOverrides[building.id] && entranceOverrides[building.id].side) || building.streetSide || "north";
}

function getDistanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function formatDistance(meters) {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} كم` : `${meters} م`;
}

// التوزيع الحقيقي لعمارات الإسكان الاجتماعي (24 شقة):
// أمامي (المدخل/الشارع): يمين (1,5,9,13,17,21) — شمال (4,8,12,16,20,24)
// خلفي (الحديقة):         يمين (3,7,11,15,19,23) — شمال (2,6,10,14,18,22)
function getApartmentOrientation(aptNum, building) {
  const floor = Math.ceil(aptNum / 4);
  const pos = ((aptNum - 1) % 4) + 1;
  const frontSide = getEffectiveStreetSide(building); // جهة المدخل/الشارع
  const opp = { north: "south", south: "north", east: "west", west: "east" };
  const rightSide = { north: "east", south: "west", east: "south", west: "north" };
  const leftSide = { north: "west", south: "east", east: "north", west: "south" };
  const backSide = opp[frontSide];

  const isFront = pos === 1 || pos === 4;
  const positionText = isFront ? "أمامي (على الواجهة)" : "خلفي";
  const sideLabel =
    pos === 1
      ? "أمامي يمين"
      : pos === 4
      ? "أمامي شمال"
      : pos === 3
      ? "خلفي يمين"
      : "خلفي شمال";

  const face1 = isFront ? frontSide : backSide;
  const face2 = pos === 1 || pos === 3 ? rightSide[frontSide] : leftSide[frontSide];
  const arDir = { north: "بحري", south: "قبلي", east: "شرقي", west: "غربي" };

  return {
    floor,
    pos,
    isFront,
    positionText,
    faces: [face1, face2],
    label: `${sideLabel} • ${arDir[face1]} ${arDir[face2]}`,
    badge: isFront ? "badge-ok" : "badge-warn"
  };
}

// حساب زاوية الشمس التقريبية لإحداثيات حدائق أكتوبر (altitude & azimuth) لـ 12 شهر
const MONTHS_AR = [
  { m: 1, name: "يناير", doy: 15 },
  { m: 2, name: "فبراير", doy: 46 },
  { m: 3, name: "مارس", doy: 74 },
  { m: 4, name: "أبريل", doy: 105 },
  { m: 5, name: "مايو", doy: 135 },
  { m: 6, name: "يونيو", doy: 166 },
  { m: 7, name: "يوليو", doy: 196 },
  { m: 8, name: "أغسطس", doy: 227 },
  { m: 9, name: "سبتمبر", doy: 258 },
  { m: 10, name: "أكتوبر", doy: 288 },
  { m: 11, name: "نوفمبر", doy: 319 },
  { m: 12, name: "ديسمبر", doy: 349 }
];

function getSunPosition(lat, hour, monthVal) {
  const mIdx = Number(monthVal);
  let doy = 74;
  if (mIdx >= 1 && mIdx <= 12) doy = MONTHS_AR[mIdx - 1].doy;
  else if (monthVal === "summer") doy = 172;
  else if (monthVal === "winter") doy = 355;

  const declination = 23.45 * Math.sin(((2 * Math.PI) / 365) * (doy - 81));
  const latRad = (lat * Math.PI) / 180;
  const decRad = (declination * Math.PI) / 180;
  const hourAngleRad = ((hour - 12) * 15 * Math.PI) / 180;

  const sinAlt =
    Math.sin(latRad) * Math.sin(decRad) +
    Math.cos(latRad) * Math.cos(decRad) * Math.cos(hourAngleRad);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const altitude = Math.round((altRad * 180) / Math.PI);

  const cosAz =
    (Math.sin(decRad) - Math.sin(altRad) * Math.sin(latRad)) /
    (Math.cos(altRad) * Math.cos(latRad) || 0.0001);
  let azimuth = (Math.acos(Math.max(-1, Math.min(1, cosAz))) * 180) / Math.PI;
  if (hour > 12) azimuth = 360 - azimuth;

  const sunlit = [];
  if (altitude > 2) {
    if (azimuth >= 285 || azimuth <= 75) sunlit.push("north");
    if (azimuth >= 15 && azimuth <= 165) sunlit.push("east");
    if (azimuth >= 105 && azimuth <= 255) sunlit.push("south");
    if (azimuth >= 195 && azimuth <= 345) sunlit.push("west");
  }
  return { altitude: Math.max(0, altitude), azimuth: Math.round(azimuth), sunlit };
}

function formatHourAr(h) {
  if (h === 12) return "12:00 ظ";
  return h < 12 ? `${h}:00 ص` : `${h - 12}:00 م`;
}

function faceLabelAr(face) {
  const mapAr = { north: "البحرية", south: "القبلية", east: "الشرقية", west: "الغربية" };
  return mapAr[face] || face;
}

function makeWindows(count, side) {
  let html = `<div class="win-grid${side ? " side" : ""}">`;
  for (let i = 0; i < count; i++) html += `<span class="win-cell"></span>`;
  return html + `</div>`;
}

// بلكونات بارزة بأرقام الشقق الحقيقية (أمامي: يمين 1,5..21 | شمال 4,8..24 — خلفي: يمين 3,7..23 | شمال 2,6..22)
function makeBalconies(isFront, hasShops, selApt) {
  const floors = hasShops ? [6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 1];
  let html = `<div class="balcony-grid">`;
  floors.forEach((f) => {
    const base = (f - 1) * 4;
    const rightNum = isFront ? base + 1 : base + 3;
    const leftNum = isFront ? base + 4 : base + 2;
    html += `<div class="balcony-cell${leftNum === selApt ? " active" : ""}" data-balc-apt="${leftNum}">${leftNum}</div>`;
    html += `<div class="stair-col"></div>`;
    html += `<div class="balcony-cell${rightNum === selApt ? " active" : ""}" data-balc-apt="${rightNum}">${rightNum}</div>`;
  });
  return html + `</div>`;
}

function renderFloorPlanSvg(aptNum, building) {
  const floor = Math.ceil(aptNum / 4);
  const base = (floor - 1) * 4;
  // التوزيع الصحيح حسب مخطط العمارات:
  // أمامي (مدخل/شارع): يمين = base+1 (1,5,9,13,17,21)، شمال = base+4 (4,8,12,16,20,24)
  // خلفي (حديقة):      يمين = base+3 (3,7,11,15,19,23)، شمال = base+2 (2,6,10,14,18,22)
  const frontRight = base + 1;
  const backLeft = base + 2;
  const backRight = base + 3;
  const frontLeft = base + 4;
  const isSel = (n) => (n === aptNum ? " selected" : "");
  const frontSide = getEffectiveStreetSide(building);
  const frontDirAr = { north: "شمال / بحري", south: "جنوب / قبلي", east: "شرق", west: "غرب" }[frontSide];

  return `
    <svg viewBox="0 0 320 206" class="floorplan-svg" aria-label="مخطط الدور">
      <text x="160" y="14" text-anchor="middle" class="fp-label" style="fill:#166534;font-weight:800">🛣️ الواجهة الأمامية والمدخل (${frontDirAr})</text>
      <text x="160" y="198" text-anchor="middle" class="fp-label" style="fill:#b45309;font-weight:700">🌳 الواجهة الخلفية (الحديقة)</text>
      <text x="308" y="104" text-anchor="middle" class="fp-label" transform="rotate(90 308 104)">يمين</text>
      <text x="12" y="104" text-anchor="middle" class="fp-label" transform="rotate(-90 12 104)">شمال</text>

      <!-- أمامي يمين (1,5,9,13,17,21) -->
      <rect x="172" y="24" width="120" height="64" rx="8" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5" class="fp-apt${isSel(frontRight)}" data-apt="${frontRight}" />
      <text x="232" y="48" text-anchor="middle" class="fp-apt-text${isSel(frontRight)}">شقة ${frontRight}</text>
      <text x="232" y="63" text-anchor="middle" class="fp-label" style="${frontRight === aptNum ? "fill:#dcfce7" : "fill:#166534"}">أمامي (واجهة)</text>
      <text x="232" y="77" text-anchor="middle" class="fp-label" style="${frontRight === aptNum ? "fill:#dcfce7" : ""}">يمين المدخل</text>

      <!-- أمامي شمال (4,8,12,16,20,24) -->
      <rect x="28" y="24" width="120" height="64" rx="8" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5" class="fp-apt${isSel(frontLeft)}" data-apt="${frontLeft}" />
      <text x="88" y="48" text-anchor="middle" class="fp-apt-text${isSel(frontLeft)}">شقة ${frontLeft}</text>
      <text x="88" y="63" text-anchor="middle" class="fp-label" style="${frontLeft === aptNum ? "fill:#dcfce7" : "fill:#166534"}">أمامي (واجهة)</text>
      <text x="88" y="77" text-anchor="middle" class="fp-label" style="${frontLeft === aptNum ? "fill:#dcfce7" : ""}">شمال المدخل</text>

      <!-- السلم والمصعد -->
      <rect x="115" y="92" width="90" height="16" rx="4" fill="#cbd5e1" />
      <text x="160" y="104" text-anchor="middle" class="fp-label">سلم + مدخل</text>

      <!-- خلفي شمال (2,6,10,14,18,22) -->
      <rect x="28" y="112" width="120" height="64" rx="8" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5" class="fp-apt${isSel(backLeft)}" data-apt="${backLeft}" />
      <text x="88" y="136" text-anchor="middle" class="fp-apt-text${isSel(backLeft)}">شقة ${backLeft}</text>
      <text x="88" y="151" text-anchor="middle" class="fp-label" style="${backLeft === aptNum ? "fill:#dcfce7" : "fill:#b45309"}">خلفي</text>
      <text x="88" y="165" text-anchor="middle" class="fp-label" style="${backLeft === aptNum ? "fill:#dcfce7" : ""}">شمال</text>

      <!-- خلفي يمين (3,7,11,15,19,23) -->
      <rect x="172" y="112" width="120" height="64" rx="8" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5" class="fp-apt${isSel(backRight)}" data-apt="${backRight}" />
      <text x="232" y="136" text-anchor="middle" class="fp-apt-text${isSel(backRight)}">شقة ${backRight}</text>
      <text x="232" y="151" text-anchor="middle" class="fp-label" style="${backRight === aptNum ? "fill:#dcfce7" : "fill:#b45309"}">خلفي</text>
      <text x="232" y="165" text-anchor="middle" class="fp-label" style="${backRight === aptNum ? "fill:#dcfce7" : ""}">يمين</text>
    </svg>
  `;
}

function updateBuildingFocusOverlay(building) {
  focusLayer.clearLayers();
  if (!building) return;

  L.circle([building.lat, building.lng], {
    radius: 26,
    color: "#0f172a",
    weight: 2,
    fillColor: "#facc15",
    fillOpacity: 0.22
  }).addTo(focusLayer);

  const side = getEffectiveStreetSide(building);
  const offLat = side === "north" ? 0.00018 : side === "south" ? -0.00018 : 0;
  const offLng = side === "east" ? 0.00022 : side === "west" ? -0.00022 : 0;
  const entIcon = L.divIcon({
    className: "",
    html: `<div class="entrance-pin">المدخل المتوقع</div>`,
    iconSize: [86, 20],
    iconAnchor: [43, 10]
  });
  L.marker([building.lat + offLat, building.lng + offLng], { icon: entIcon, interactive: false }).addTo(focusLayer);
}

function openBuildingDetail(id) {
  const b = BUILDINGS.find((x) => x.id === id);
  if (!b) return;
  const isNewBuilding = currentBuildingId !== id;
  if (isNewBuilding) {
    selectedApt = 1;
  }
  currentBuildingId = id;
  history.replaceState(null, "", `#${b.id}`);

  map.setView([b.lat, b.lng], 18);
  updateBuildingFocusOverlay(b);
  renderMarkers();

  // إظهار لوحة تفاصيل العمارة حتى لو المستخدم على الموبايل/شاشة ضيقة في وضع الخريطة
  document.body.classList.remove("mobile-map-mode");
  document.querySelectorAll(".mobile-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.tab === "home");
  });

  document.getElementById("sidebar-home").classList.add("hidden");
  const detail = document.getElementById("sidebar-detail");
  detail.classList.remove("hidden");
  if (isNewBuilding) {
    detail.scrollTop = 0;
  }

  const st = getBuildingStatus(b.id);
  const bComments = comments[b.id] || [];
  const mapsUrl = `https://www.google.com/maps?q=${b.lat},${b.lng}`;
  const shareText = encodeURIComponent(`موقع عمارة ${b.id} (${b.group}): ${mapsUrl}`);
  const isMine = myBuildingId === b.id;

  let aptButtons = "";
  for (let i = 1; i <= 24; i++) {
    aptButtons += `<button class="apt-btn${i === selectedApt ? " active" : ""}" data-apt="${i}">${i}</button>`;
  }
  const firstOri = getApartmentOrientation(selectedApt, b);
  const nearestServices = SERVICES.map((s) => ({
    ...s,
    dist: getDistanceMeters(b.lat, b.lng, s.lat, s.lng)
  }))
    .sort((a, c) => a.dist - c.dist)
    .slice(0, 4);
  const bPhotos = buildingPhotos[b.id] || [];
  const savedDeliv = deliveryInfo[b.id] || { apt: selectedApt, floor: firstOri.floor, landmark: "", phone: "" };
  const entState = entranceOverrides[b.id] || { confirmed: false, side: getEffectiveStreetSide(b) };
  const entranceSideNames = { north: "الشمال (بحري)", south: "الجنوب (قبلي)", east: "الشرق", west: "الغرب" };
  const centerDist = formatDistance(getDistanceMeters(b.lat, b.lng, 29.929662, 31.015038));

  detail.innerHTML = `
    <div class="detail-top">
      <button class="secondary-btn" id="back-home-btn" style="background:#fff;border-color:#cbd5e1;">✕ إغلاق / رجوع</button>
      <button class="${isMine ? "primary-btn" : "secondary-btn"}" id="toggle-mine-btn">
        ${isMine ? "★ عمارتي" : "☆ هذه عمارتي"}
      </button>
    </div>

    <div class="card">
      <div class="bldg-page-head">
        <div class="bldg-num-badge">${b.id}</div>
        <div style="flex:1;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <h2 style="font-size:19px;">عمارة ${b.id} ${isMine ? '<span class="badge badge-warn">عمارتي</span>' : ""} ${b.hasShops ? '<span class="badge badge-primary">بها محلات</span>' : ""}</h2>
            <span class="badge ${b.lit ? "badge-ok" : "badge-warn"}">${b.lit ? "منوّرة" : "قيد الإشغال"}</span>
          </div>
          <div class="item-meta" style="margin-top:3px;">
            <span>${b.group}</span> • <span>${b.contractor}</span> • <span>${b.floors} أدوار</span>
          </div>
        </div>
      </div>
      <div class="detail-actions" style="margin-top:12px;">
        <a class="primary-btn" target="_blank" href="${mapsUrl}">🗺️ Google Maps</a>
        <a class="secondary-btn" target="_blank" href="https://wa.me/?text=${shareText}">📤 مشاركة واتساب</a>
        <button class="secondary-btn" id="copy-coords-btn">📋 نسخ الإحداثيات</button>
        <a class="secondary-btn" target="_blank" href="${b.whatsapp}">💬 جروب العمارة</a>
      </div>
    </div>

    <div class="card">
      <div class="item-title">حالة المياه والكهرباء (إبلاغ السكان)</div>
      <div class="utility-grid" style="margin-top:8px;">
        <button class="utility-btn ${st.water ? "has-outage" : ""}" id="report-water-btn">
          <span class="utility-icon">💧</span>
          <div><strong>المياه</strong><small>${st.water ? "مقطوعة (اضغط لإلغاء البلاغ)" : "شغالة (أبلغ عن انقطاع)"}</small></div>
        </button>
        <button class="utility-btn ${st.power ? "has-outage" : ""}" id="report-power-btn">
          <span class="utility-icon">⚡</span>
          <div><strong>الكهرباء</strong><small>${st.power ? "مقطوعة (اضغط لإلغاء البلاغ)" : "شغالة (أبلغ عن انقطاع)"}</small></div>
        </button>
      </div>
    </div>

    <div class="card">
      <div class="item-title">عرض 3D للواجهة وحساب زاوية الشمس</div>
      <div class="item-meta">اسحب العمارة للتدوير • الموقع: حدائق أكتوبر (${b.lat.toFixed(2)}°N)</div>
      <div class="viewer-stage" id="viewer-stage">
        <span class="compass-label" id="sun-compass-label">زاوية الشمس</span>
        <div class="sun-orb" id="sun-orb"></div>
        <div class="bldg-3d" id="bldg-3d" style="transform: rotateX(${rotX}deg) rotateY(${rotY}deg);">
          <div class="bldg-face face-front" data-face="south">
            <span class="face-tag">أمامي (واجهة)</span>
            ${makeBalconies(true, b.hasShops, selectedApt)}
            ${b.hasShops ? '<div class="shops-strip">محلات تجارية (الأرضي)</div>' : ""}
          </div>
          <div class="bldg-face face-back" data-face="north">
            <span class="face-tag">خلفي (حديقة)</span>
            ${makeBalconies(false, b.hasShops, selectedApt)}
            ${b.hasShops ? '<div class="shops-strip">محلات تجارية (الأرضي)</div>' : ""}
          </div>
          <div class="bldg-face face-right" data-face="east">
            <span class="face-tag">شرقي</span>
            ${makeWindows(18, true)}
          </div>
          <div class="bldg-face face-left" data-face="west">
            <span class="face-tag">غربي</span>
            ${makeWindows(18, true)}
          </div>
          <div class="bldg-face face-roof">عمارة ${b.id}</div>
        </div>
      </div>
      <div class="preset-row" id="preset-row">
        <button class="preset-btn" data-rx="-18" data-ry="-28">منظور 3D</button>
        <button class="preset-btn" data-rx="-8" data-ry="180">بحري</button>
        <button class="preset-btn" data-rx="-8" data-ry="0">قبلي</button>
        <button class="preset-btn" data-rx="-8" data-ry="-90">شرقي</button>
        <button class="preset-btn" data-rx="-8" data-ry="90">غربي</button>
      </div>
      <div class="sun-controls">
        <div class="sun-row">
          <span>الساعة: <strong id="sun-hour-label">${formatHourAr(sunHour)}</strong></span>
          <input type="range" id="sun-hour-slider" min="6" max="18" step="1" value="${sunHour}" />
        </div>
        <div class="sun-row">
          <span>الشهر:</span>
          <select id="sun-season-select" style="flex:1;padding:4px 8px;border:1px solid var(--border);border-radius:8px;font-family:inherit;font-size:12px;">
            ${MONTHS_AR.map((mo) => `<option value="${mo.m}"${String(sunSeason) === String(mo.m) ? " selected" : ""}>${mo.name}</option>`).join("")}
          </select>
        </div>
        <div class="sun-summary" id="sun-summary"></div>
      </div>
    </div>

    <div class="card">
      <div class="item-title">مخطط شكل الشقق واتجاه شقتك (بحري / قبلي)</div>
      <div class="item-meta">اختر رقم الشقة (1 – 24) أو اضغط مباشرة على المخطط:</div>
      <div class="floorplan-wrap" id="floorplan-wrap">${renderFloorPlanSvg(selectedApt, b)}</div>
      <div class="orientation-grid" id="orientation-grid">${aptButtons}</div>
      <div class="orientation-result" id="orientation-result">
        شقة ${selectedApt} (الدور ${firstOri.floor}): <span class="badge ${firstOri.badge}">${firstOri.label}</span>
      </div>
    </div>

    <div class="card">
      <div class="item-title">📦 عنواني للدليفري</div>
      <div class="item-meta">جهّز رسالة جاهزة باللوكيشن لمندوب التوصيل أو الضيوف:</div>
      <form id="delivery-form" class="form-card" style="margin-top:8px;">
        <div class="tool-btn-row" style="margin-top:0;">
          <input type="number" id="deliv-apt" min="1" max="24" placeholder="رقم الشقة" value="${savedDeliv.apt || ""}" />
          <input type="number" id="deliv-floor" min="0" max="6" placeholder="الدور" value="${savedDeliv.floor || ""}" />
        </div>
        <input type="text" id="deliv-landmark" placeholder="علامة مميزة (مثال: بجوار المسجد)" value="${savedDeliv.landmark || ""}" />
        <input type="tel" id="deliv-phone" placeholder="رقم التواصل (اختياري)" value="${savedDeliv.phone || ""}" />
        <button type="submit" class="primary-btn">تجهيز وحفظ رسالة الدليفري</button>
      </form>
      <div id="delivery-preview" class="generated-msg hidden"></div>
      <div id="delivery-actions" class="detail-actions hidden" style="margin-top:8px;">
        <button class="secondary-btn" id="copy-deliv-btn">📋 نسخ الرسالة</button>
        <a class="primary-btn" id="wa-deliv-link" target="_blank" href="#">📤 إرسال واتساب</a>
      </div>
    </div>

    <div class="card">
      <div class="item-title">🚪 هل هذا هو المدخل الصحيح؟</div>
      <div class="item-meta">المدخل الحالي: <strong id="entrance-current-label">${entranceSideNames[entState.side] || entState.side}</strong> ${entState.confirmed ? '<span class="badge badge-ok">مؤكد</span>' : ""}</div>
      <div class="tool-btn-row">
        <button class="primary-btn" id="confirm-entrance-btn">✓ نعم، صحيح</button>
        <button class="secondary-btn" id="change-entrance-btn">لا، مكان آخر</button>
      </div>
      <div id="entrance-picker" class="entrance-grid hidden">
        <button class="secondary-btn" data-ent-side="north">جهة الشمال (بحري)</button>
        <button class="secondary-btn" data-ent-side="south">جهة الجنوب (قبلي)</button>
        <button class="secondary-btn" data-ent-side="east">جهة الشرق</button>
        <button class="secondary-btn" data-ent-side="west">جهة الغرب</button>
      </div>
    </div>

    <div class="card">
      <div class="item-title">🚑 العنوان للإسعاف والمطافئ</div>
      <div class="emergency-read-box">
        <strong>اقرأ هذا العنوان لهم:</strong><br>
        حدائق أكتوبر — مشروع الغابة الشجرية (810 عمارة)، <strong>${b.group}</strong>، <strong>عمارة رقم ${b.id}</strong>.<br>
        تنفيذ: ${b.contractor} — تبعد حوالي <strong>${centerDist}</strong> عن المدخل الشمالي.<br>
        الإحداثيات: <code>${b.lat}, ${b.lng}</code>
      </div>
      <div class="emergency-call-row">
        <a href="tel:123">إسعاف 123</a>
        <a href="tel:180">مطافئ 180</a>
        <a href="tel:122">شرطة 122</a>
      </div>
      <button class="secondary-btn" id="copy-em-coords-btn" style="width:100%;margin-top:8px;">📋 نسخ اللوكيشن للطوارئ</button>
    </div>

    <div class="card">
      <div class="item-title">📷 صور العمارة (${bPhotos.length})</div>
      <div class="item-meta">أضف صورًا خارجية للعمارة (تُحفظ محليًا على جهازك):</div>
      <label class="secondary-btn" style="display:inline-block;margin-top:8px;cursor:pointer;">
        + اختر صورة
        <input type="file" id="bldg-photo-input" accept="image/*" class="hidden" />
      </label>
      <div class="photo-strip" id="bldg-photo-strip">
        ${bPhotos.length === 0 ? `<span class="hint">لا توجد صور بعد.</span>` : bPhotos.map((src, i) => `<img src="${src}" class="photo-thumb" alt="صورة ${i + 1}" />`).join("")}
      </div>
    </div>

    <div class="card">
      <div class="item-title">📍 الأقرب إليها على المخطط</div>
      <div class="nearest-list" id="nearest-services-list">
        ${nearestServices
          .map(
            (s) => `
          <div class="nearest-item" data-nearest="${s.id}">
            <span><strong>${s.icon} ${s.name}</strong></span>
            <span class="badge badge-primary">${formatDistance(s.dist)}</span>
          </div>`
          )
          .join("")}
      </div>
    </div>

    <div class="card">
      <div class="item-title">🧭 قريب منها خارج المشروع (Google Maps)</div>
      <div class="nearby-ext-grid">
        ${["صيدلية", "مستشفى", "سوبر ماركت", "مخبز", "مطعم", "بنزينة", "صراف آلي", "مدرسة"]
          .map(
            (term) =>
              `<a class="nearby-ext-pill" target="_blank" href="https://www.google.com/maps/search/${encodeURIComponent(term)}/@${b.lat},${b.lng},16z">${term}</a>`
          )
          .join("")}
      </div>
    </div>

    <div class="card">
      <div class="item-title">تعليقات السكان (${bComments.length})</div>
      <form id="bldg-comment-form" class="form-card" style="margin-top:8px;">
        <input type="text" id="comment-author" placeholder="اسمك" required />
        <textarea id="comment-text" rows="2" placeholder="اكتب ملاحظة عن العمارة…" required></textarea>
        <button type="submit" class="primary-btn">إضافة تعليق</button>
      </form>
      <div class="stack-list" style="margin-top:10px;">
        ${
          bComments.length === 0
            ? `<div class="hint">لا توجد تعليقات بعد.</div>`
            : bComments
                .map(
                  (c) => `
                <div style="border-top:1px solid var(--border);padding-top:8px;">
                  <div class="item-meta"><strong>${c.author}</strong> • ${c.time}</div>
                  <div class="item-text">${c.text}</div>
                </div>`
                )
                .join("")
        }
      </div>
    </div>
  `;

  document.getElementById("back-home-btn").addEventListener("click", () => {
    currentBuildingId = null;
    updateBuildingFocusOverlay(null);
    history.replaceState(null, "", window.location.pathname);
    detail.classList.add("hidden");
    document.getElementById("sidebar-home").classList.remove("hidden");
    renderMarkers();
  });

  document.getElementById("toggle-mine-btn").addEventListener("click", () => {
    myBuildingId = myBuildingId === b.id ? null : b.id;
    saveJSON(STORAGE_KEYS.myBuilding, myBuildingId);
    renderMyBuildingCard();
    renderMarkers();
    openBuildingDetail(b.id);
    showToast(myBuildingId === b.id ? "تم حفظ العمارة كعمارتك" : "تم إلغاء الحفظ");
  });

  document.getElementById("copy-coords-btn").addEventListener("click", () => {
    const text = `${b.lat}, ${b.lng}`;
    navigator.clipboard?.writeText(text);
    showToast(`تم نسخ الإحداثيات: ${text}`);
  });

  document.getElementById("report-water-btn").addEventListener("click", () => toggleOutage(b.id, "water"));
  document.getElementById("report-power-btn").addEventListener("click", () => toggleOutage(b.id, "power"));

  function updateSunUI() {
    const pos = getSunPosition(b.lat, sunHour, sunSeason);
    const orb = document.getElementById("sun-orb");
    const stage = document.getElementById("viewer-stage");
    const compass = document.getElementById("sun-compass-label");
    const summary = document.getElementById("sun-summary");
    if (!orb || !stage) return;

    const progress = (sunHour - 6) / 12;
    const leftPct = 88 - progress * 76;
    const topPct = Math.max(8, 74 - (pos.altitude / 90) * 62);
    orb.style.left = `${leftPct}%`;
    orb.style.top = `${topPct}%`;
    orb.style.opacity = pos.altitude > 0 ? "1" : "0.15";
    stage.classList.toggle("dusk", sunHour <= 7 || sunHour >= 17);

    document.getElementById("sun-hour-label").textContent = formatHourAr(sunHour);
    compass.textContent = `ارتفاع الشمس: ${pos.altitude}° | اتجاه: ${pos.azimuth}°`;

    detail.querySelectorAll(".bldg-face[data-face]").forEach((el) => {
      const f = el.getAttribute("data-face");
      const lit = pos.sunlit.includes(f);
      el.classList.toggle("sunlit", lit);
      el.classList.toggle("shaded", !lit);
    });

    const curOri = getApartmentOrientation(selectedApt, b);
    const aptHit = curOri.faces.some((f) => pos.sunlit.includes(f));
    const facesText = pos.sunlit.length ? pos.sunlit.map(faceLabelAr).join(" و") : "لا توجد (غروب/فجر)";
    summary.innerHTML =
      `<strong>الواجهات المشمسة الآن:</strong> ${facesText}.<br>` +
      `<strong>شقة ${selectedApt} (${curOri.positionText}):</strong> ${aptHit ? "☀️ تصلها شمس مباشرة الآن" : "🌤️ في الظل الآن (إضاءة طبيعية هادئة)"}.`;
  }

  function selectApartment(num) {
    selectedApt = num;
    document.querySelectorAll(".apt-btn").forEach((x) => {
      x.classList.toggle("active", Number(x.dataset.apt) === num);
    });
    detail.querySelectorAll("[data-balc-apt]").forEach((el) => {
      el.classList.toggle("active", Number(el.getAttribute("data-balc-apt")) === num);
    });
    document.getElementById("floorplan-wrap").innerHTML = renderFloorPlanSvg(num, b);
    const ori = getApartmentOrientation(num, b);
    document.getElementById("orientation-result").innerHTML =
      `شقة ${num} (الدور ${ori.floor}): <span class="badge ${ori.badge}">${ori.label}</span>`;
    updateSunUI();
  }

  detail.querySelectorAll("[data-balc-apt]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      selectApartment(Number(el.getAttribute("data-balc-apt")));
    });
  });

  // Drag to rotate 3D building
  const stage = document.getElementById("viewer-stage");
  const cube = document.getElementById("bldg-3d");
  let dragging = false;
  let startX = 0;
  let startY = 0;

  stage.addEventListener("pointerdown", (e) => {
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    rotY += (e.clientX - startX) * 0.6;
    rotX = Math.max(-55, Math.min(20, rotX - (e.clientY - startY) * 0.4));
    startX = e.clientX;
    startY = e.clientY;
    cube.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  });
  window.addEventListener("pointerup", () => {
    dragging = false;
  });

  document.getElementById("preset-row").addEventListener("click", (e) => {
    const btn = e.target.closest(".preset-btn");
    if (!btn) return;
    rotX = Number(btn.dataset.rx);
    rotY = Number(btn.dataset.ry);
    cube.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  });

  document.getElementById("sun-hour-slider").addEventListener("input", (e) => {
    sunHour = Number(e.target.value);
    updateSunUI();
  });

  document.getElementById("sun-season-select").addEventListener("change", (e) => {
    sunSeason = e.target.value;
    updateSunUI();
  });

  document.getElementById("floorplan-wrap").addEventListener("click", (e) => {
    const apt = e.target.closest("[data-apt]");
    if (!apt) return;
    selectApartment(Number(apt.getAttribute("data-apt")));
  });

  document.getElementById("orientation-grid").addEventListener("click", (e) => {
    const btn = e.target.closest(".apt-btn");
    if (!btn) return;
    selectApartment(Number(btn.dataset.apt));
  });

  updateSunUI();

  // --- عنواني للدليفري ---
  function renderDeliveryPreview(info) {
    const ori = getApartmentOrientation(Number(info.apt) || selectedApt, b);
    const msg =
      `عنوان التوصيل — عمارة ${b.id} (${b.group})\n` +
      `الدور: ${info.floor || ori.floor} | شقة: ${info.apt || selectedApt} (${ori.positionText})\n` +
      (info.landmark ? `علامة مميزة: ${info.landmark}\n` : "") +
      (info.phone ? `للتواصل: ${info.phone}\n` : "") +
      `الموقع على الخريطة: ${mapsUrl}`;
    const preview = document.getElementById("delivery-preview");
    const actions = document.getElementById("delivery-actions");
    preview.textContent = msg;
    preview.classList.remove("hidden");
    actions.classList.remove("hidden");
    document.getElementById("wa-deliv-link").setAttribute("href", `https://wa.me/?text=${encodeURIComponent(msg)}`);
    return msg;
  }

  let lastDeliveryMsg = deliveryInfo[b.id] ? renderDeliveryPreview(deliveryInfo[b.id]) : "";

  document.getElementById("delivery-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const info = {
      apt: document.getElementById("deliv-apt").value.trim(),
      floor: document.getElementById("deliv-floor").value.trim(),
      landmark: document.getElementById("deliv-landmark").value.trim(),
      phone: document.getElementById("deliv-phone").value.trim()
    };
    deliveryInfo[b.id] = info;
    saveJSON(STORAGE_KEYS.delivery, deliveryInfo);
    lastDeliveryMsg = renderDeliveryPreview(info);
    showToast("تم تجهيز وحفظ رسالة الدليفري");
  });

  document.getElementById("copy-deliv-btn").addEventListener("click", () => {
    if (!lastDeliveryMsg) return;
    navigator.clipboard?.writeText(lastDeliveryMsg);
    showToast("تم نسخ رسالة الدليفري");
  });

  // --- تأكيد وتصحيح المدخل ---
  document.getElementById("confirm-entrance-btn").addEventListener("click", () => {
    entranceOverrides[b.id] = { confirmed: true, side: getEffectiveStreetSide(b) };
    saveJSON(STORAGE_KEYS.entrances, entranceOverrides);
    openBuildingDetail(b.id);
    showToast("شكرًا! تم تأكيد مدخل العمارة");
  });

  document.getElementById("change-entrance-btn").addEventListener("click", () => {
    document.getElementById("entrance-picker").classList.toggle("hidden");
  });

  document.getElementById("entrance-picker").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-ent-side]");
    if (!btn) return;
    entranceOverrides[b.id] = { confirmed: true, side: btn.dataset.entSide };
    saveJSON(STORAGE_KEYS.entrances, entranceOverrides);
    openBuildingDetail(b.id);
    showToast("تم تحديث جهة المدخل والمخطط");
  });

  // --- نسخ اللوكيشن للطوارئ ---
  document.getElementById("copy-em-coords-btn").addEventListener("click", () => {
    const emText = `عمارة ${b.id} (${b.group}) — مشروع الغابة الشجرية، حدائق أكتوبر: ${mapsUrl}`;
    navigator.clipboard?.writeText(emText);
    showToast("تم نسخ عنوان الطوارئ");
  });

  // --- صور العمارة محليًا ---
  document.getElementById("bldg-photo-input").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (!buildingPhotos[b.id]) buildingPhotos[b.id] = [];
        if (buildingPhotos[b.id].length >= 6) {
          showToast("الحد الأقصى 6 صور لكل عمارة");
          return;
        }
        buildingPhotos[b.id].push(reader.result);
        saveJSON(STORAGE_KEYS.photos, buildingPhotos);
        openBuildingDetail(b.id);
        showToast("تم حفظ الصورة محليًا");
      } catch {
        showToast("حجم الصورة كبير للتخزين المحلي");
      }
    };
    reader.readAsDataURL(file);
  });

  // --- أقرب الخدمات للعمارة ---
  document.getElementById("nearest-services-list").addEventListener("click", (e) => {
    const item = e.target.closest("[data-nearest]");
    if (!item) return;
    const s = SERVICES.find((x) => x.id === item.dataset.nearest);
    if (s) {
      showMobileMap();
      map.setView([s.lat, s.lng], 17);
      showToast(`${s.icon} ${s.name}`);
    }
  });

  document.getElementById("bldg-comment-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const author = document.getElementById("comment-author").value.trim();
    const text = document.getElementById("comment-text").value.trim();
    if (!author || !text) return;
    if (!comments[b.id]) comments[b.id] = [];
    comments[b.id].unshift({ author, text, time: "الآن" });
    saveJSON(STORAGE_KEYS.comments, comments);
    openBuildingDetail(b.id);
    showToast("تم إضافة تعليقك");
  });
}

function toggleOutage(bldgId, type) {
  if (!outages[bldgId]) outages[bldgId] = { water: false, power: false };
  outages[bldgId][type] = !outages[bldgId][type];
  saveJSON(STORAGE_KEYS.outages, outages);
  renderUtilitySummary();
  renderMarkers();
  openBuildingDetail(bldgId);
  showToast("تم تحديث حالة المرافق");
}

// ============================================================
// 5. أحداث عامة وتنقل الموبايل
// ============================================================
document.getElementById("post-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const author = document.getElementById("post-author").value.trim();
  const text = document.getElementById("post-text").value.trim();
  if (!author || !text) return;
  const topicEl = document.getElementById("post-topic-select");
  const topic = topicEl ? topicEl.value : "مرافق وخدمات";
  posts.unshift({ id: "p" + Date.now(), author, time: "الآن", text, topic, likes: 0 });
  saveJSON(STORAGE_KEYS.posts, posts);
  e.target.reset();
  renderPosts();
  showToast("تم نشر الرسالة للجيران");
});

document.getElementById("posts-list").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-like]");
  if (!btn) return;
  const p = posts.find((x) => x.id === btn.dataset.like);
  if (p) {
    p.likes++;
    saveJSON(STORAGE_KEYS.posts, posts);
    renderPosts();
  }
});

document.getElementById("services-list").addEventListener("click", (e) => {
  const card = e.target.closest(".service-card");
  if (!card) return;
  const s = SERVICES.find((x) => x.id === card.dataset.service);
  if (s) {
    showMobileMap();
    map.setView([s.lat, s.lng], 17);
    showToast(s.name);
  }
});

document.getElementById("techs-list").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-focus-tech]");
  if (!btn) return;
  const t = TECHS.find((x) => x.id === btn.dataset.focusTech);
  if (t) {
    showMobileMap();
    map.setView([t.lat, t.lng], 17);
    showToast(t.name);
  }
});

document.getElementById("buildings-list").addEventListener("click", (e) => {
  const chip = e.target.closest("[data-group]");
  if (!chip) return;
  const g = GROUPS.find((x) => x.id === Number(chip.dataset.group));
  if (g) {
    showMobileMap();
    map.setView([g.lat, g.lng], 18);
    showToast(`${g.name} (${g.contractor})`);
  }
});

document.getElementById("show-buildings-btn").addEventListener("click", () => {
  document.getElementById("buildings-section").classList.remove("hidden");
  document.getElementById("buildings-section").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("hide-buildings-btn").addEventListener("click", () => {
  document.getElementById("buildings-section").classList.add("hidden");
});

document.querySelectorAll("[data-scroll]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById(btn.dataset.scroll)?.scrollIntoView({ behavior: "smooth" });
  });
});

document.getElementById("home-install-tip")?.addEventListener("click", () => {
  showToast("للتثبيت على الهاتف: قائمة المتصفح ← إضافة للشاشة الرئيسية");
});

document.getElementById("utility-water-btn").addEventListener("click", () => filterToOutage());
document.getElementById("utility-power-btn").addEventListener("click", () => filterToOutage());

function filterToOutage() {
  activeFilter = "outage";
  document.querySelectorAll(".filter-pill").forEach((p) => {
    p.classList.toggle("active", p.dataset.filter === "outage");
  });
  renderMarkers();
  showMobileMap();
  showToast("تم عرض العمارات التي بها بلاغات");
}

document.getElementById("refresh-btn").addEventListener("click", () => location.reload());

function showMobileMap() {
  if (window.innerWidth <= 820) {
    document.body.classList.add("mobile-map-mode");
    document.querySelectorAll(".mobile-tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === "map"));
    setTimeout(() => map.invalidateSize(), 150);
  }
}

document.querySelectorAll(".mobile-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".mobile-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const target = tab.dataset.tab;
    if (target === "map") {
      document.body.classList.add("mobile-map-mode");
      setTimeout(() => map.invalidateSize(), 150);
    } else {
      document.body.classList.remove("mobile-map-mode");
      if (target === "home") {
        currentBuildingId = null;
        updateBuildingFocusOverlay(null);
        history.replaceState(null, "", window.location.pathname);
        document.getElementById("sidebar-detail").classList.add("hidden");
        document.getElementById("sidebar-home").classList.remove("hidden");
        renderMarkers();
      } else {
        document.getElementById("sidebar-detail").classList.add("hidden");
        document.getElementById("sidebar-home").classList.remove("hidden");
        document.getElementById(`${target}-section`)?.scrollIntoView({ behavior: "smooth" });
      }
    }
  });
});

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => el.classList.add("hidden"), 2400);
}

// تشغيل أولي
renderUtilitySummary();
renderMyBuildingCard();
renderBuildingsList();
renderNews();
renderPosts();
renderTechs();
renderServices();
renderEmergency();
renderMarkers();

// دعم فتح رابط مباشر لأي عمارة مثل #470
const initialHashId = Number(window.location.hash.replace("#", ""));
if (initialHashId >= 1 && initialHashId <= TOTAL_BUILDINGS) {
  openBuildingDetail(initialHashId);
}
