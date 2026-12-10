
import React, {
  useState,
  useEffect,
  useRef
} from "react";

import PassportStamp from "./PassportStamp";

import { CITY_STAMPS } from "./cityStamps";

import { useLanguage } from "./LanguageContext";

import "./StampCelebration.css";


// ==========================================
// STAMP CELEBRATION
// ==========================================

function StampCelebration({
  newlyUnlockedStamps = [],
  onClose,
  onOpenPassport
}) {

  const { language } = useLanguage();

  const isArabic = language === "ar";

  const dialogRef = useRef(null);

  const [currentIndex, setCurrentIndex] =
    useState(0);

  const [animationTrigger, setAnimationTrigger] =
    useState(1);


  // ========================================
  // VALIDATE AND REMOVE DUPLICATE STAMPS
  // ========================================

  const validStamps = [
    ...new Set(
      newlyUnlockedStamps.filter(
        (destination) =>

          typeof destination === "string" &&

          Object.prototype.hasOwnProperty.call(
            CITY_STAMPS,
            destination
          )

      )
    )
  ];

  const hasStamps = validStamps.length > 0;

  const safeIndex = Math.min(
    currentIndex,
    Math.max(0, validStamps.length - 1)
  );

  const currentDestination =
    validStamps[safeIndex];

  const currentStamp =
    CITY_STAMPS[currentDestination];

  const isLastStamp =
    safeIndex === validStamps.length - 1;


  // ========================================
  // OPEN THE CELEBRATION WINDOW
  // ========================================

  useEffect(() => {

    const dialog = dialogRef.current;

    if (!hasStamps || !dialog) return;

    if (!dialog.open) {

      dialog.showModal();

    }

    return () => {

      if (dialog.open) {

        dialog.close();

      }

    };

  }, [hasStamps]);


  // ========================================
  // DISPLAY THE NEXT UNLOCKED STAMP
  // ========================================

  const showNextStamp = () => {

    if (isLastStamp) return;

    setCurrentIndex(
      (previous) => previous + 1
    );

    setAnimationTrigger(
      (previous) => previous + 1
    );

  };


  // ========================================
  // REPLAY THE STAMPING ANIMATION
  // ========================================

  const replayAnimation = () => {

    setAnimationTrigger(
      (previous) => previous + 1
    );

  };


  // ========================================
  // CLOSE CELEBRATION
  // ========================================

  const closeCelebration = () => {

    dialogRef.current?.close();

    onClose?.();

  };


  // ========================================
  // OPEN PERSONAL PASSPORT
  // ========================================

  const openPassport = () => {

    dialogRef.current?.close();

    onClose?.();

    onOpenPassport?.();

  };


  // ========================================
  // NO NEW STAMPS — NO CELEBRATION
  // ========================================

  if (!hasStamps) return null;


  // ========================================
  // CELEBRATION DISPLAY
  // ========================================

  return (

    <dialog
      ref={dialogRef}
      className="stamp-celebration-dialog"
      aria-labelledby="stamp-celebration-title"
      dir={isArabic ? "rtl" : "ltr"}
      onCancel={(event) => {

        event.preventDefault();

        closeCelebration();

      }}
    >

      <div className="stamp-celebration-content">

        {/* CLOSE BUTTON */}

        <button
          type="button"
          className="stamp-celebration-close"
          onClick={closeCelebration}
          aria-label={
            isArabic
              ? "إغلاق"
              : "Close celebration"
          }
        >

          ×

        </button>


        {/* CELEBRATION HEADING */}

        <p className="stamp-celebration-eyebrow">

          {isArabic
            ? "رحلتك مستمرة"
            : "YOUR JOURNEY CONTINUES"}

        </p>

        <h2 id="stamp-celebration-title">

          {isArabic
            ? "لقد اكتشفت وجهة جديدة!"
            : "A new destination unlocked!"}

        </h2>

        <p className="stamp-celebration-description">

          {isArabic
            ? "لقد منحت قطعة ملابس حياة جديدة وأضفت قصة جديدة إلى جواز سفرك."
            : "You've given a garment a second life and added a new story to your passport."}

        </p>


        {/* ORIGINAL RUBBER-STAMP ANIMATION */}

        <div className="stamp-celebration-animation">

          <PassportStamp

            key={currentDestination}

            city={currentDestination}

            trigger={animationTrigger}

          />

        </div>


        {/* DESTINATION INFORMATION */}

        <h3 className="stamp-celebration-destination">

          {isArabic
            ? currentStamp.arabic
            : currentDestination}

        </h3>

        <p className="stamp-celebration-edition">

          {currentStamp.special

            ? isArabic
              ? "ختم الإصدار الخاص"
              : "SPECIAL EDITION STAMP"

            : isArabic
              ? "ختم المحافظة"
              : "GOVERNORATE STAMP"}

        </p>


        {/* MULTIPLE STAMPS INDICATOR */}

        {validStamps.length > 1 && (

          <div
            className="stamp-celebration-progress"
            aria-live="polite"
          >

            {isArabic
              ? "الأختام الجديدة"
              : "New stamps"}

            <strong dir="ltr">

              {safeIndex + 1}
              {" / "}
              {validStamps.length}

            </strong>

            <div className="stamp-celebration-dots">

              {validStamps.map(
                (destination, index) => (

                  <span

                    key={destination}

                    className={
                      index === safeIndex
                        ? "active"
                        : index < safeIndex
                          ? "completed"
                          : ""
                    }

                  />

                )
              )}

            </div>

          </div>

        )}


        {/* REPLAY BUTTON */}

        <button
          type="button"
          className="stamp-celebration-replay"
          onClick={replayAnimation}
        >

          {isArabic
            ? "أعد مشاهدة الختم"
            : "Replay stamping animation"}

        </button>


        {/* NEXT STAMP OR PERSONAL PASSPORT */}

        <div className="stamp-celebration-actions">

          {!isLastStamp ? (

            <button
              type="button"
              className="stamp-celebration-primary"
              onClick={showNextStamp}
            >

              {isArabic
                ? "الختم التالي"
                : "Discover next stamp"}

              <span aria-hidden="true">

                {isArabic ? "←" : "→"}

              </span>

            </button>

          ) : (

            <button
              type="button"
              className="stamp-celebration-primary"
              onClick={
                onOpenPassport
                  ? openPassport
                  : closeCelebration
              }
            >

              {onOpenPassport

                ? isArabic
                  ? "افتح جواز سفرك"
                  : "Open my passport"

                : isArabic
                  ? "واصل رحلتك"
                  : "Continue my journey"}

            </button>

          )}

          <button
            type="button"
            className="stamp-celebration-secondary"
            onClick={closeCelebration}
          >

            {isArabic
              ? "المتابعة لاحقاً"
              : "Continue later"}

          </button>

        </div>

      </div>

    </dialog>

  );

}

export default StampCelebration;
