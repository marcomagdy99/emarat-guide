// ============================================================
// خريطة 3D حقيقية باستخدام MapLibre GL JS (WebGL)
// ترفع الـ 810 عمارة كمجسمات حقيقية فوق الطرق والمناطق الخضراء
// ============================================================

let map3d = null;
let is3dMode = false;

function buildBuildingFootprint(b) {
  // مسقط معماري حقيقي بشكل H (عمارة 4 شقق مع فتحة السلم والمدخل الأمامي والخلفي)
  const dy = 0.000108;
  const dx = 0.000150;
  const nw = 0.000038;
  const nd = 0.000032;
  const ring = [
    [b.lng - dx, b.lat + dy],
    [b.lng - nw, b.lat + dy],
    [b.lng - nw, b.lat + dy - nd],
    [b.lng + nw, b.lat + dy - nd],
    [b.lng + nw, b.lat + dy],
    [b.lng + dx, b.lat + dy],
    [b.lng + dx, b.lat - dy],
    [b.lng + nw, b.lat - dy],
    [b.lng + nw, b.lat - dy + nd],
    [b.lng - nw, b.lat - dy + nd],
    [b.lng - nw, b.lat - dy],
    [b.lng - dx, b.lat - dy],
    [b.lng - dx, b.lat + dy]
  ];
  return ring;
}

function getBuildingsGeoJSON() {
  return {
    type: "FeatureCollection",
    features: BUILDINGS.map((b) => {
      const st = getBuildingStatus(b.id);
      const hasOutage = st.water || st.power;
      let color = "#e6d5b8"; // لون عمارات الإسكان الاجتماعي البيج الواقعي
      if (currentBuildingId === b.id) color = "#facc15";
      else if (hasOutage) color = "#dc2626";
      else if (myBuildingId === b.id) color = "#f59e0b";
      else if (nightMode && b.lit) color = "#fbbf24";
      else if (nightMode) color = "#334155";

      return {
        type: "Feature",
        properties: {
          id: b.id,
          label: String(b.id),
          height: (b.floors || 6) * 3.4,
          color
        },
        geometry: {
          type: "Polygon",
          coordinates: [buildBuildingFootprint(b)]
        }
      };
    })
  };
}

function getRoadsGeoJSON() {
  return {
    type: "FeatureCollection",
    features: ROADS.map((r) => ({
      type: "Feature",
      properties: { type: r.type, name: r.name },
      geometry: {
        type: "LineString",
        coordinates: r.coords.map((c) => [c[1], c[0]])
      }
    }))
  };
}

function getGreenGeoJSON() {
  return {
    type: "FeatureCollection",
    features: GREEN_AREAS.map((a) => ({
      type: "Feature",
      properties: { name: a.name },
      geometry: {
        type: "Polygon",
        coordinates: [a.coords.map((c) => [c[1], c[0]])]
      }
    }))
  };
}

function getTreesGeoJSON() {
  const features = [];
  if (typeof TREES === "undefined") return { type: "FeatureCollection", features };
  const rLat = 0.00009;
  const rLng = 0.00011;
  TREES.forEach(([lat, lng]) => {
    const ring = [];
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ring.push([lng + Math.cos(a) * rLng, lat + Math.sin(a) * rLat]);
    }
    features.push({
      type: "Feature",
      properties: { height: 7.5, base: 1.8 },
      geometry: { type: "Polygon", coordinates: [ring] }
    });
  });
  return { type: "FeatureCollection", features };
}

function initMap3D() {
  if (map3d || typeof maplibregl === "undefined") return;

  const baseTiles = isSatellite
    ? ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"]
    : ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"];

  map3d = new maplibregl.Map({
    container: "map3d",
    center: [MAP_CENTER[1], MAP_CENTER[0]],
    zoom: 16.1,
    pitch: 58,
    bearing: -22,
    antialias: true,
    style: {
      version: 8,
      glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
      sources: {},
      layers: [
        {
          id: "bg",
          type: "background",
          paint: {
            "background-color": nightMode ? "#0f172a" : "#eae6d8"
          }
        }
      ]
    }
  });

  map3d.on("load", () => {
    map3d.addSource("green", { type: "geojson", data: getGreenGeoJSON() });
    map3d.addLayer({
      id: "green-fill",
      type: "fill",
      source: "green",
      paint: { "fill-color": "#22c55e", "fill-opacity": 0.28 }
    });

    map3d.addSource("roads", { type: "geojson", data: getRoadsGeoJSON() });
    map3d.addLayer({
      id: "roads-line",
      type: "line",
      source: "roads",
      paint: {
        "line-color": [
          "match",
          ["get", "type"],
          "main", "#475569",
          "collector", "#64748b",
          "#94a3b8"
        ],
        "line-width": [
          "match",
          ["get", "type"],
          "main", 14,
          "collector", 8,
          4
        ],
        "line-opacity": 0.95
      }
    });
    map3d.addLayer({
      id: "roads-dash",
      type: "line",
      source: "roads",
      filter: ["in", ["get", "type"], ["literal", ["main", "collector"]]],
      paint: {
        "line-color": "#f8fafc",
        "line-width": 1.6,
        "line-dasharray": [4, 4],
        "line-opacity": 0.9
      }
    });

    map3d.addSource("trees", { type: "geojson", data: getTreesGeoJSON() });
    map3d.addLayer({
      id: "trees-3d",
      type: "fill-extrusion",
      source: "trees",
      paint: {
        "fill-extrusion-color": "#16a34a",
        "fill-extrusion-height": ["get", "height"],
        "fill-extrusion-base": ["get", "base"],
        "fill-extrusion-opacity": 0.9
      }
    });

    map3d.addSource("buildings", { type: "geojson", data: getBuildingsGeoJSON() });
    map3d.addLayer({
      id: "buildings-3d",
      type: "fill-extrusion",
      source: "buildings",
      paint: {
        "fill-extrusion-color": ["get", "color"],
        "fill-extrusion-height": ["get", "height"],
        "fill-extrusion-base": 0,
        "fill-extrusion-opacity": 0.92
      }
    });

    // أرقام العمارات فوق المجسمات عند التقريب
    map3d.addLayer({
      id: "buildings-labels",
      type: "symbol",
      source: "buildings",
      minzoom: 16.4,
      layout: {
        "text-field": ["get", "label"],
        "text-font": ["Noto Sans Regular"],
        "text-size": 12,
        "text-anchor": "center"
      },
      paint: {
        "text-color": "#ffffff",
        "text-halo-color": "#0f172a",
        "text-halo-width": 1.4
      }
    });

    map3d.on("click", "buildings-3d", (e) => {
      const feature = e.features && e.features[0];
      if (!feature) return;
      const bId = Number(feature.properties.id);
      const b = BUILDINGS.find((x) => x.id === bId);
      if (b) {
        map3d.flyTo({ center: [b.lng, b.lat], zoom: 18, pitch: 64, bearing: 20, duration: 900 });
        openBuildingDetail(bId);
        refreshMap3DData();
      }
    });

    map3d.on("mouseenter", "buildings-3d", () => {
      map3d.getCanvas().style.cursor = "pointer";
    });
    map3d.on("mouseleave", "buildings-3d", () => {
      map3d.getCanvas().style.cursor = "";
    });

    if (currentBuildingId) {
      const cur = BUILDINGS.find((x) => x.id === currentBuildingId);
      if (cur) map3d.flyTo({ center: [cur.lng, cur.lat], zoom: 18, pitch: 64, bearing: -25 });
    }
  });
}

function refreshMap3DData() {
  if (!map3d || !map3d.getSource("buildings")) return;
  map3d.getSource("buildings").setData(getBuildingsGeoJSON());
}

function set3dHintVisible(show) {
  let hint = document.getElementById("map3d-hint");
  if (!hint) {
    hint = document.createElement("div");
    hint.id = "map3d-hint";
    hint.className = "map3d-hint";
    hint.textContent = "اسحب بالماوس للدوران • كليك يمين أو Ctrl + سحب لتغيير زاوية الكاميرا";
    document.querySelector(".map-area").appendChild(hint);
  }
  hint.classList.toggle("hidden", !show);
}

document.getElementById("toggle-3d-btn")?.addEventListener("click", (e) => {
  is3dMode = !is3dMode;
  const el3d = document.getElementById("map3d");
  const el2d = document.getElementById("map");

  if (is3dMode) {
    el2d.classList.add("hidden");
    el3d.classList.remove("hidden");
    e.currentTarget.classList.add("active");
    e.currentTarget.textContent = "🗺️ عرض 2D";
    if (!map3d) {
      initMap3D();
    } else {
      map3d.resize();
      refreshMap3DData();
    }
    set3dHintVisible(true);
    showToast("تم تفعيل الخريطة الـ 3D الحقيقية (810 عمارة مجسّمة)");
  } else {
    el3d.classList.add("hidden");
    el2d.classList.remove("hidden");
    e.currentTarget.classList.remove("active");
    e.currentTarget.textContent = "🧊 عرض 3D";
    set3dHintVisible(false);
    map.invalidateSize();
  }
});

// مزامنة ألوان المباني الـ 3D عند فتح عمارة أو تغيير الوضع الليلي
const _origOpenDetail = openBuildingDetail;
openBuildingDetail = function (id) {
  _origOpenDetail(id);
  if (is3dMode && map3d) {
    const b = BUILDINGS.find((x) => x.id === id);
    if (b) map3d.flyTo({ center: [b.lng, b.lat], zoom: 18, pitch: 64, bearing: -25, duration: 800 });
    refreshMap3DData();
  }
};
