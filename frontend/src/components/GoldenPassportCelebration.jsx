
import React, {
  useEffect,
  useRef,
  useId
} from "react";

import ReWearLogo from "./ReWearLogo";

import { useLanguage } from "./context/LanguageContext";


// ==========================================
// GOLDEN PASSPORT CELEBRATION
// ==========================================

function GoldenPassportCelebration({

  unlocked = false,

  onClose,

  onOpenPassport

}) {

  const { language } = useLanguage();

  const isArabic = language === "ar";

  const dialogRef = useRef(null);

  const titleId = useId();


  // ========================================
  // OPEN THE CELEBRATION
  // ========================================

  useEffect(() => {

    const dialog = dialogRef.current;

    if (!unlocked || !dialog) return;

    if (!dialog.open) {

      dialog.showModal();

    }

    return () => {

      if (dialog.open) {

        dialog.close();

      }

    };

  }, [unlocked]);


  // ========================================
  // CLOSE CELEBRATION
  // ========================================

  const closeCelebration = () => {

    dialogRef.current?.close();

    onClose?.();

  };


  // ========================================
  // OPEN GOLDEN PASSPORT
  // ========================================

  const openPassport = () => {

    dialogRef.current?.close();

    onClose?.();

    onOpenPassport?.();

  };


  // Do not display the celebration
  // unless the achievement is unlocked.

  if (!unlocked) return null;


  // ========================================
  // CELEBRATION DISPLAY
  // ========================================

  return (

    <dialog
      ref={dialogRef}
      className="golden-celebration-dialog"
      aria-labelledby={titleId}
      dir={isArabic ? "rtl" : "ltr"}
      onCancel={(event) => {

        event.preventDefault();

        closeCelebration();

      }}
    >

      <div className="golden-celebration-content">

        <button
          type="button"
          className="golden-celebration-close"
          onClick={closeCelebration}
          aria-label={
            isArabic
              ? "إغلاق"
              : "Close celebration"
          }
        >

          ×

        </button>


        <p className="golden-celebration-eyebrow">

          {isArabic
            ? "ريوير • الإصدار الذهبي"
            : "REWEAR • THE GOLDEN EDITION"}

        </p>


        {/* DECORATIVE GOLD PARTICLES */}

        <div
          className="golden-celebration-particles"
          aria-hidden="true"
        >

          {Array.from(
            { length: 18 },
            (_, index) => (

              <span
                key={index}
                style={{

                  "--particle-angle":
                    `${index * 20}deg`,

                  "--particle-delay":
                    `${(index % 6) * 0.15}s`

                }}
              />

            )
          )}

        </div>


        {/* EXCLUSIVE GOLDEN PASSPORT */}

        <div className="golden-reward-stage">

          <div className="golden-reward-glow" />

          <div className="golden-reward-book">

            <div className="golden-reward-frame">

              <p>

                {isArabic
                  ? "جواز السفر الذهبي"
                  : "GOLDEN PASSPORT"}

              </p>

              <div className="golden-reward-logo">

                <ReWearLogo
                  variant="original"
                  showWordmark={true}
                  showTagline={false}
                />

              </div>

              <span>

                {isArabic
                  ? "النسخة المصرية"
                  : "EGYPTIAN EDITION"}

              </span>

            </div>

          </div>

        </div>


        {/* ACHIEVEMENT MESSAGE */}

        <h2 id={titleId}>

          {isArabic
            ? "أنت الآن المستكشف الذهبي."
            : "You are a Golden Explorer."}

        </h2>

        <p className="golden-celebration-description">

          {isArabic

            ? "٢٧ محافظة. قصص لا تُحصى. رحلة استثنائية واحدة."

            : "27 governorates. Countless stories. One extraordinary journey."}

        </p>


        {/* COMPLETED COLLECTION */}

        <div className="golden-celebration-progress">

          <strong dir="ltr">

            27 / 27

          </strong>

          <progress
            value={27}
            max={27}
            aria-label={
              isArabic
                ? "تم جمع جميع أختام المحافظات"
                : "All governorate stamps collected"
            }
          />

          <span>

            {isArabic
              ? "تم فتح جواز السفر الذهبي"
              : "GOLDEN PASSPORT UNLOCKED"}

          </span>

        </div>


        {/* CELEBRATION ACTIONS */}

        <div className="golden-celebration-actions">

          <button
            type="button"
            className="golden-celebration-primary"
            onClick={
              onOpenPassport
                ? openPassport
                : closeCelebration
            }
          >

            {isArabic
              ? "افتح جواز سفرك الذهبي"
              : "Open my Golden Passport"}

          </button>

          <button
            type="button"
            className="golden-celebration-secondary"
            onClick={closeCelebration}
          >

            {isArabic
              ? "واصل رحلتك"
              : "Continue my journey"}

          </button>

        </div>

        <p className="golden-celebration-slogan">

          {isArabic
            ? "لكل قطعة رحلة."
            : "Every Piece Has a Journey."}

        </p>

      </div>

    </dialog>

  );

}

export default GoldenPassportCelebration;
