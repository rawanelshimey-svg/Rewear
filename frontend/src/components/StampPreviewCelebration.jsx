
import React, { useState } from "react";

import {
  useLocation,
  useNavigate
} from "react-router-dom";

import StampPreviewOriginal from "./StampPreviewOriginal";

import StampCelebration from "./StampCelebration";

import { useLanguage } from "./context/LanguageContext";


// ==========================================
// STAMP CELEBRATION TESTING PAGE
// ==========================================

function StampPreview() {

  const { language } = useLanguage();

  const isArabic = language === "ar";

  const location = useLocation();

  const navigate = useNavigate();

  const [reward, setReward] = useState(null);


  // Keep the original stamp preview available.

  const params = new URLSearchParams(
    location.search
  );

  const celebrationMode =
    params.get("celebration") === "1";


  if (!celebrationMode) {

    return <StampPreviewOriginal />;

  }


  // ========================================
  // DEMONSTRATION REWARDS
  // ========================================

  const testRewards = [

    {
      city: "Cairo",
      arabic: "القاهرة",
      color: "#A82D38",
      stamps: ["Cairo"],
      description: isArabic
        ? "ختم محافظة واحد"
        : "One governorate stamp"
    },

    {
      city: "Hurghada",
      arabic: "الغردقة",
      color: "#285CB0",
      stamps: ["Red Sea", "Hurghada"],
      description: isArabic
        ? "ختم البحر الأحمر وختم الغردقة"
        : "Red Sea + Hurghada stamps"
    },

    {
      city: "Dahab",
      arabic: "دهب",
      color: "#9C7435",
      stamps: ["South Sinai", "Dahab"],
      description: isArabic
        ? "ختم جنوب سيناء وختم دهب"
        : "South Sinai + Dahab stamps"
    }

  ];


  // ========================================
  // START DEMONSTRATION
  // ========================================

  const startCelebration = (stamps) => {

    setReward(stamps);

  };


  // ========================================
  // CLOSE DEMONSTRATION
  // ========================================

  const closeCelebration = () => {

    setReward(null);

  };


  // ========================================
  // OPEN THE ACTUAL PASSPORT
  // ========================================

  const openPassport = () => {

    setReward(null);

    navigate("/passport");

  };


  // ========================================
  // TESTING PAGE
  // ========================================

  return (

    <main
      style={{
        maxWidth: "1000px",
        margin: "0 auto",
        padding: "45px 5%",
        minHeight: "75vh",
        color: "#142D46"
      }}
    >

      <div
        style={{
          textAlign: "center",
          marginBottom: "35px"
        }}
      >

        <p className="editorial-eyebrow">

          {isArabic
            ? "مختبر ريوير"
            : "THE REWEAR LAB"}

        </p>

        <h1
          style={{
            fontFamily: isArabic
              ? "var(--arabic)"
              : "var(--display)",

            fontSize: "clamp(28px, 5vw, 48px)",

            fontWeight: 500
          }}
        >

          {isArabic
            ? "احتفل برحلتك"
            : "Celebrate your journey."}

        </h1>

        <p
          style={{
            color: "#647080",
            lineHeight: 1.7
          }}
        >

          {isArabic
            ? "اختبر تجربة الحصول على أختام جديدة."
            : "Discover the experience of earning new passport stamps."}

        </p>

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


      {/* TEST DESTINATIONS */}

      <div
        style={{
          display: "grid",

          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",

          gap: "18px"
        }}
      >

        {testRewards.map((item, index) => (

          <button
            key={item.city}
            type="button"

            onClick={() =>
              startCelebration(item.stamps)
            }

            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",

              gap: "15px",
              padding: "25px",

              minHeight: "210px",

              background: "#FFF9EE",
              color: "#142D46",

              border: `1px solid ${item.color}`,

              textAlign: "start",

              borderRadius: "4px"
            }}
          >

            <span
              style={{
                fontSize: "13px",
                color: item.color
              }}
            >

              {String(index + 1).padStart(2, "0")}

            </span>

            <span
              style={{
                fontFamily: isArabic
                  ? "var(--arabic)"
                  : "var(--display)",

                fontSize: "30px"
              }}
            >

              {isArabic
                ? item.arabic
                : item.city}

            </span>

            <span
              style={{
                color: "#647080",
                fontSize: "14px"
              }}
            >

              {item.description}

            </span>

            <strong
              style={{
                marginTop: "auto",
                color: item.color,
                fontSize: "13px"
              }}
            >

              {isArabic
                ? "اختبر الاحتفال"
                : "Test celebration"}

              {" "}

              {isArabic ? "←" : "→"}

            </strong>

          </button>

        ))}

      </div>


      {/* ORIGINAL STAMP PREVIEW */}

      <button
        type="button"

        onClick={() =>
          navigate("/stamp-preview")
        }

        style={{
          display: "block",

          margin: "30px auto",

          padding: "10px 20px",

          background: "transparent",

          color: "#A82D38",

          border: "1px solid #A82D38",

          borderRadius: "4px"
        }}
      >

        {isArabic
          ? "العودة إلى مجموعة الأختام"
          : "Back to original stamp preview"}

      </button>


      {/* STAMP CELEBRATION WINDOW */}

      {reward && (

        <StampCelebration

          newlyUnlockedStamps={reward}

          onClose={closeCelebration}

          onOpenPassport={openPassport}

        />

      )}

    </main>

  );

}

export default StampPreview;
