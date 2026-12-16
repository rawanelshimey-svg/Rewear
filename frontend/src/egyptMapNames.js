
import { GOVERNORATE_STAMPS } from "./cityStamps.js";


// ==========================================
// GEOGRAPHICAL NAME CORRECTIONS
// ==========================================

const NAME_CORRECTIONS = {

  "Gharbiyya": "Gharbia",

  "Faiyum": "Fayoum",

  "Asyut": "Assiut",

  "Monufia": "Menoufia",

  "Kafr el-Sheikh": "Kafr El Sheikh",

  "Al Sharqia": "Sharqia"

};


// ==========================================
// MATCH MAP NAMES TO PASSPORT DESTINATIONS
// ==========================================

export function getGovernorateName(rawName) {

  if (typeof rawName !== "string") {

    return null;

  }

  const cleanedName = rawName

    .trim()

    .replace(/\s+(governorate|governate)$/i, "")

    .trim();


  const correctedName =

    NAME_CORRECTIONS[cleanedName] ||

    cleanedName;


  return Object.keys(GOVERNORATE_STAMPS).find(

    (name) =>

      name.toLowerCase() ===
      correctedName.toLowerCase()

  ) || null;

}


// ==========================================
// VALIDATE ALL MAP CONNECTIONS
// ==========================================

export function validateGovernorateMap(data) {

  const features = data?.features || [];

  const matched = [];

  const unmatched = [];


  for (const feature of features) {

    const originalName =
      feature.properties?.shapeName;

    const passportName =
      getGovernorateName(originalName);


    if (passportName) {

      matched.push(passportName);

    } else {

      unmatched.push(originalName);

    }

  }


  const uniqueNames = new Set(matched);


  const missing = Object.keys(
    GOVERNORATE_STAMPS
  ).filter(

    (name) => !uniqueNames.has(name)

  );


  return {

    total: features.length,

    matched: matched.length,

    unique: uniqueNames.size,

    duplicates:
      matched.length - uniqueNames.size,

    unmatched,

    missing,

    valid:
      features.length === 27 &&
      uniqueNames.size === 27 &&
      unmatched.length === 0 &&
      missing.length === 0

  };

}
