// ============================================================
// ملف البيانات الحقيقية لمشروع الغابة الشجرية (810 عمارة)
// حدائق أكتوبر، الجيزة — المركز الحقيقي: 7GXHW2F6+6X (29.923062, 31.012438)
// أسماء الشركات والمناطق منقولة مباشرة من جدول "دليل المناطق" الرسمي
// ============================================================

const MAP_CENTER = [29.923062, 31.012438];
const DEFAULT_ZOOM = 15;
const TOTAL_BUILDINGS = 810;

// أرقام العمارات التي بها محلات تجارية في الدور الأرضي (أضف الأرقام الحقيقية هنا عند توافرها)
const SHOP_BUILDINGS = [];

// دالة مساعدة لتحويل نطاقات مثل [[1,23], [201,201]] لقائمة أرقام
function expandRanges(ranges) {
  const ids = [];
  ranges.forEach(([a, b]) => {
    for (let i = a; i <= b; i++) ids.push(i);
  });
  return ids;
}

// دليل المناطق الرسمي (رقم المنطقة، الشركة المنفذة، أرقام العمارات الحقيقية، وموقعها التخطيطي row/col)
const REAL_ZONES = [
  // الصف الشمالي (من الشرق للغرب)
  { zone: 1, contractor: "المدني 23", ranges: [[1, 23]], row: 0, col: 6, street: "north" },
  { zone: 2, contractor: "جنيدي 20", ranges: [[24, 43]], row: 0, col: 5, street: "north" },
  { zone: 3, contractor: "عبد الحفيظ 20", ranges: [[44, 63]], row: 0, col: 4, street: "north" },
  { zone: 4, contractor: "المصرية 23", ranges: [[64, 86]], row: 0, col: 3, street: "north" },
  { zone: 5, contractor: "عبد الحفيظ 20", ranges: [[87, 106]], row: 0, col: 2, street: "north" },
  { zone: 6, contractor: "اعمار 10", ranges: [[107, 116]], row: 0, col: 1, street: "north" },
  { zone: 7, contractor: "يثرب 8", ranges: [[117, 124]], row: 0, col: 1, street: "south", subOffsetLat: -0.0010 },
  { zone: 8, contractor: "العالمية 10", ranges: [[125, 134]], row: 0, col: 0, street: "north" },
  { zone: 9, contractor: "يثرب 8", ranges: [[135, 142]], row: 0, col: 0, street: "south", subOffsetLat: -0.0010 },

  // غرب الصف الشمالي والثاني
  { zone: 10, contractor: "الإيمان 10", ranges: [[143, 152]], row: 1, col: 0, street: "north" },
  { zone: 11, contractor: "سلطان 10", ranges: [[153, 162]], row: 1, col: 1, street: "north" },
  { zone: 12, contractor: "سلطان 7", ranges: [[163, 169]], row: 1, col: 1, street: "south", subOffsetLat: -0.0010 },
  { zone: 13, contractor: "السلام 17", ranges: [[170, 185], [201, 201]], row: 2, col: 0, street: "north" },
  { zone: 14, contractor: "الإيمان 10", ranges: [[186, 195]], row: 2, col: 0, street: "south", subOffsetLat: -0.0010 },
  { zone: 15, contractor: "الإيمان 5", ranges: [[196, 200]], row: 2, col: 1, street: "south" },

  // الصف الثاني (شرق → وسط → غرب)
  { zone: 23, contractor: "أوبال 18", ranges: [[493, 510]], row: 1, col: 6, street: "north" },
  { zone: 15, contractor: "جنيدي 15", ranges: [[470, 483], [487, 487]], row: 1, col: 5, street: "north" },
  { zone: 28, contractor: "الروحاء 25", ranges: [[440, 454], [465, 469], [488, 492]], row: 1, col: 4, street: "north" },
  { zone: 26, contractor: "المصرية 26", ranges: [[414, 439]], row: 1, col: 3, street: "north" },
  { zone: 21, contractor: "سماء القاهرة 20", ranges: [[316, 325], [336, 345]], row: 1, col: 2, street: "north" },
  { zone: 24, contractor: "بنيان 5", ranges: [[331, 335]], row: 1, col: 2, street: "south", subOffsetLat: -0.0010 },
  { zone: 35, contractor: "عرفة جروب 15", ranges: [[300, 314]], row: 2, col: 2, street: "north" },
  { zone: 19, contractor: "عادل كمال 11", ranges: [[289, 299]], row: 2, col: 2, street: "south", subOffsetLat: -0.0010 },
  { zone: 20, contractor: "مكة 6", ranges: [[284, 288], [315, 315]], row: 2, col: 1, street: "north" },

  // الصف الثالث (غرب → شرق)
  { zone: 16, contractor: "دلتا النيل 41", ranges: [[202, 242]], row: 3, col: 0, street: "north" },
  { zone: 17, contractor: "دلتا النيل 31", ranges: [[243, 257], [268, 283]], row: 3, col: 1, street: "north" },
  { zone: 31, contractor: "أوبال 23", ranges: [[258, 267], [346, 350], [372, 379]], row: 3, col: 2, street: "north" },
  { zone: 22, contractor: "مكة 21 (استكمال طيبة)", ranges: [[351, 371]], row: 3, col: 3, street: "north" },
  { zone: 25, contractor: "المصرية 23", ranges: [[380, 389], [401, 413]], row: 2, col: 3, street: "north" },
  { zone: 33, contractor: "جي - آر 6", ranges: [[395, 400]], row: 2, col: 4, street: "north" },
  { zone: 34, contractor: "جي - آر 5", ranges: [[390, 394]], row: 2, col: 4, street: "south", subOffsetLat: -0.0010 },
  { zone: 27, contractor: "علي علام 10", ranges: [[455, 464]], row: 2, col: 5, street: "north" },
  { zone: 30, contractor: "شمال الصعيد 29", ranges: [[545, 573]], row: 2, col: 6, street: "north" },

  // الجناح الجنوبي الشرقي (من الغرب للشرق ومن الشمال للجنوب)
  { zone: 36, contractor: "أبو يحيى 30", ranges: [[628, 657]], row: 3, col: 4, street: "north" },
  { zone: 37, contractor: "علي علام 10", ranges: [[612, 621]], row: 3, col: 5, street: "north" },
  { zone: 29, contractor: "سهمود 34", ranges: [[511, 544]], row: 3, col: 5, street: "south", subOffsetLat: -0.0010 },
  { zone: 38, contractor: "دار العالمية 11", ranges: [[574, 584]], row: 3, col: 6, street: "north" },
  { zone: 39, contractor: "دار العالمية 12", ranges: [[585, 596]], row: 3, col: 6, street: "south", subOffsetLat: -0.0010 },
  { zone: 51, contractor: "امبكس 11", ranges: [[597, 606], [627, 627]], row: 4, col: 4, street: "north" },
  { zone: 48, contractor: "النيل 3", ranges: [[609, 610]], row: 4, col: 4, street: "south", subOffsetLat: -0.0010 },
  { zone: 43, contractor: "شيبة 10", ranges: [[658, 662], [673, 677]], row: 4, col: 3, street: "north" },
  { zone: 41, contractor: "الحصري 5", ranges: [[663, 667]], row: 4, col: 3, street: "south", subOffsetLat: -0.0010 },
  { zone: 42, contractor: "الحصري 5", ranges: [[668, 672]], row: 4, col: 3, street: "south", subOffsetLat: -0.0015 },
  { zone: 46, contractor: "الإيمان 10", ranges: [[726, 730], [754, 758]], row: 4, col: 5, street: "north" },
  { zone: 54, contractor: "الاتحاد 10", ranges: [[731, 735], [749, 753]], row: 4, col: 5, street: "south", subOffsetLat: -0.0010 },
  { zone: 47, contractor: "الفريدة 13", ranges: [[736, 748]], row: 5, col: 4, street: "north" },
  { zone: 40, contractor: "طارق البنا 31", ranges: [[760, 790]], row: 4, col: 6, street: "north" },
  { zone: 55, contractor: "المكتب الهندسي 8", ranges: [[678, 682]], row: 5, col: 3, street: "south" },
  { zone: 58, contractor: "الأمير 3", ranges: [[684, 686]], row: 5, col: 3, street: "north" },
  { zone: 59, contractor: "الأمير 2", ranges: [[683, 683], [687, 687]], row: 5, col: 3, street: "north", subOffsetLat: -0.0005 },
  { zone: 44, contractor: "الأقصى 41", ranges: [[699, 713], [791, 810]], row: 5, col: 5, street: "south" }
];

// قائمة أسماء شركات التنفيذ الحقيقية الفريدة
const CONTRACTORS = Array.from(new Set(REAL_ZONES.map((z) => z.contractor)));

const GROUPS = [];
const BUILDINGS = [];
const seenIds = new Set();

(function buildMasterplan() {
  const baseLat = 29.9290;
  const baseLng = 31.0032;
  const cellStepLat = -0.00225;
  const cellStepLng = 0.00295;

  function placeGroup(zoneNum, contractor, ids, gLat, gLng, street) {
    const uniqueIds = ids.filter((id) => id >= 1 && id <= TOTAL_BUILDINGS && !seenIds.has(id));
    if (uniqueIds.length === 0) return;
    uniqueIds.forEach((id) => seenIds.add(id));

    const minId = Math.min(...uniqueIds);
    const maxId = Math.max(...uniqueIds);
    const groupName = `${contractor} (منطقة ${zoneNum}: ${minId} - ${maxId})`;
    const cols = uniqueIds.length <= 12 ? 5 : 7;
    const rows = Math.ceil(uniqueIds.length / cols);
    const stepLat = -0.00029;
    const stepLng = 0.00035;

    GROUPS.push({
      id: GROUPS.length + 1,
      zone: zoneNum,
      name: groupName,
      startId: minId,
      endId: maxId,
      contractor,
      lat: Number((gLat + ((rows - 1) / 2) * stepLat).toFixed(6)),
      lng: Number((gLng + ((cols - 1) / 2) * stepLng).toFixed(6))
    });

    uniqueIds.forEach((id, bi) => {
      const bRow = Math.floor(bi / cols);
      const bCol = bi % cols;
      BUILDINGS.push({
        id,
        groupId: GROUPS.length,
        zone: zoneNum,
        group: groupName,
        contractor,
        lat: Number((gLat + bRow * stepLat).toFixed(6)),
        lng: Number((gLng + bCol * stepLng).toFixed(6)),
        floors: 6,
        hasShops: SHOP_BUILDINGS.includes(id),
        streetSide: bRow % 2 === 0 ? street : (street === "north" ? "south" : "north"),
        whatsapp: "https://chat.whatsapp.com/",
        water: id === 23 || id === 24 ? "outage" : "ok",
        power: id === 58 ? "outage" : "ok",
        lit: id % 7 === 0 || id <= 32
      });
    });
  }

  REAL_ZONES.forEach((z) => {
    const gLat = baseLat + z.row * cellStepLat + (z.subOffsetLat || 0);
    const gLng = baseLng + z.col * cellStepLng;
    placeGroup(z.zone, z.contractor, expandRanges(z.ranges), gLat, gLng, z.street);
  });

  // أي أرقام متبقية من 1–810 غير مذكورة في دليل المناطق الرسمي
  const leftover = [];
  for (let id = 1; id <= TOTAL_BUILDINGS; id++) {
    if (!seenIds.has(id)) leftover.push(id);
  }
  if (leftover.length > 0) {
    placeGroup(0, "مناطق أخرى بالمخطط", leftover, baseLat + 5 * cellStepLat, baseLng + 6 * cellStepLng, "north");
  }

  BUILDINGS.sort((a, b) => a.id - b.id);
})();

// شبكة الطرق الرئيسية والمحاور الداخلية (متمركزة على الإحداثيات الحقيقية 29.923062, 31.012438)
const ROADS = [
  { name: "الطريق الشمالي (فاصل مع مشروع 262 و269)", type: "main", coords: [[29.929662, 31.002238], [29.929662, 31.023500]] },
  { name: "الطريق الشرقي المزدوج", type: "main", coords: [[29.929662, 31.023500], [29.915862, 31.023500]] },
  { name: "الطريق الغربي (ناحية حي الكوثر)", type: "main", coords: [[29.929662, 31.002238], [29.920462, 31.002238]] },
  { name: "الحد الجنوبي للجناح الغربي", type: "main", coords: [[29.920462, 31.002238], [29.920462, 31.011000]] },
  { name: "الحد الجنوبي للجناح الشرقي", type: "main", coords: [[29.915862, 31.011000], [29.915862, 31.023500]] },

  { name: "المحور الرئيسي الأوسط", type: "collector", coords: [[29.929662, 31.015038], [29.915862, 31.015038]] },
  { name: "الشارع العرضي الشمالي", type: "collector", coords: [[29.927062, 31.002238], [29.927062, 31.023500]] },
  { name: "الشارع العرضي الأوسط", type: "collector", coords: [[29.922762, 31.002238], [29.922762, 31.023500]] },
  { name: "الشارع العرضي الجنوبي", type: "collector", coords: [[29.918462, 31.011000], [29.918462, 31.023500]] },

  { name: "شارع فرعي 1", type: "local", coords: [[29.929662, 31.008838], [29.920462, 31.008838]] },
  { name: "شارع فرعي 2", type: "local", coords: [[29.929662, 31.012038], [29.915862, 31.012038]] },
  { name: "شارع فرعي 3", type: "local", coords: [[29.929662, 31.018238], [29.915862, 31.018238]] },
  { name: "شارع فرعي 4", type: "local", coords: [[29.929662, 31.005838], [29.920462, 31.005838]] },
  { name: "شارع عرضي 2", type: "local", coords: [[29.924962, 31.002238], [29.924962, 31.023500]] },
  { name: "شارع عرضي 4", type: "local", coords: [[29.920462, 31.011000], [29.920462, 31.023500]] }
];

// مسميات المناطق المجاورة خارج حدود الطرق
const ZONE_LABELS = [
  { text: "مشروع 262 و 269 عمارة", lat: 29.9308, lng: 31.0118 },
  { text: "ابني بيتك السابعة", lat: 29.9319, lng: 31.0118 },
  { text: "حي الكوثر", lat: 29.9252, lng: 30.9992 },
  { text: "ابني بيتك الخامسة", lat: 29.9230, lng: 31.0265 },
  { text: "منطقة خضراء / الغابة الشجرية", lat: 29.9178, lng: 31.0058 }
];

// مناطق خضراء وأشجار تجميلية
const GREEN_AREAS = [
  {
    name: "الغابة الشجرية (منطقة خضراء مفتوحة)",
    coords: [
      [29.920262, 31.002238],
      [29.920262, 31.010800],
      [29.915862, 31.010800],
      [29.915862, 31.002238]
    ]
  },
  {
    name: "حديقة المدخل الشمالي",
    coords: [
      [29.929462, 31.015438],
      [29.929462, 31.018038],
      [29.928462, 31.018038],
      [29.928462, 31.015438]
    ]
  },
  {
    name: "حديقة وملاعب وسط المشروع",
    coords: [
      [29.922562, 31.018538],
      [29.922562, 31.021238],
      [29.920762, 31.021238],
      [29.920762, 31.018538]
    ]
  }
];

const TREES = [
  [29.919562, 31.003138], [29.919362, 31.004538], [29.919462, 31.006238], [29.919162, 31.007638],
  [29.918462, 31.002938], [29.918362, 31.004138], [29.918562, 31.006838], [29.918262, 31.007838],
  [29.917162, 31.003238], [29.916862, 31.004838], [29.917062, 31.006338], [29.916762, 31.007638],
  [29.916262, 31.003938], [29.916362, 31.005638], [29.916262, 31.007138],
  [29.929962, 31.004038], [29.929962, 31.007538], [29.929962, 31.011238], [29.929962, 31.019538],
  [29.927662, 31.015038], [29.925862, 31.015038], [29.923962, 31.015038], [29.919562, 31.015038],
  [29.928962, 31.016038], [29.928962, 31.017338],
  [29.922062, 31.019238], [29.921262, 31.020538]
];

// الخدمات الفعلية حسب المخطط الرسمي
const SERVICES = [
  { id: "s1", name: "تجاري وسوق المدخل الشمالي", category: "service", icon: "🛒", desc: "منطقة تجاري وإداري بجوار جنيدي 20", lat: 29.927062, lng: 31.015038 },
  { id: "s2", name: "حديقة المدخل الشمالي", category: "service", icon: "🌳", desc: "حديقة عامة بجوار عمارات 24–43", lat: 29.929662, lng: 31.018238 },
  { id: "s3", name: "مدرسة ثانوي (42 فصل — دلتا سينا)", category: "service", icon: "🏫", desc: "مناقصة 9 على المحور الشمالي", lat: 29.927062, lng: 31.012038 },
  { id: "s4", name: "مدرسة تجريبي (51 فصل — الصفا والمروة)", category: "service", icon: "🏫", desc: "مناقصة 5", lat: 29.927062, lng: 31.008838 },
  { id: "s5", name: "المسجد الجامع المركزي", category: "service", icon: "🕌", desc: "بجوار المدرسة الثانوي والروحاء 25", lat: 29.922762, lng: 31.015038 },
  { id: "s6", name: "مسجد القطاع الغربي", category: "service", icon: "🕌", desc: "يخدم المجموعات الغربية", lat: 29.924962, lng: 31.005838 },
  { id: "s7", name: "مسجد القطاع الجنوبي", category: "service", icon: "🕌", desc: "يخدم الجناح الجنوبي الشرقي", lat: 29.918462, lng: 31.015038 },
  { id: "s8", name: "سوق تجاري المطورين", category: "service", icon: "🛒", desc: "مناقصة 8 بالمنطقة الوسطى", lat: 29.922762, lng: 31.018238 },
  { id: "s9", name: "ملعب ثلاثي (مناقصة 11)", category: "service", icon: "⚽", desc: "بجوار المسجد الجامع والمدخل الشمالي", lat: 29.922762, lng: 31.005838 },
  { id: "s10", name: "مدرسة تعليم أساسي (55 فصل — ماب الدولية)", category: "service", icon: "🏫", desc: "مناقصة 1 بالقطاع الغربي", lat: 29.920462, lng: 31.012038 },
  { id: "s11", name: "حضانة ديجيكس", category: "service", icon: "🧸", desc: "بمحور الخدمات الأوسط", lat: 29.920462, lng: 31.015038 },
  { id: "s12", name: "مركز شباب دلتا سينا", category: "service", icon: "⚽", desc: "القطاع الأوسط الشرقي", lat: 29.920462, lng: 31.023500 },
  { id: "s13", name: "مستشفى حدائق أكتوبر (صالح نوبي جروب)", category: "service", icon: "🏥", desc: "الركن الجنوبي الشرقي بجوار طارق البنا والأقصى", lat: 29.915862, lng: 31.023500 },
  { id: "s14", name: "نقطة مواصلات المدخل الشمالي", category: "transport", icon: "🚌", desc: "على الطريق الشمالي الفاصل", lat: 29.929662, lng: 31.015038 },
  { id: "s15", name: "موقف مواصلات الطريق الشرقي", category: "transport", icon: "🚌", desc: "على الطريق الشرقي المزدوج", lat: 29.922762, lng: 31.023500 },
  { id: "s16", name: "مدرسة تعليم أساسي (55 فصل — مناقصة 15)", category: "service", icon: "🏫", desc: "بلوك 18 بجوار مركز شباب دلتا سينا وسوق تجاري 19", lat: 29.9216, lng: 31.0168 }
];

// الفنيون والمحلات (تجريبية لحين إضافة الأرقام الحقيقية)
const TECHS = [
  { id: "t1", name: "أحمد السباك", job: "سباكة وصيانة", phone: "01000000001", rating: "4.8", lat: 29.924962, lng: 31.002238 },
  { id: "t2", name: "محمود كهربائي", job: "كهرباء وتأسيس شقق", phone: "01000000002", rating: "4.9", lat: 29.924962, lng: 31.018238 },
  { id: "t3", name: "سوبر ماركت الخير", job: "بقالة وتوصيل للمنازل", phone: "01000000003", rating: "4.7", lat: 29.922762, lng: 31.012038 },
  { id: "t4", name: "ورشة النور للألوميتال", job: "ألوميتال وواجهات", phone: "01000000004", rating: "4.6", lat: 29.918462, lng: 31.011000 }
];

// الأخبار والتنبيهات
const NEWS = [
  { id: "n1", title: "تم تحديث أسماء الشركات والمناطق من المخطط الرسمي", date: "اليوم", text: "كل عمارة من 1 إلى 810 أصبحت مرتبطة باسم شركتها ومنطقتها الفعلية." },
  { id: "n2", title: "تحديث ترقيم الشقق الأمامية والخلفية", date: "اليوم", text: "الواجهة الأمامية (1، 4، 5، 8، 9، 12، 13، 16، 17، 20، 21، 24) والخلفية (2، 3، 6، 7، 10، 11، 14، 15، 18، 19، 22، 23)." }
];

// منشورات افتراضية للجيران
const DEFAULT_POSTS = [
  { id: "p1", author: "كريم - عمارة 12", time: "منذ ساعتين", text: "حد يعرف مواعيد عمل السوق التجاري بليل؟", topic: "مرافق وخدمات", likes: 4 },
  { id: "p2", author: "سارة - عمارة 470", time: "أمس", text: "تم تركيب كشافات إنارة جديدة في شارع المحور الأوسط، المنطقة منوّرة ما شاء الله.", topic: "طرق", likes: 9 }
];

// أرقام الطوارئ في مصر
const EMERGENCY = [
  { name: "الإسعاف", number: "123" },
  { name: "الشرطة", number: "122" },
  { name: "المطافئ", number: "180" },
  { name: "الكهرباء", number: "121" },
  { name: "المياه", number: "125" },
  { name: "الغاز", number: "129" }
];
