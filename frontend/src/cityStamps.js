// ==========================================
// REWEAR - EGYPTIAN FASHION PASSPORT
// ==========================================

const createStamp = (
  arabic,
  color,
  landmark,
  shape,
  drawing,
  governorate,
  special = false
) => ({
  arabic,
  color,
  landmark,
  shape,
  drawing,
  governorate,
  special
});

// ==========================================
// MAIN COLLECTION - 27 GOVERNORATES
// ==========================================

export const GOVERNORATE_STAMPS = {

  Cairo: createStamp(
    "القاهرة",
    "#A83E35",
    "Cairo Tower",
    "rectangle",
    "M-9 24 L-5 -18 L-11 -24 H11 L5 -18 L9 24 M-15 24 H15 M0 -24 V-34 M-5 -14 L5 -2 L-7 12 L9 24 M5 -14 L-5 -2 L7 12 L-9 24",
    "Cairo"
  ),

  Giza: createStamp(
    "الجيزة",
    "#A58243",
    "Pyramids of Giza",
    "circle",
    "M-48 24 L-15 -28 L18 24 Z M8 24 L31 -12 L51 24 Z M-15 -28 L-3 24 M-53 28 H53",
    "Giza"
  ),

  Alexandria: createStamp(
    "الإسكندرية",
    "#344E77",
    "Qaitbay Citadel",
    "oval",
    "M-38 25 V-5 H-28 V-23 H-18 V-15 H-8 V-23 H2 V-15 H12 V-23 H22 V-5 H38 V25 Z M-9 25 V9 Q0 -3 9 9 V25 M-25 1 V8 M25 1 V8",
    "Alexandria"
  ),

  Dakahlia: createStamp(
    "الدقهلية",
    "#AC6B88",
    "Dar Ibn Luqman",
    "circle",
    "M-37 27 V-23 H37 V27 Z M-43 -23 H43 M-10 27 V5 Q0 -9 10 5 V27 M-28 -13 H-15 V0 H-28 Z M15 -13 H28 V0 H15 Z",
    "Dakahlia"
  ),

  "Red Sea": createStamp(
    "البحر الأحمر",
    "#388B88",
    "Red Sea Coral Reefs",
    "oval",
    "M-23 27 V-18 M-23 4 L-40 -11 M-23 12 L-7 -8 M-23 20 L-42 8 M18 27 V-13 M18 7 L34 -8 M18 16 L3 2 M-4 -20 Q8 -32 23 -20 Q8 -8 -4 -20 Z M23 -20 L34 -28 V-12 Z",
    "Red Sea"
  ),

  Beheira: createStamp(
    "البحيرة",
    "#687640",
    "Rosetta Heritage Houses",
    "rectangle",
    "M-38 28 V-28 H38 V28 Z M-38 -9 H38 M-38 9 H38 M-27 -20 H-12 V-12 H-27 Z M12 -20 H27 V-12 H12 Z M-9 28 V14 H9 V28 M-28 -2 H-13 V5 H-28 Z M13 -2 H28 V5 H13 Z",
    "Beheira"
  ),

  Fayoum: createStamp(
    "الفيوم",
    "#84603D",
    "Fayoum Waterwheels",
    "oval",
    "M-30 0 A30 30 0 1 0 30 0 A30 30 0 1 0 -30 0 M-30 0 H30 M0 -30 V30 M-21 -21 L21 21 M21 -21 L-21 21 M-40 32 H40",
    "Fayoum"
  ),

  Gharbia: createStamp(
    "الغربية",
    "#76528B",
    "Al-Sayyid Al-Badawi Mosque",
    "circle",
    "M-38 28 V-3 H28 V28 Z M-28 -3 Q-5 -38 18 -3 M-5 -30 V-38 M32 28 V-25 H42 V28 M30 -25 H44 M37 -25 V-38 M-14 28 V13 Q-5 0 4 13 V28",
    "Gharbia"
  ),

  Ismailia: createStamp(
    "الإسماعيلية",
    "#597C91",
    "Suez Canal",
    "rectangle",
    "M-48 19 H48 M-40 9 H40 L29 23 H-27 Z M-25 9 V-7 H12 V9 M-18 -7 V-18 H-6 V-7 M-35 29 Q-23 23 -11 29 T13 29 T37 29",
    "Ismailia"
  ),

  Menoufia: createStamp(
    "المنوفية",
    "#798B72",
    "Nile Delta Agricultural Fields",
    "oval",
    "M-45 25 Q0 -5 45 25 M-45 15 Q0 -15 45 15 M-45 5 Q0 -25 45 5 M-20 0 V-28 M-20 -17 L-33 -25 M-20 -10 L-8 -21 M20 0 V-28 M20 -17 L7 -25 M20 -10 L32 -21",
    "Menoufia"
  ),

  Minya: createStamp(
    "المنيا",
    "#B86C42",
    "Beni Hassan Tombs",
    "rectangle",
    "M-48 28 V-18 L-24 -30 H24 L48 -18 V28 Z M-32 28 V-6 H-14 V28 M-8 28 V-6 H8 V28 M14 28 V-6 H32 V28 M-40 -12 H40",
    "Minya"
  ),

  Qalyubia: createStamp(
    "القليوبية",
    "#42634D",
    "Qanater Gardens",
    "circle",
    "M-48 25 H48 M-45 8 H45 M-45 25 V8 M-30 25 V17 Q-20 1 -10 17 V25 M0 25 V17 Q10 1 20 17 V25 M30 25 V8 M-20 -10 V-32 M-32 -19 L-20 -33 L-8 -19 M20 -10 V-32 M8 -19 L20 -33 L32 -19",
    "Qalyubia"
  ),

  "New Valley": createStamp(
    "الوادي الجديد",
    "#C59C54",
    "Kharga Oasis",
    "oval",
    "M-48 26 Q-15 3 12 26 Q30 12 48 26 M-20 20 Q-25 -5 -20 -30 M-20 -30 Q-40 -40 -48 -20 M-20 -30 Q0 -44 12 -23 M-20 -30 Q-9 -23 -10 -10 M24 18 V-15 M24 -15 Q10 -28 0 -11 M24 -15 Q40 -29 48 -10",
    "New Valley"
  ),

  Suez: createStamp(
    "السويس",
    "#396D80",
    "Suez Canal Ships",
    "rectangle",
    "M-48 9 H48 L35 25 H-32 Z M-30 9 V-4 H30 V9 M-20 -4 V-16 H5 V-4 M-12 -16 V-29 H-3 V-16 M12 -4 V-20 H22 V-4 M-45 31 Q-30 23 -15 31 T15 31 T45 31",
    "Suez"
  ),

  Aswan: createStamp(
    "أسوان",
    "#79528B",
    "Philae Temple",
    "circle",
    "M-43 28 H43 M-38 26 L-33 -28 H-12 L-8 26 M8 26 L12 -28 H33 L38 26 M-33 -28 H-12 M12 -28 H33 M-8 5 H8 M-5 5 V26 M5 5 V26 M-28 -18 V12 M28 -18 V12",
    "Aswan"
  ),

  Assiut: createStamp(
    "أسيوط",
    "#984F39",
    "Rock-cut Tombs",
    "oval",
    "M-48 28 L-35 -7 L-15 -31 L5 -15 L20 -25 L48 28 Z M-23 28 V8 Q-12 -8 -1 8 V28 M15 28 V8 Q25 -6 35 8 V28 M-40 28 H45",
    "Assiut"
  ),

  "Beni Suef": createStamp(
    "بني سويف",
    "#AA805B",
    "Meidum Pyramid",
    "rectangle",
    "M-49 28 L-28 -4 H-19 V-19 H-10 V-33 H10 V-19 H19 V-4 H28 L49 28 Z M-28 -4 H28 M-19 -19 H19 M-10 -33 H10 M-54 32 H54",
    "Beni Suef"
  ),

  "Port Said": createStamp(
    "بورسعيد",
    "#9D4A3C",
    "Historic Lighthouse",
    "circle",
    "M-15 27 L-9 -18 H9 L15 27 Z M-14 -18 H14 V-29 H-14 Z M-18 -29 L0 -40 L18 -29 M0 -40 V-44 M-5 -24 V-19 M5 -24 V-19 M-21 27 H21",
    "Port Said"
  ),

  Damietta: createStamp(
    "دمياط",
    "#654331",
    "Traditional Furniture Craftsmanship",
    "oval",
    "M-30 -30 H30 V4 H-30 Z M-22 -22 H22 V-4 H-22 Z M-38 4 H38 V14 H-38 Z M-30 14 V31 M30 14 V31 M-22 14 V23 H22 V14",
    "Damietta"
  ),

  Sharqia: createStamp(
    "الشرقية",
    "#752F48",
    "Arabian Horse",
    "rectangle",
    "M-35 29 Q-34 6 -17 -7 L-4 -28 L4 -18 L16 -31 L18 -14 Q37 -9 43 7 L33 17 L15 8 Q5 20 10 29 Z M22 -4 L25 -2 M-18 -6 Q-5 0 -7 18",
    "Sharqia"
  ),

  "South Sinai": createStamp(
    "جنوب سيناء",
    "#285CB0",
    "Saint Catherine's Monastery",
    "circle",
    "M-48 2 L-25 -32 L-4 -7 L15 -29 L48 2 M-35 27 V4 H35 V27 Z M-22 4 V-8 H-9 V4 M8 4 V-14 H21 V4 M15 -14 V-23 M10 -19 H20 M-6 27 V14 H6 V27",
    "South Sinai"
  ),

  "Kafr El Sheikh": createStamp(
    "كفر الشيخ",
    "#648F93",
    "Lake Burullus",
    "oval",
    "M-48 13 Q-25 -3 0 13 Q25 29 48 13 M-48 24 Q-25 8 0 24 Q25 40 48 24 M-35 7 V-22 M-35 -8 L-45 -16 M-35 -2 L-24 -17 M0 -19 Q10 -28 20 -19 Q30 -28 40 -19",
    "Kafr El Sheikh"
  ),

  Matrouh: createStamp(
    "مطروح",
    "#51A8BA",
    "Cleopatra's Bath",
    "rectangle",
    "M-48 18 L-37 -7 L-19 -18 L-6 -4 L10 -25 L32 -13 L48 18 Z M-48 24 Q-32 14 -16 24 T16 24 T48 24 M-48 33 Q-32 23 -16 33 T16 33 T48 33",
    "Matrouh"
  ),

  Luxor: createStamp(
    "الأقصر",
    "#B65C36",
    "Karnak Temple",
    "circle",
    "M-42 26 H42 M-36 24 V-23 H-20 V24 M-12 24 V-23 H4 V24 M12 24 V-23 H28 V24 M-42 -23 H34 V-29 H-42 Z M-31 -18 V19 M-7 -18 V19 M17 -18 V19 M34 24 L39 -22 L44 24",
    "Luxor"
  ),

  Qena: createStamp(
    "قنا",
    "#B38E57",
    "Dendera Temple",
    "rectangle",
    "M-45 28 H45 M-42 -25 H42 V-17 H-42 Z M-34 -17 V28 M-18 -17 V28 M-6 -17 V28 M6 -17 V28 M18 -17 V28 M34 -17 V28 M-39 -8 H39 M-39 -12 H39",
    "Qena"
  ),

  "North Sinai": createStamp(
    "شمال سيناء",
    "#53784C",
    "Arish Palm Trees",
    "oval",
    "M-48 27 Q0 13 48 27 M-20 23 V-24 M-20 -24 Q-40 -37 -48 -18 M-20 -24 Q0 -37 12 -18 M-20 -24 Q-36 -14 -36 2 M-20 -24 Q-2 -12 -2 1 M27 21 V-13 M27 -13 Q10 -27 0 -7 M27 -13 Q43 -27 50 -7",
    "North Sinai"
  ),

  Sohag: createStamp(
    "سوهاج",
    "#6B4E71",
    "Temple of Abydos",
    "rectangle",
    "M-46 28 H46 M-42 -25 H42 V-18 H-42 Z M-37 -18 V28 M-23 -18 V28 M-9 -18 V28 M9 -18 V28 M23 -18 V28 M37 -18 V28 M-42 -8 H42 M-5 28 V8 H5 V28",
    "Sohag"
  )

};

// ==========================================
// SPECIAL EDITION DESTINATIONS
// ==========================================

export const SPECIAL_STAMPS = {

  Hurghada: createStamp(
    "الغردقة",
    "#249EAC",
    "Red Sea Marine Life",
    "oval",
    "M-35 -5 Q-10 -30 20 -5 Q-10 20 -35 -5 Z M20 -5 L42 -22 V12 Z M-23 -7 H-20 M-30 28 V9 M-30 18 L-43 7 M-30 22 L-17 10 M12 28 V15 M12 22 L25 13",
    "Red Sea",
    true
  ),

  Mansoura: createStamp(
    "المنصورة",
    "#C47791",
    "Dar Ibn Luqman",
    "circle",
    "M-37 27 V-23 H37 V27 Z M-43 -23 H43 M-10 27 V5 Q0 -9 10 5 V27 M-28 -13 H-15 V0 H-28 Z M15 -13 H28 V0 H15 Z",
    "Dakahlia",
    true
  ),

  Siwa: createStamp(
    "سيوة",
    "#7C8543",
    "Shali Fortress",
    "rectangle",
    "M-43 27 V4 H-31 V-10 H-17 V-24 H0 V-12 H16 V0 H31 V12 H43 V27 Z M-8 27 V12 H5 V27 M-26 4 H-20 M7 -4 H13",
    "Matrouh",
    true
  ),

  Dahab: createStamp(
    "دهب",
    "#174E99",
    "Blue Hole",
    "oval",
    "M-50 9 L-25 -25 L-4 9 L14 -16 L39 9 M-42 15 Q0 -2 42 15 Q0 40 -42 15 Z M-23 15 Q0 6 23 15 Q0 29 -23 15 Z",
    "South Sinai",
    true
  ),

  "El Gouna": createStamp(
    "الجونة",
    "#D08A55",
    "El Gouna Marina",
    "circle",
    "M-45 23 H45 M-30 20 V-8 H-10 V20 M-35 -8 L-20 -22 L-5 -8 M5 20 V-2 H28 V20 M0 -2 L16 -17 L33 -2 M-6 31 Q5 24 16 31 T38 31 M-22 3 H-17 V10 H-22 Z",
    "Red Sea",
    true
  ),

  "Abu Simbel": createStamp(
    "أبو سمبل",
    "#B78E46",
    "Abu Simbel Temple",
    "rectangle",
    "M-48 28 L-40 -30 H40 L48 28 Z M-36 -16 H-24 V-5 H-36 Z M-38 -5 H-22 V12 H-38 Z M-38 12 L-40 28 H-20 V12 M24 -16 H36 V-5 H24 Z M22 -5 H38 V12 H22 Z M22 12 V28 H40 L38 12 M-9 28 V-12 H9 V28",
    "Aswan",
    true
  ),

  "Sharm El Sheikh": createStamp(
    "شرم الشيخ",
    "#168C87",
    "Red Sea Diving",
    "oval",
    "M-35 -5 Q-30 -24 -8 -24 H8 Q30 -24 35 -5 Q30 15 12 15 L0 5 L-12 15 Q-30 15 -35 -5 Z M-27 -5 H-4 V7 H-20 Z M4 -5 H27 L20 7 H4 Z M35 -7 H44 V-32 M-40 28 Q-20 18 0 28 T40 28",
    "South Sinai",
    true
  ),

  "Ras El Bar": createStamp(
  "رأس البر",
  "#467A95",
  "Meeting of the Nile and Mediterranean",
  "circle",
  "M-48 2 Q-20 -24 0 2 T48 2 M-48 11 Q-20 -15 0 11 T48 11 M-48 20 Q-20 -6 0 20 T48 20 M-10 -5 L-7 -25 H7 L10 -5 M-12 -25 H12 L0 -36 Z",
  "Damietta",
  true
)

};

// ==========================================
// COMPLETE STAMP COLLECTION
// ==========================================

export const CITY_STAMPS = {
  ...GOVERNORATE_STAMPS,
  ...SPECIAL_STAMPS
};

export const TOTAL_GOVERNORATES =
  Object.keys(GOVERNORATE_STAMPS).length;

export const TOTAL_SPECIAL_STAMPS =
  Object.keys(SPECIAL_STAMPS).length;

export const TOTAL_STAMPS =
  Object.keys(CITY_STAMPS).length;

// ==========================================
// DEFAULT STAMP
// ==========================================

export const DEFAULT_STAMP = createStamp(
  "تم التبادل",
  "#A83E35",
  "ReWear",
  "circle",
  "M-35 -10 H35 L22 -23 M35 -10 L22 3 M35 13 H-35 L-22 0 M-35 13 L-22 26",
  null
);

// ==========================================
// HELPER FUNCTIONS
// ==========================================

export const getCityStamp = (city) => {
  return CITY_STAMPS[city] || DEFAULT_STAMP;
};

export const getGovernorate = (city) => {
  return CITY_STAMPS[city]?.governorate || null;
};

export const isSpecialStamp = (city) => {
  return CITY_STAMPS[city]?.special === true;
};

// ==========================================
// GOLDEN PASSPORT PROGRESS
// ==========================================

export const getPassportProgress = (unlockedCities = []) => {

  const unlockedGovernorates = [
    ...new Set(
      unlockedCities
        .map((city) => getGovernorate(city))
        .filter((governorate) => governorate !== null)
    )
  ];

  const unlockedSpecialStamps = [
    ...new Set(
      unlockedCities.filter((city) => isSpecialStamp(city))
    )
  ];

  return {
    unlockedGovernorates,
    unlockedSpecialStamps,

    governorateCount: unlockedGovernorates.length,

    specialCount: unlockedSpecialStamps.length,

    totalGovernorates: TOTAL_GOVERNORATES,

    totalSpecialStamps: TOTAL_SPECIAL_STAMPS,

    percentage: Math.round(
      (unlockedGovernorates.length / TOTAL_GOVERNORATES) * 100
    ),

    goldenPassport:
      unlockedGovernorates.length === TOTAL_GOVERNORATES
  };
};