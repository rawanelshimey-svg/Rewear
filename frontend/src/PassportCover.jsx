
import React from "react";
import ReWearLogo from "./ReWearLogo";
import { useLanguage } from "./LanguageContext";
import "./PassportCover.css";

function PassportCover({ onOpen }) {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  return (
    <div className="passport-cover-stage">

      {/* Floating shadow */}

      <div
        className="passport-floating-shadow"
        aria-hidden="true"
      />

      {/* Floating 3D book */}

      <div className="passport-floating-book">

        <button
          type="button"
          className="passport-cover-button"
          onClick={onOpen}
          aria-label={
            isArabic
              ? "افتح جواز سفر الموضة"
              : "Open your Fashion Passport"
          }
        >

          {/* Back cover */}

          <span
            className="passport-back-cover"
            aria-hidden="true"
          />

          {/* Realistic paper edges */}

          <span
            className="passport-paper-edges"
            aria-hidden="true"
          />

          {/* Front leather cover */}

          <span className="passport-front-cover">

            <span
              className="passport-book-spine"
              aria-hidden="true"
            />

            <span className="passport-cover-frame">

              {/* Passport title */}

              <span className="passport-cover-title">
                {isArabic
                  ? "جواز سفر الموضة"
                  : "FASHION PASSPORT"}
              </span>

              {/* Official ReWear logo */}

              <span className="passport-cover-brand">

                <ReWearLogo
                  variant="gold"
                  showWordmark={true}
                  showTagline={false}
                />

              </span>

              {/* Egyptian edition */}

              <span className="passport-cover-edition">

                <span
                  className="passport-edition-line"
                  aria-hidden="true"
                />

                <span>
                  {isArabic
                    ? "النسخة المصرية"
                    : "EGYPTIAN EDITION"}
                </span>

                <span
                  className="passport-edition-line"
                  aria-hidden="true"
                />

              </span>

            </span>

          </span>

        </button>

      </div>

      {/* Small interaction hint */}

      <p className="passport-open-hint">
        {isArabic
          ? "اضغط على جواز السفر لفتحه"
          : "Tap the passport to open"}
      </p>

    </div>
  );
}

export default PassportCover;
