import React, { useId } from "react";
import "../assets/styles/PassportStamp.css";
import { CITY_STAMPS, DEFAULT_STAMP } from "../assets/data/cityStamps";
import { useLanguage } from "./context/LanguageContext";
import { translations } from "../assets/data/translations";

function PassportStamp({ city = "", trigger = 0 }) {
  const { language } = useLanguage();
  const t = translations[language];
  const isArabic = language === "ar";

  const gradientId = useId();
  const stamp = CITY_STAMPS[city] || DEFAULT_STAMP;
  const shouldAnimate = trigger > 0;
  const cityName = CITY_STAMPS[city] ? city : "ReWear";

  const renderBorder = () => {
    if (stamp.shape === "rectangle") {
      return (
        <>
          <rect
            x="-78"
            y="-72"
            width="156"
            height="144"
            rx="8"
            strokeWidth="3"
          />

          <rect
            x="-71"
            y="-65"
            width="142"
            height="130"
            rx="5"
            strokeDasharray="3 3"
          />
        </>
      );
    }

    if (stamp.shape === "oval") {
      return (
        <>
          <ellipse rx="82" ry="72" strokeWidth="3" />

          <ellipse
            rx="75"
            ry="65"
            strokeDasharray="3 3"
          />
        </>
      );
    }

    return (
      <>
        <circle r="77" strokeWidth="3" />

        <circle
          r="70"
          strokeDasharray="3 3"
        />
      </>
    );
  };

  return (
    <div
      className="passport-stamp-scene"
      style={{ "--stamp-color": stamp.color }}
      lang={language}
      dir={isArabic ? "rtl" : "ltr"}
    >
      {/* Passport header */}

      <div className="passport-stamp-header">
        <span>
          <bdi lang="en" dir="ltr">REWEAR</bdi>
          {" • "}
          {isArabic ? "مصر" : "EGYPT"}
        </span>

        <span>{t.passport}</span>
      </div>

      {/* Passport heading */}

      <h2
        lang={language}
        dir={isArabic ? "rtl" : "ltr"}
      >
        {t.journeyContinues}
      </h2>

      {/* Passport illustration */}

      <svg
        key={`${city}-${trigger}`}
        className="passport-stamp-art"
        viewBox="0 0 340 350"
        role="img"
        direction="ltr"
        aria-label={
          isArabic
            ? `ختم ${stamp.arabic}`
            : `${cityName} exchange completed stamp`
        }
      >
        <defs>
          <linearGradient id={gradientId}>
            <stop offset="0%" stopColor="#52301C" />
            <stop offset="45%" stopColor="#BE8955" />
            <stop offset="75%" stopColor="#98643B" />
            <stop offset="100%" stopColor="#59351F" />
          </linearGradient>
        </defs>

        {/* Passport paper */}

        <rect
          x="22"
          y="117"
          width="296"
          height="220"
          rx="4"
          fill="#FAF5E9"
          stroke="#C7BA91"
        />

        <rect
          x="30"
          y="125"
          width="280"
          height="204"
          rx="2"
          fill="none"
          stroke="#C7BA91"
          strokeDasharray="3 4"
        />

        {/* Bilingual stamp impression */}

        <g transform="translate(170 225) rotate(-8)">
          <g
            className={
              shouldAnimate
                ? "passport-ink ink-animated"
                : "passport-ink"
            }
            stroke={stamp.color}
            fill="none"
          >
            {renderBorder()}

            <text
              y="-47"
              textAnchor="middle"
              fill={stamp.color}
              stroke="none"
              fontSize="8"
              letterSpacing="2"
              direction="ltr"
              lang="en"
            >
              REWEAR • EGYPT
            </text>

            {/* Arabic destination name */}

            <text
              y="-24"
              textAnchor="middle"
              fill={stamp.color}
              stroke="none"
              fontSize="21"
              fontWeight="bold"
              className="stamp-arabic"
              lang="ar"
              direction="rtl"
            >
              {stamp.arabic}
            </text>

            {/* City landmark */}

            <g transform="translate(0 6) scale(0.7)">
              <path
                d={stamp.drawing}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* English destination name */}

            <text
              y="43"
              textAnchor="middle"
              fill={stamp.color}
              stroke="none"
              fontSize={
                cityName.length > 9 ? "12" : "15"
              }
              fontWeight="900"
              letterSpacing="1"
              direction="ltr"
              lang="en"
            >
              {cityName.toUpperCase()}
            </text>

            <text
              y="57"
              textAnchor="middle"
              fill={stamp.color}
              stroke="none"
              fontSize="8"
              fontWeight="bold"
              direction="ltr"
              lang="en"
            >
              SWAP COMPLETED
            </text>
          </g>
        </g>

        {/* Stamper shadow */}

        {shouldAnimate && (
          <ellipse
            className="passport-stamp-shadow"
            cx="170"
            cy="223"
            rx="70"
            ry="14"
            fill="#372419"
          />
        )}

        {/* Wooden rubber stamper */}

        {shouldAnimate && (
          <g transform="translate(170 225)">
            <g className="passport-stamper">

              {/* Wooden handle */}

              <ellipse
                cx="0"
                cy="-82"
                rx="25"
                ry="24"
                fill={`url(#${gradientId})`}
                stroke="#59351F"
              />

              {/* Handle neck */}

              <path
                d="M-15 -68 Q-7 -48 -23 -29 H23 Q7 -48 15 -68 Z"
                fill={`url(#${gradientId})`}
                stroke="#59351F"
              />

              {/* Wooden base */}

              <rect
                x="-68"
                y="-30"
                width="136"
                height="23"
                rx="8"
                fill={`url(#${gradientId})`}
                stroke="#59351F"
              />

              {/* Rubber base */}

              <rect
                x="-66"
                y="-9"
                width="132"
                height="12"
                rx="3"
                fill="#302521"
              />

              {/* Colored ink edge */}

              <rect
                x="-64"
                y="0"
                width="128"
                height="4"
                rx="2"
                fill={stamp.color}
              />

              {/* Wooden highlight */}

              <path
                d="M-13 -94 Q-3 -102 9 -95"
                stroke="#E4BC8B"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          </g>
        )}

        {/* Translated passport slogan */}

        <text
          x="170"
          y="321"
          textAnchor="middle"
          fontSize={isArabic ? "12" : "9"}
          letterSpacing={isArabic ? "0" : "1.5"}
          fill="#203D54"
          direction={isArabic ? "rtl" : "ltr"}
          lang={language}
        >
          {isArabic
            ? t.oneGarment
            : t.oneGarment.toUpperCase()}
        </text>
      </svg>

      {/* Destination information */}

      <div className="passport-destination">
        <span>
          {CITY_STAMPS[city]
            ? t.destinationUnlocked
            : t.exchangeCompleted}
        </span>

        <strong
          lang={language}
          dir={isArabic ? "rtl" : "ltr"}
        >
          {CITY_STAMPS[city]
            ? isArabic
              ? stamp.arabic
              : cityName
            : "ReWear"}
        </strong>
      </div>

      {/* Translated passport footer */}

      <p
        className="passport-stamp-footer"
        lang={language}
        dir={isArabic ? "rtl" : "ltr"}
      >
        {t.heroSubtitle}
      </p>
    </div>
  );
}

export default PassportStamp;