
import React, { useState } from "react";

import {
  useLocation,
  useNavigate
} from "react-router-dom";

import StampPreviewCelebration
  from "./StampPreviewCelebration";

import EgyptJourneyMap
  from "./EgyptJourneyMap";

import { useLanguage }
  from "./context/LanguageContext";

import "../assets/styles/EgyptJourneyMap.css";


// ==========================================
// SAMPLE PASSPORT DATA — DEMONSTRATION ONLY
// ==========================================

const SAMPLE_DESTINATIONS = [
  "Cairo",
  "Alexandria",
  "Red Sea",
  "South Sinai",
  "Matrouh",
  "Hurghada",
  "Dahab",
  "Siwa"
];

// ==========================================
// MAP DEMONSTRATION
// ==========================================

function StampPreview() {

  const location = useLocation();

  const navigate = useNavigate();

  const { language } = useLanguage();

  const isArabic = language === "ar";

  const [sampleMode, setSampleMode] =
    useState(false);


  const params = new URLSearchParams(
    location.search
  );

  const mapMode =
    params.get("map") === "1";


  // ========================================
  // PRESERVE ALL EXISTING STAMP PREVIEWS
  // ========================================

  if (!mapMode) {

    return <StampPreviewCelebration />;

  }


  // ========================================
  // PREVIEW BUTTON STYLING
  // ========================================

  const buttonStyle = (active) => ({

    padding: "12px 20px",

    minHeight: "44px",

    background: active
      ? "#142D46"
      : "transparent",

    color: active
      ? "#FFF9EE"
      : "#142D46",

    border: active
      ? "1px solid #142D46"
      : "1px solid #D8C6A8",

    borderRadius: "3px",

    fontSize: "13px",

    cursor: "pointer"

  });


  // ========================================
  // MAP TESTING PAGE
  // ========================================

  return (

    <main
      dir={isArabic ? "rtl" : "ltr"}
      style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "25px 12px",
        minHeight: "75vh"
      }}
    >

      {/* DEMONSTRATION HEADING */}

      <div
        style={{
          textAlign: "center",
          padding: "20px 10px"
        }}
      >

        <p className="editorial-eyebrow">

          {isArabic
            ? "مختبر ريوير"
            : "THE REWEAR LAB"}

        </p>

        <h1
          style={{
            color: "#142D46",

            fontFamily: isArabic
              ? "var(--arabic)"
              : "var(--display)",

            fontSize: "clamp(26px, 5vw, 40px)",

            fontWeight: 500
          }}
        >

          {isArabic
            ? "اختبار خريطة الرحلة"
            : "Journey map preview"}

        </h1>

        <p
          style={{
            color: "#A82D38",
            fontSize: "12px"
          }}
        >

          {isArabic

            ? "وضع تجريبي — لن يتم حفظ أي أختام."

            : "DEMO MODE — No stamps will be saved."}

        </p>

      </div>


      {/* SWITCH BETWEEN TEST PASSPORTS */}

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "10px"
        }}
      >

        <button
          type="button"

          aria-pressed={!sampleMode}

          onClick={() =>
            setSampleMode(false)
          }

          style={buttonStyle(!sampleMode)}
        >

          {isArabic
            ? "جواز سفر فارغ"
            : "Empty passport"}

        </button>


        <button
          type="button"

          aria-pressed={sampleMode}

          onClick={() =>
            setSampleMode(true)
          }

          style={buttonStyle(sampleMode)}
        >

          {isArabic
            ? "جواز سفر تجريبي"
            : "Sample passport"}

        </button>

      </div>


      {/* INTERACTIVE MAP */}

      <EgyptJourneyMap

        collectedDestinations={
          sampleMode
            ? SAMPLE_DESTINATIONS
            : []
        }

        dataAvailable={true}

      />


      {/* RETURN TO PREVIOUS DEMONSTRATION */}

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          padding: "15px"
        }}
      >

        <button
          type="button"

          onClick={() =>
            navigate(
              "/stamp-preview?celebration=1"
            )
          }

          style={{
            ...buttonStyle(false),
            color: "#A82D38",
            borderColor: "#A82D38"
          }}
        >

          {isArabic
            ? "العودة إلى تجربة الأختام"
            : "Back to stamp celebration"}

        </button>

      </div>

    </main>

  );

}

export default StampPreview;
