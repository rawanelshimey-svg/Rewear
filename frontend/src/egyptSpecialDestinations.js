
import {
  GOVERNORATE_STAMPS,
  SPECIAL_STAMPS
} from "./cityStamps.js";


// ==========================================
// SPECIAL DESTINATION COORDINATES
// Format: [longitude, latitude]
// ==========================================

export const SPECIAL_DESTINATION_LOCATIONS = [

  {
    name: "Hurghada",
    governorate: "Red Sea",
    coordinates: [33.8116, 27.2579]
  },

  {
    name: "Mansoura",
    governorate: "Dakahlia",
    coordinates: [31.3815, 31.0379]
  },

  {
    name: "Siwa",
    governorate: "Matrouh",
    coordinates: [25.5195, 29.2032]
  },

  {
    name: "Dahab",
    governorate: "South Sinai",
    coordinates: [34.5136, 28.5091]
  },

  {
    name: "El Gouna",
    governorate: "Red Sea",
    coordinates: [33.6783, 27.3957]
  },

  {
    name: "Abu Simbel",
    governorate: "Aswan",
    coordinates: [31.6255, 22.3368]
  },

  {
    name: "Sharm El Sheikh",
    governorate: "South Sinai",
    coordinates: [34.3299, 27.9158]
  },

  {
    name: "Ras El Bar",
    governorate: "Damietta",
    coordinates: [31.8256, 31.5125]
  }

];


// ==========================================
// PREPARE SPECIAL CITY MARKERS
// ==========================================

export function createSpecialMarkers(projection) {

  return SPECIAL_DESTINATION_LOCATIONS.map(
    (destination) => {

      const [x, y] = projection(
        destination.coordinates
      );

      return {

        ...destination,

        x,

        y,

        stamp: SPECIAL_STAMPS[destination.name]

      };

    }
  );

}


// ==========================================
// VALIDATE ALL SPECIAL DESTINATIONS
// ==========================================

export function validateSpecialDestinations(
  projection
) {

  const markers = createSpecialMarkers(
    projection
  );

  const invalidMarkers = [];

  const uniqueNames = new Set();


  for (const marker of markers) {

    uniqueNames.add(marker.name);

    const validStamp =
      Boolean(SPECIAL_STAMPS[marker.name]);

    const validGovernorate =
      Boolean(
        GOVERNORATE_STAMPS[marker.governorate]
      );

    const matchingGovernorate =
      marker.stamp?.governorate ===
      marker.governorate;

    const validCoordinates =

      Number.isFinite(marker.x) &&

      Number.isFinite(marker.y) &&

      marker.x >= 0 &&

      marker.x <= 600 &&

      marker.y >= 0 &&

      marker.y <= 560;


    if (

      !validStamp ||

      !validGovernorate ||

      !matchingGovernorate ||

      !validCoordinates

    ) {

      invalidMarkers.push(marker.name);

    }

  }


  const missing = Object.keys(
    SPECIAL_STAMPS
  ).filter(
    (name) => !uniqueNames.has(name)
  );


  return {

    total: markers.length,

    unique: uniqueNames.size,

    invalidMarkers,

    missing,

    valid:

      markers.length === 8 &&

      uniqueNames.size === 8 &&

      invalidMarkers.length === 0 &&

      missing.length === 0

  };

}
