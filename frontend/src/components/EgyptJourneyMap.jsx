
import React, { useState, useId } from "react";

import { geoPath } from "d3-geo";

import egyptData from "../assets/data/egyptGovernorates.json";

import {
  prepareEgyptMap,
  createEgyptProjection
} from "../assets/data/egyptMapGeometry";

import {
  GOVERNORATE_STAMPS,
  SPECIAL_STAMPS
} from "../assets/data/cityStamps";

import {
  createSpecialMarkers
} from "../assets/data/egyptSpecialDestinations";

import { useLanguage } from "./context/LanguageContext";

import "../assets/styles/EgyptJourneyMap.css";

const ARABIC_INDIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function formatMapDigits(value, isArabic) {
  const text = String(value);
  if (!isArabic) return text;

  return text
    .replace(/[0-9]/g, (digit) => ARABIC_INDIC_DIGITS[Number(digit)])
    .replace(/%/g, "٪");
}


// ==========================================
// PREPARE THE VALIDATED MAP
// ==========================================

const MAP_WIDTH = 600;
const MAP_HEIGHT = 560;

const preparedMap = prepareEgyptMap(egyptData);

const projection = createEgyptProjection(
  preparedMap,
  MAP_WIDTH,
  MAP_HEIGHT
);

const pathGenerator = geoPath(projection);

const mapRegions = preparedMap.features.map(
  (feature) => ({

    name: feature.properties.passportName,

    path: pathGenerator(feature)

  })
);

const governorateNames =
  Object.keys(GOVERNORATE_STAMPS);

const specialNames =
  Object.keys(SPECIAL_STAMPS);

const allStamps = {

  ...GOVERNORATE_STAMPS,

  ...SPECIAL_STAMPS

};


// ==========================================
// SPECIAL DESTINATION MARKERS
// ==========================================

const specialMarkers =
  createSpecialMarkers(projection);


// Separate nearby markers visually.
// Their original coordinates remain unchanged.

const MARKER_OFFSETS = {

  "Hurghada": [17, 15],

  "El Gouna": [-17, -15],

  "Mansoura": [-10, -8],

  "Ras El Bar": [12, -10],

  "Dahab": [14, -10],

  "Sharm El Sheikh": [14, 12]

};


// ==========================================
// INDIVIDUAL DESTINATION STAMP
// ==========================================

function MapDestinationStamp({
  name,
  collected
}) {

  const stamp = allStamps[name];

  if (!stamp) return null;

  return (

    <svg
      viewBox="0 0 180 170"
      className="journey-destination-stamp"
      role="img"
      aria-label={`${name} — ${stamp.arabic}`}
      style={{

        color: stamp.color,

        opacity: collected ? 1 : 0.4,

        filter: collected
          ? "none"
          : "grayscale(65%)"

      }}
    >

      <g
        transform="translate(90 85) rotate(-7)"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >

        {stamp.shape === "rectangle" ? (

          <>

            <rect
              x="-78"
              y="-72"
              width="156"
              height="144"
              rx="5"
            />

            <rect
              x="-72"
              y="-66"
              width="144"
              height="132"
              rx="3"
              strokeWidth="0.8"
            />

          </>

        ) : stamp.shape === "oval" ? (

          <>

            <ellipse rx="80" ry="72" />

            <ellipse
              rx="74"
              ry="66"
              strokeWidth="0.8"
            />

          </>

        ) : (

          <>

            <circle r="75" />

            <circle
              r="69"
              strokeWidth="0.8"
            />

          </>

        )}

        <text
          x="0"
          y="-45"
          textAnchor="middle"
          fontSize="9"
          fill="currentColor"
          stroke="none"
          direction="ltr"
        >

          REWEAR • EGYPT

        </text>

        <text
          x="0"
          y="-25"
          textAnchor="middle"
          fontSize="14"
          fill="currentColor"
          stroke="none"
          direction="rtl"
        >

          {stamp.arabic}

        </text>

        <g transform="translate(0 6) scale(0.7)">

          <path
            d={stamp.drawing}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

        </g>

        <text
          x="0"
          y="49"
          textAnchor="middle"
          fontSize={
            name.length > 12 ? 9 : 12
          }
          fontWeight="600"
          fill="currentColor"
          stroke="none"
          direction="ltr"
        >

          {name.toUpperCase()}

        </text>

      </g>

    </svg>

  );

}


// ==========================================
// INTERACTIVE EGYPTIAN JOURNEY MAP
// ==========================================

function EgyptJourneyMap({

  collectedDestinations = [],

  dataAvailable = true

}) {

  const { language } = useLanguage();

  const isArabic = language === "ar";

  const selectId = useId();

  const [selectedDestination, setSelectedDestination] =
    useState("Cairo");


  // ========================================
  // COLLECTION DATA
  // ========================================

  const collected = new Set(
    collectedDestinations.filter(
      (name) =>
        Object.prototype.hasOwnProperty.call(
          allStamps,
          name
        )
    )
  );

  const governorateCount =
    governorateNames.filter(
      (name) => collected.has(name)
    ).length;

  const specialCount =
    specialNames.filter(
      (name) => collected.has(name)
    ).length;

  const percentage = Math.round(
    (governorateCount / 27) * 100
  );

  const selectedStamp =
    allStamps[selectedDestination];

  const selectedCollected =
    collected.has(selectedDestination);

  const selectedIsSpecial =
    specialNames.includes(selectedDestination);


  // ========================================
  // MAP INTERACTION
  // ========================================

  const selectDestination = (name) => {

    if (
      Object.prototype.hasOwnProperty.call(
        allStamps,
        name
      )
    ) {

      setSelectedDestination(name);

    }

  };


  const handleMapKeyDown = (event, name) => {

    if (
      event.key === "Enter" ||
      event.key === " "
    ) {

      event.preventDefault();

      selectDestination(name);

    }

  };


  const getLocalizedName = (name) => {

    return isArabic

      ? allStamps[name]?.arabic || name

      : name;

  };


  // ========================================
  // MAP DISPLAY
  // ========================================

  return (

    <section
      className="egypt-journey-map"
      dir={isArabic ? "rtl" : "ltr"}
    >

      {/* HEADING */}

      <div className="journey-map-heading">

        <p className="editorial-eyebrow">

          {isArabic
            ? "النسخة المصرية"
            : "THE EGYPTIAN EDITION"}

        </p>

        <h2>

          {isArabic
            ? "رحلتي عبر مصر."
            : "My Fashion Journey."}

        </h2>

        <p>

          {isArabic
            ? "لكل وجهة قصة مختلفة."
            : "Every destination tells a different story."}

        </p>

      </div>


      {/* COLLECTION PROGRESS */}

      <div className="journey-map-stats">

        <div>

          <strong dir="ltr">

            {formatMapDigits(
              dataAvailable ? `${governorateCount} / 27` : "—",
              isArabic
            )}

          </strong>

          <span>

            {isArabic
              ? "المحافظات المكتشفة"
              : "Governorates discovered"}

          </span>

        </div>

        <div>

          <strong dir="ltr">

            {formatMapDigits(
              dataAvailable ? `${percentage}%` : "—",
              isArabic
            )}

          </strong>

          <span>

            {isArabic
              ? "من المحافظات تم اكتشافها"
              : "Egypt explored"}

          </span>

        </div>

      </div>


      {/* MAIN MAP LAYOUT */}

      <div className="journey-map-layout">


        {/* GEOGRAPHICAL MAP */}

        <div className="journey-map-paper">

          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className="egypt-map-svg"
            direction="ltr"
            role="group"
            aria-label={
              isArabic
                ? "خريطة محافظات مصر"
                : "Interactive map of Egypt"
            }
            style={{
              display: "block",
              width: "100%",
              height: "auto"
            }}
          >


            {/* ALL 27 GOVERNORATES */}

            {mapRegions.map((region) => {

              const stamp =
                GOVERNORATE_STAMPS[region.name];

              const isCollected =
                collected.has(region.name);

              const isSelected =
                selectedDestination === region.name;

              return (

                <path

                  key={region.name}

                  d={region.path}

                  className={
                    `journey-map-region ${
                      isSelected ? "selected" : ""
                    }`
                  }

                  fill={
                    dataAvailable && isCollected
                      ? stamp.color
                      : "#E5D9C3"
                  }

                  stroke={
                    isSelected
                      ? "#142D46"
                      : "#FFF9EE"
                  }

                  strokeWidth={
                    isSelected ? 2 : 1
                  }

                  strokeLinejoin="round"

                  vectorEffect="non-scaling-stroke"

                  role="button"

                  tabIndex={0}

                  aria-pressed={isSelected}

                  aria-label={
                    getLocalizedName(region.name)
                  }

                  onClick={() =>
                    selectDestination(region.name)
                  }

                  onKeyDown={(event) =>
                    handleMapKeyDown(
                      event,
                      region.name
                    )
                  }

                  style={{
                    cursor: "pointer"
                  }}

                >

                  <title>

                    {getLocalizedName(region.name)}

                  </title>

                </path>

              );

            })}


            {/* EIGHT SPECIAL DESTINATIONS */}

            {specialMarkers.map((marker) => {

              const isCollected =
                dataAvailable &&
                collected.has(marker.name);

              const isSelected =
                selectedDestination === marker.name;

              const [offsetX, offsetY] =
                MARKER_OFFSETS[marker.name] ||
                [0, 0];

              const x = marker.x + offsetX;

              const y = marker.y + offsetY;

              return (

                <g
                  key={marker.name}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={
                    getLocalizedName(marker.name)
                  }

                  onClick={() =>
                    selectDestination(marker.name)
                  }

                  onKeyDown={(event) =>
                    handleMapKeyDown(
                      event,
                      marker.name
                    )
                  }

                  style={{
                    cursor: "pointer"
                  }}
                >

                  <title>

                    {getLocalizedName(marker.name)}

                  </title>


                  {/* CONNECTOR TO ACTUAL LOCATION */}

                  {(offsetX !== 0 ||
                    offsetY !== 0) && (

                    <g pointerEvents="none">

                      <line
                        x1={marker.x}
                        y1={marker.y}
                        x2={x}
                        y2={y}
                        stroke="#927B52"
                        strokeWidth="1.2"
                      />

                      <circle
                        cx={marker.x}
                        cy={marker.y}
                        r="2"
                        fill="#142D46"
                      />

                    </g>

                  )}


                  {/* CLICKABLE CITY MARKER */}

                  <g transform={`translate(${x} ${y})`}>

                    <circle
                      r="15"
                      fill="transparent"
                    />


                    {isSelected && (

                      <circle
                        r="13"
                        fill="none"
                        stroke="#142D46"
                        strokeWidth="1.5"
                      />

                    )}


                    <circle
                      r="10"
                      fill={
                        isCollected
                          ? "#D5A34C"
                          : "#FFF9EE"
                      }
                      stroke={
                        isCollected || isSelected
                          ? "#142D46"
                          : "#927B52"
                      }
                      strokeWidth="1.4"
                    />


                    <path
                      d="
                        M 0 -7
                        L 2 -2
                        L 7 -2
                        L 3 1
                        L 4.5 6
                        L 0 3
                        L -4.5 6
                        L -3 1
                        L -7 -2
                        L -2 -2
                        Z
                      "

                      fill={
                        isCollected
                          ? "#FFF9EE"
                          : "none"
                      }

                      stroke={
                        isCollected
                          ? "#FFF9EE"
                          : "#927B52"
                      }

                      strokeWidth="0.9"

                      strokeLinejoin="round"

                      pointerEvents="none"
                    />

                  </g>

                </g>

              );

            })}

          </svg>


          {/* MAP LEGEND */}

          <div className="journey-map-legend">

            <span>

              <i
                style={{
                  background: "#A82D38"
                }}
              />

              {isArabic
                ? "تم الاكتشاف"
                : "Discovered"}

            </span>

            <span>

              <i
                style={{
                  background: "#E5D9C3"
                }}
              />

              {isArabic
                ? "لم يتم الاكتشاف"
                : "Unexplored"}

            </span>

            <span>

              <span
                aria-hidden="true"
                style={{
                  color: "#D5A34C",
                  fontSize: "18px"
                }}
              >

                ★

              </span>

              {isArabic
                ? "وجهة خاصة مكتشفة"
                : "Collected special city"}

            </span>

            <span>

              <span
                aria-hidden="true"
                style={{
                  color: "#927B52",
                  fontSize: "18px"
                }}
              >

                ☆

              </span>

              {isArabic
                ? "وجهة خاصة مغلقة"
                : "Locked special city"}

            </span>

          </div>


          {/* SPECIAL DESTINATION COUNTER */}

          <p
            style={{
              color: "#927B52",
              fontSize: "12px",
              textAlign: "center",
              margin: "15px 0 8px"
            }}
          >

            {isArabic
              ? "الوجهات الخاصة المكتشفة"
              : "Special destinations discovered"}

            {": "}

            <strong dir="ltr">

              {formatMapDigits(
                dataAvailable ? `${specialCount} / 8` : "—",
                isArabic
              )}

            </strong>

          </p>

        </div>


        {/* SELECTED DESTINATION */}

        <aside
          className="journey-map-details"
          aria-live="polite"
        >

          <p className="editorial-eyebrow">

            {isArabic
              ? "اكتشف وجهتك"
              : "DISCOVER YOUR DESTINATION"}

          </p>


          {/* DESTINATION SELECTOR */}

          <label htmlFor={selectId}>

            {isArabic
              ? "اختر الوجهة"
              : "Select a destination"}

          </label>

          <select
            id={selectId}

            value={selectedDestination}

            onChange={(event) =>
              selectDestination(event.target.value)
            }
          >

            <optgroup
              label={
                isArabic
                  ? "محافظات مصر"
                  : "Egyptian governorates"
              }
            >

              {governorateNames.map((name) => (

                <option
                  key={name}
                  value={name}
                >

                  {getLocalizedName(name)}

                </option>

              ))}

            </optgroup>


            <optgroup
              label={
                isArabic
                  ? "الوجهات الخاصة"
                  : "Special destinations"
              }
            >

              {specialNames.map((name) => (

                <option
                  key={name}
                  value={name}
                >

                  {getLocalizedName(name)}

                </option>

              ))}

            </optgroup>

          </select>


          {/* DESTINATION STAMP */}

          <MapDestinationStamp

            name={selectedDestination}

            collected={
              dataAvailable && selectedCollected
            }

          />


          <h3>

            {getLocalizedName(
              selectedDestination
            )}

          </h3>


          <p className="journey-map-landmark">

            {isArabic

              ? selectedIsSpecial
                ? "ختم الإصدار الخاص"
                : "ختم المحافظة"

              : selectedStamp.landmark}

          </p>


          {/* SPECIAL DESTINATION INFORMATION */}

          {selectedIsSpecial && (

            <p
              style={{
                fontSize: "12px",
                color: "#927B52",
                margin: "0 0 15px"
              }}
            >

              {isArabic
                ? "المحافظة: "
                : "Governorate: "}

              {getLocalizedName(
                selectedStamp.governorate
              )}

            </p>

          )}


          <div
            className={
              `journey-map-status ${
                dataAvailable && selectedCollected
                  ? "collected"
                  : "locked"
              }`
            }
          >

            {!dataAvailable

              ? isArabic
                ? "الحالة غير متاحة"
                : "Collection status unavailable"

              : selectedCollected

                ? isArabic
                  ? "✓ تم اكتشاف الوجهة"
                  : "✓ Destination discovered"

                : isArabic
                  ? "لم يتم فتح الختم بعد"
                  : "Stamp not yet unlocked"}

          </div>


          <p className="journey-map-description">

            {!dataAvailable

              ? isArabic
                ? "تعذر تحميل بيانات جواز سفرك."
                : "Your passport data is currently unavailable."

              : selectedCollected

                ? isArabic
                  ? "هذه الوجهة أصبحت جزءاً من رحلتك."
                  : "This destination is now part of your fashion journey."

                : isArabic
                  ? "أكمل تبادلاً مؤهلاً لاكتساب ختم هذه الوجهة."
                  : "Complete an eligible exchange to earn this destination's passport stamp."}

          </p>

        </aside>

      </div>


      {/* MAP DATA ATTRIBUTION */}

      <p className="journey-map-attribution">

        {isArabic
          ? "بيانات الحدود الجغرافية:"
          : "Geographical boundaries:"}

        {" "}

        <a
          href="https://www.geoboundaries.org/"
          target="_blank"
          rel="noopener noreferrer"
        >

          geoBoundaries

        </a>

        {" · "}

        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
        >

          © OpenStreetMap contributors

        </a>

      </p>

    </section>

  );

}

export default EgyptJourneyMap;
