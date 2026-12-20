
import {
  geoArea,
  geoBounds,
  geoMercator,
  geoPath
} from "d3-geo";

import {
  getGovernorateName,
  validateGovernorateMap
} from "./egyptMapNames.js";


// ==========================================
// CORRECT POLYGON ORIENTATION
// ==========================================

function correctPolygon(coordinates) {

  const polygon = {
    type: "Polygon",
    coordinates
  };

  if (geoArea(polygon) > 2 * Math.PI) {

    return coordinates.map(
      (ring) => [...ring].reverse()
    );

  }

  return coordinates;

}


// ==========================================
// PREPARE GEOGRAPHICAL BOUNDARIES
// ==========================================

export function prepareEgyptMap(data) {

  const validation =
    validateGovernorateMap(data);

  if (!validation.valid) {

    throw new Error(
      "Invalid Egyptian governorate data."
    );

  }

  const features = data.features.map(
    (feature) => {

      const geometry = feature.geometry;

      let coordinates;

      if (geometry.type === "Polygon") {

        coordinates = correctPolygon(
          geometry.coordinates
        );

      } else if (
        geometry.type === "MultiPolygon"
      ) {

        coordinates = geometry.coordinates.map(
          correctPolygon
        );

      } else {

        throw new Error(
          "Unsupported geographical shape."
        );

      }

      return {

        ...feature,

        properties: {

          ...feature.properties,

          passportName: getGovernorateName(
            feature.properties.shapeName
          )

        },

        geometry: {

          ...geometry,

          coordinates

        }

      };

    }
  );

  return {

    type: "FeatureCollection",

    features

  };

}


// ==========================================
// CREATE MAP PROJECTION
// ==========================================

export function createEgyptProjection(
  data,
  width = 600,
  height = 650
) {

  return geoMercator().fitExtent(

    [
      [20, 20],
      [width - 20, height - 20]
    ],

    data

  );

}


// ==========================================
// VALIDATE GEOGRAPHICAL SHAPES
// ==========================================

export function validateEgyptGeometry(data) {

  const prepared = prepareEgyptMap(data);

  const bounds = geoBounds(prepared);

  const area = geoArea(prepared);

  const projection =
    createEgyptProjection(prepared);

  const pathGenerator = geoPath(projection);

  const invalidPaths = [];

  for (const feature of prepared.features) {

    const path = pathGenerator(feature);

    if (
      !path ||
      /NaN|Infinity/.test(path)
    ) {

      invalidPaths.push(
        feature.properties.passportName
      );

    }

  }

  const withinEgypt =

    bounds[0][0] >= 24 &&

    bounds[0][1] >= 21 &&

    bounds[1][0] <= 38 &&

    bounds[1][1] <= 33;


  return {

    governorates: prepared.features.length,

    bounds,

    areaValid:
      Number.isFinite(area) &&
      area > 0 &&
      area < 0.1,

    withinEgypt,

    invalidPaths,

    valid:

      prepared.features.length === 27 &&

      Number.isFinite(area) &&

      area > 0 &&

      area < 0.1 &&

      withinEgypt &&

      invalidPaths.length === 0

  };

}
