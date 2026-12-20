
import React, { useState } from "react";

import {
  useLocation,
  useNavigate
} from "react-router-dom";

import StampPreviewMap from "../components/StampPreviewMap";

import GoldenPassportCelebration
  from "../components/GoldenPassportCelebration";

import ReWearLogo from "../components/ReWearLogo";

import { useLanguage } from "../components/context/LanguageContext";

import "../assets/styles/GoldenPassportCelebration.css";


// ==========================================
// GOLDEN PASSPORT DEMONSTRATION
// ==========================================

function StampPreview() {

  const location = useLocation();

  const navigate = useNavigate();

  const { language } = useLanguage();

  const isArabic = language === "ar";

  const [showCelebration, setShowCelebration] =
    useState(false);


  const params = new URLSearchParams(
    location.search
  );

  const goldenMode =
    params.get("golden") === "1";


  // ========================================
  // PRESERVE EXISTING DEMONSTRATIONS
  // ========================================

  if (!goldenMode) {

    return <StampPreviewMap />;

  }


  // ========================================
  // GOLDEN PASSPORT TEST PAGE
  // ========================================

  return (

    <main
      dir={isArabic ? "rtl" : "ltr"}
      style={{
        maxWidth: "900px",
        margin: "0 auto",
        padding: "45px 20px",
        minHeight: "75vh",
        textAlign: "center",
        color: "#142D46"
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
          ? "رحلتك الذهبية."
          : "Your Golden Journey."}

      </h1>

      <p
        style={{
          color: "#647080",
          lineHeight: 1.7
        }}
      >

        {isArabic

          ? "اكتشف تجربة فتح جواز السفر الذهبي."

          : "Discover the experience of unlocking the Golden Passport."}

      </p>

      <p
        style={{
          color: "#A82D38",
          fontSize: "12px"
        }}
      >

        {isArabic

          ? "وضع تجريبي — لن يتم حفظ أي إنجاز."

          : "DEMO MODE — No achievements will be saved."}

      </p>


      {/* GOLDEN ACHIEVEMENT TEST CARD */}

      <section
        style={{
          maxWidth: "400px",

          margin: "35px auto",

          padding: "30px 24px",

          background: "#142D46",

          color: "#FFF9EE",

          border: "1px solid #D5A34C",

          borderRadius: "5px",

          boxShadow:
            "0 12px 30px rgba(20,45,70,0.12)"
        }}
      >

        <div
          style={{
            width: "120px",
            margin: "0 auto 20px"
          }}
        >

          <ReWearLogo
            variant="gold"
            showWordmark={true}
            showTagline={false}
          />

        </div>

        <p
          style={{
            color: "#D5A34C",
            letterSpacing: isArabic
              ? "normal"
              : "2px",
            fontSize: "11px"
          }}
        >

          {isArabic
            ? "الإصدار الذهبي"
            : "THE GOLDEN EDITION"}

        </p>

        <h2
          style={{
            fontFamily: isArabic
              ? "var(--arabic)"
              : "var(--display)",

            fontSize: "32px",

            fontWeight: 500,

            color: "#F1CC80"
          }}
        >

          {isArabic
            ? "المستكشف الذهبي"
            : "Golden Explorer"}

        </h2>

        <strong
          dir="ltr"
          style={{
            display: "block",
            color: "#D5A34C",
            fontSize: "36px",
            margin: "15px 0"
          }}
        >

          27 / 27

        </strong>

        <div
          style={{
            height: "6px",
            background: "#D5A34C",
            borderRadius: "10px",
            margin: "15px 0"
          }}
        />

        <p
          style={{
            fontSize: "13px",
            lineHeight: 1.6,
            color: "#E8DCC4"
          }}
        >

          {isArabic

            ? "تم جمع جميع أختام المحافظات في الوضع التجريبي."

            : "All governorate stamps collected in this demonstration."}

        </p>


        {/* TRIGGER GOLDEN CELEBRATION */}

        <button
          type="button"

          onClick={() =>
            setShowCelebration(true)
          }

          style={{
            width: "100%",

            minHeight: "48px",

            marginTop: "15px",

            padding: "12px 18px",

            background: "#D5A34C",

            color: "#142D46",

            border: "1px solid #F5DA91",

            borderRadius: "3px",

            fontWeight: 600,

            cursor: "pointer"
          }}
        >

          {isArabic
            ? "اختبر الاحتفال الذهبي"
            : "Test Golden Celebration"}

        </button>

      </section>


      {/* RETURN TO MAP TEST */}

      <button
        type="button"

        onClick={() =>
          navigate("/stamp-preview?map=1")
        }

        style={{
          background: "transparent",

          color: "#A82D38",

          padding: "12px 20px",

          border: "1px solid #A82D38",

          borderRadius: "3px"
        }}
      >

        {isArabic
          ? "العودة إلى خريطة الرحلة"
          : "Back to journey map"}

      </button>


      {/* GOLDEN CELEBRATION WINDOW */}

      {showCelebration && (

        <GoldenPassportCelebration

          unlocked={true}

          onClose={() =>
            setShowCelebration(false)
          }

          onOpenPassport={() =>
            navigate("/passport?demoGolden=1")
          }

        />

      )}

    </main>

  );

}

export default StampPreview;
