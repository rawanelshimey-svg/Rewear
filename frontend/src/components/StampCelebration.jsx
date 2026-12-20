import React, { useEffect, useRef } from "react";

import { CITY_STAMPS } from "../assets/data/cityStamps";
import { useLanguage } from "./context/LanguageContext";

import "../assets/styles/StampCelebration.css";

function StampCelebration({
  newlyUnlockedStamps = [],
  highlightDestination = "",
  onClose,
  onOpenPassport
}) {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const dialogRef = useRef(null);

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

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!hasStamps || !dialog) return undefined;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [hasStamps]);

  const closeCelebration = () => {
    dialogRef.current?.close();
    onClose?.();
  };

  const showPassport = () => {
    const target =
      highlightDestination &&
      validStamps.includes(highlightDestination)
        ? highlightDestination
        : validStamps[0];

    dialogRef.current?.close();
    onClose?.();
    onOpenPassport?.(target);
  };

  if (!hasStamps) return null;

  return (
    <dialog
      ref={dialogRef}
      className="stamp-celebration-dialog"
      aria-labelledby="stamp-celebration-title"
      dir={isArabic ? "rtl" : "ltr"}
      onCancel={() => onClose?.()}
    >
      <div className="stamp-celebration-content">
        <button
          type="button"
          className="stamp-celebration-close"
          onClick={closeCelebration}
          aria-label={isArabic ? "إغلاق" : "Close"}
        >
          ×
        </button>

        <p className="stamp-celebration-eyebrow">
          {isArabic ? "REWEAR • مصر" : "REWEAR • EGYPT"}
        </p>

        <h2 id="stamp-celebration-title">
          {isArabic
            ? "اكتمل التبادل!"
            : "Your exchange is complete!"}
        </h2>

        <p className="stamp-celebration-description">
          {isArabic
            ? "تم تحديث جواز سفرك. افتحه لرؤية أختامك الجديدة على صفحته الحقيقية."
            : "Your passport has been updated. Open it to see your new stamp impressions on the actual passport pages."}
        </p>

        <div className="stamp-celebration-stamp-list">
          {validStamps.map((destination) => (
            <span
              key={destination}
              className="stamp-celebration-stamp-name"
              style={{
                "--celebration-stamp-color":
                  CITY_STAMPS[destination].color
              }}
            >
              <span className="stamp-celebration-stamp-dot" />
              {isArabic
                ? CITY_STAMPS[destination].arabic
                : destination}
            </span>
          ))}
        </div>

        <div className="stamp-celebration-actions">
          <button
            type="button"
            className="stamp-celebration-primary"
            onClick={showPassport}
          >
            {isArabic ? "اعرض جواز سفري" : "Show my passport"}
            <span aria-hidden="true">
              {isArabic ? "←" : "→"}
            </span>
          </button>

          <button
            type="button"
            className="stamp-celebration-secondary"
            onClick={closeCelebration}
          >
            {isArabic ? "المتابعة لاحقًا" : "Continue later"}
          </button>
        </div>
      </div>
    </dialog>
  );
}

export default StampCelebration;
