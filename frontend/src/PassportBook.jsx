
import React, { useState, useEffect } from "react";

import ReWearLogo from "./ReWearLogo";
import PassportPageFlip from "./PassportPageFlip";
import { useLanguage } from "./LanguageContext";

import {
  GOVERNORATE_STAMPS,
  SPECIAL_STAMPS
} from "./cityStamps";

import "./PassportBook.css";
import "./PassportOpening.css";
import "./PassportMobile.css";
import "./PassportMotion.css";
import "./PassportPageFlip.css";


// ==========================================
// PREPARE PASSPORT PAGES
// ==========================================

function divideIntoGroups(items, size) {
  const groups = [];

  for (let i = 0; i < items.length; i += size) {
    groups.push(items.slice(i, i + size));
  }

  return groups;
}

const governorateGroups = divideIntoGroups(
  Object.entries(GOVERNORATE_STAMPS),
  8
);

const specialGroups = divideIntoGroups(
  Object.entries(SPECIAL_STAMPS),
  8
);

const passportSpreads = [
  { type: "identity" },

  ...governorateGroups.map((destinations) => ({
    type: "governorates",
    destinations
  })),

  ...specialGroups.map((destinations) => ({
    type: "special",
    destinations
  })),

  { type: "golden" }
];


// ==========================================
// USER INFORMATION
// ==========================================

function getStoredUser() {
  try {
    return JSON.parse(
      localStorage.getItem("user") || "null"
    );
  } catch {
    return null;
  }
}


// ==========================================
// PHOTO PLACEHOLDER
// ==========================================

function PhotoIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <circle cx="32" cy="21" r="11" />

      <path d="M12 57V51 C12 27 52 27 52 51V57" />
    </svg>
  );
}


// ==========================================
// DESTINATION STAMP
// ==========================================

function DestinationStamp({ name, stamp }) {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  return (
    <div
      className="passport-destination-slot"
      style={{
        "--destination-color": stamp.color
      }}
    >

      <svg
        viewBox="0 0 160 145"
        className="passport-mini-stamp"
        role="img"
        aria-label={isArabic ? stamp.arabic : name}
      >

        <g
          transform="translate(80 72)"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >

          {stamp.shape === "rectangle" ? (

            <rect
              x="-72"
              y="-64"
              width="144"
              height="128"
              rx="5"
            />

          ) : stamp.shape === "oval" ? (

            <ellipse rx="73" ry="62" />

          ) : (

            <circle r="65" />

          )}

          <g transform="scale(0.7)">
            <path
              d={stamp.drawing}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

        </g>

        <text
          x="80"
          y="32"
          textAnchor="middle"
          fontSize="12"
          fill="currentColor"
          direction="rtl"
        >
          {stamp.arabic}
        </text>

        <text
          x="80"
          y="116"
          textAnchor="middle"
          fontSize={name.length > 12 ? "8" : "10"}
          fontWeight="600"
          fill="currentColor"
          direction="ltr"
        >
          {name.toUpperCase()}
        </text>

      </svg>

      <span className="passport-stamp-lock">

        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >

          <rect
            x="5"
            y="10"
            width="14"
            height="11"
            rx="2"
          />

          <path d="M8 10V6a4 4 0 0 1 8 0v4" />

        </svg>

        {isArabic ? "مغلق" : "Locked"}

      </span>

    </div>
  );
}


// ==========================================
// PAGE HEADER AND NUMBER
// ==========================================

function PageHeader({ title }) {
  return (
    <div className="passport-page-header">

      <span dir="ltr">
        REWEAR • EGYPT
      </span>

      <span>{title}</span>

    </div>
  );
}

function PageNumber({ number }) {
  return (
    <span
      className="passport-page-number"
      dir="ltr"
    >
      {String(number).padStart(2, "0")}
    </span>
  );
}


// ==========================================
// MAIN PASSPORT BOOK
// ==========================================

function PassportBook({ onClose }) {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  const user = getStoredUser();

  const [spread, setSpread] = useState(0);

  const [photo, setPhoto] = useState("");
  const [photoError, setPhotoError] = useState("");

  const [turnDirection, setTurnDirection] =
    useState("none");

  const [isOpening, setIsOpening] = useState(() => {
    return !window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
  });

  const totalSpreads = passportSpreads.length;

  const leftPage = spread * 2 + 1;
  const rightPage = spread * 2 + 2;

  const userName =
    user?.name ||
    user?.fullName ||
    (isArabic
      ? "مستكشف ريوير"
      : "ReWear Explorer");


// ==========================================
// PRESERVE THE APPROVED OPENING ANIMATION
// ==========================================

  useEffect(() => {

    if (!isOpening) return;

    const timer = window.setTimeout(() => {
      setIsOpening(false);
    }, 1700);

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const handleMotionChange = (event) => {
      if (event.matches) {
        setIsOpening(false);
      }
    };

    motionPreference.addEventListener(
      "change",
      handleMotionChange
    );

    return () => {

      window.clearTimeout(timer);

      motionPreference.removeEventListener(
        "change",
        handleMotionChange
      );

    };

  }, [isOpening]);


  const finishOpening = (event) => {

    if (event.target !== event.currentTarget) {
      return;
    }

    setIsOpening(false);

  };


// ==========================================
// PAGE TURNING — BUTTONS AND DRAGGING
// ==========================================

  const turnPage = (
    direction,
    method = "button"
  ) => {

    if (isOpening) return;

    const nextSpread = Math.max(
      0,
      Math.min(
        totalSpreads - 1,
        spread + direction
      )
    );

    if (nextSpread === spread) return;

    // Dragging already has its own animation.
    // Avoid playing a second page animation.

    if (method === "drag") {

      setTurnDirection("none");

    } else {

      setTurnDirection(
        direction > 0 ? "next" : "previous"
      );

    }

    setSpread(nextSpread);

  };


// ==========================================
// PERSONAL PHOTOGRAPH
// ==========================================

  const handlePhotoUpload = (event) => {

    const file = event.target.files?.[0];

    if (!file) return;

    event.target.value = "";

    setPhotoError("");

    const acceptedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!acceptedTypes.includes(file.type)) {

      setPhotoError(
        isArabic
          ? "يرجى اختيار صورة JPG أو PNG أو WEBP."
          : "Please select a JPG, PNG or WEBP image."
      );

      return;

    }

    if (file.size > 5 * 1024 * 1024) {

      setPhotoError(
        isArabic
          ? "يجب ألا يتجاوز حجم الصورة ٥ ميجابايت."
          : "Please choose an image smaller than 5 MB."
      );

      return;

    }

    const reader = new FileReader();

    reader.onload = () => {
      setPhoto(reader.result);
    };

    reader.onerror = () => {
      setPhotoError(
        isArabic
          ? "تعذر فتح الصورة."
          : "Could not open the image."
      );
    };

    reader.readAsDataURL(file);

  };


// ==========================================
// FIRST TWO PAGES — PERSONAL IDENTITY
// ==========================================

  const renderIdentity = (
    firstPage,
    secondPage
  ) => (

    <>

      <article className="passport-page page-start">

        <PageHeader
          title={
            isArabic
              ? "البيانات الشخصية"
              : "PERSONAL DETAILS"
          }
        />

        <h2>
          {isArabic
            ? "صاحب جواز السفر"
            : "Passport Holder"}
        </h2>

        <div className="passport-photo">

          {photo ? (

            <img
              src={photo}
              alt={
                isArabic
                  ? "الصورة الشخصية"
                  : "Passport photograph"
              }
            />

          ) : (

            <PhotoIcon />

          )}

        </div>

        <label className="passport-photo-upload">

          {photo
            ? isArabic
              ? "تغيير الصورة"
              : "Change photograph"
            : isArabic
              ? "+ أضف صورتك"
              : "+ Add your photograph"}

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoUpload}
          />

        </label>

        {photo && (

          <button
            type="button"
            className="passport-remove-photo"
            onClick={() => {
              setPhoto("");
              setPhotoError("");
            }}
          >
            {isArabic
              ? "إزالة الصورة"
              : "Remove photograph"}
          </button>

        )}

        {photoError && (

          <p
            className="passport-photo-error"
            role="alert"
          >
            {photoError}
          </p>

        )}

        <div className="passport-identity-field">

          <span>
            {isArabic
              ? "الاسم"
              : "PASSPORT HOLDER"}
          </span>

          <strong>{userName}</strong>

        </div>

        <div className="passport-identity-field">

          <span>
            {isArabic
              ? "الإصدار"
              : "EDITION"}
          </span>

          <strong>
            {isArabic
              ? "النسخة المصرية"
              : "Egyptian Edition"}
          </strong>

        </div>

        <PageNumber number={firstPage} />

      </article>


      <article className="passport-page page-end">

        <PageHeader
          title={
            isArabic
              ? "رحلتك"
              : "YOUR JOURNEY"
          }
        />

        <h2>
          {isArabic
            ? "هنا تبدأ رحلتك."
            : "Your journey begins."}
        </h2>

        <div className="passport-interior-logo">

          <ReWearLogo
            variant="original"
            showWordmark={false}
          />

        </div>

        <div className="passport-identity-field">

          <span>
            {isArabic
              ? "المستوى"
              : "EXPLORER STATUS"}
          </span>

          <strong>
            {isArabic
              ? "مستكشف مصر"
              : "Egyptian Explorer"}
          </strong>

        </div>

        <div className="passport-collection-progress">

          <span>
            {isArabic
              ? "الأختام المكتسبة"
              : "STAMPS COLLECTED"}
          </span>

          <strong dir="ltr">0 / 35</strong>

          <progress
            value={0}
            max={35}
            aria-label={
              isArabic
                ? "الأختام المكتسبة"
                : "Stamps collected"
            }
          />

        </div>

        <p className="passport-interior-slogan">
          {isArabic
            ? "لكل قطعة رحلة."
            : "Every Piece Has a Journey."}
        </p>

        <PageNumber number={secondPage} />

      </article>

    </>

  );


// ==========================================
// DESTINATION COLLECTION PAGES
// ==========================================

  const renderDestinations = (
    selectedSpread,
    firstPage,
    secondPage
  ) => {

    const destinations =
      selectedSpread.destinations;

    const firstGroup =
      destinations.slice(0, 4);

    const secondGroup =
      destinations.slice(4, 8);

    const sectionTitle =
      selectedSpread.type === "special"
        ? isArabic
          ? "الإصدارات الخاصة"
          : "SPECIAL EDITIONS"
        : isArabic
          ? "محافظات مصر"
          : "EGYPTIAN GOVERNORATES";

    return (

      <>

        <article className="passport-page page-start">

          <PageHeader title={sectionTitle} />

          <h2>
            {isArabic
              ? "اكتشف وجهاتك."
              : "Discover your destinations."}
          </h2>

          <div className="passport-stamp-grid">

            {firstGroup.map(([name, stamp]) => (

              <DestinationStamp
                key={name}
                name={name}
                stamp={stamp}
              />

            ))}

          </div>

          <PageNumber number={firstPage} />

        </article>


        <article className="passport-page page-end">

          <PageHeader title={sectionTitle} />

          <h2>
            {isArabic
              ? "الرحلة مستمرة."
              : "The journey continues."}
          </h2>

          {secondGroup.length > 0 ? (

            <div className="passport-stamp-grid">

              {secondGroup.map(([name, stamp]) => (

                <DestinationStamp
                  key={name}
                  name={name}
                  stamp={stamp}
                />

              ))}

            </div>

          ) : (

            <div className="passport-empty-page">

              <ReWearLogo showWordmark={false} />

              <p>
                {isArabic
                  ? "قصص جديدة تنتظر اكتشافها."
                  : "New stories are waiting to be discovered."}
              </p>

            </div>

          )}

          <PageNumber number={secondPage} />

        </article>

      </>

    );

  };


// ==========================================
// GOLDEN PASSPORT
// ==========================================

  const renderGolden = (
    firstPage,
    secondPage
  ) => (

    <>

      <article className="passport-page page-start">

        <PageHeader
          title={
            isArabic
              ? "الإصدار الذهبي"
              : "THE GOLDEN EDITION"
          }
        />

        <div className="passport-golden-achievement">

          <div className="passport-golden-emblem">

            <ReWearLogo
              variant="gold"
              showWordmark={false}
            />

          </div>

          <h2>
            {isArabic
              ? "جواز السفر الذهبي"
              : "The Golden Passport"}
          </h2>

          <p>
            {isArabic
              ? "اجمع أختام محافظات مصر الـ٢٧ لفتح الإصدار الذهبي."
              : "Collect all 27 Egyptian governorate stamps to unlock the Golden Passport."}
          </p>

          <strong dir="ltr">0 / 27</strong>

          <progress
            value={0}
            max={27}
            aria-label={
              isArabic
                ? "تقدم الإصدار الذهبي"
                : "Golden Passport progress"
            }
          />

          <span className="golden-locked-label">
            {isArabic
              ? "لم يتم فتحه بعد"
              : "NOT YET UNLOCKED"}
          </span>

        </div>

        <PageNumber number={firstPage} />

      </article>


      <article className="passport-page page-end">

        <PageHeader
          title={
            isArabic
              ? "الفصل القادم"
              : "THE NEXT CHAPTER"
          }
        />

        <div className="passport-future-editions">

          <h2>
            {isArabic
              ? "رحلة بلا حدود."
              : "A journey without borders."}
          </h2>

          <div className="passport-future-destination">

            <span>02</span>

            <h3>
              {isArabic
                ? "الشرق الأوسط"
                : "Middle Eastern Edition"}
            </h3>

            <small>
              {isArabic
                ? "قريباً"
                : "COMING SOON"}
            </small>

          </div>

          <div className="passport-future-destination">

            <span>03</span>

            <h3>
              {isArabic
                ? "الإصدار العالمي"
                : "Global Edition"}
            </h3>

            <small>
              {isArabic
                ? "قريباً"
                : "COMING SOON"}
            </small>

          </div>

        </div>

        <PageNumber number={secondPage} />

      </article>

    </>

  );


// ==========================================
// RENDER ANY PASSPORT SPREAD
// ==========================================

  const renderSpread = (index) => {

    const selectedSpread =
      passportSpreads[index];

    if (!selectedSpread) return null;

    const firstPage = index * 2 + 1;
    const secondPage = index * 2 + 2;

    if (selectedSpread.type === "identity") {

      return renderIdentity(
        firstPage,
        secondPage
      );

    }

    if (selectedSpread.type === "golden") {

      return renderGolden(
        firstPage,
        secondPage
      );

    }

    return renderDestinations(
      selectedSpread,
      firstPage,
      secondPage
    );

  };


// ==========================================
// FINAL PASSPORT DISPLAY
// ==========================================

  return (

    <main className="personal-passport-page">

      <div className="personal-passport-heading">

        <p className="editorial-eyebrow">
          {isArabic
            ? "رحلتك الخاصة"
            : "YOUR PERSONAL JOURNEY"}
        </p>

        <h1>
          {isArabic
            ? "جواز سفر الموضة الخاص بي"
            : "My Fashion Passport"}
        </h1>

        <p>
          {isArabic
            ? "لكل قطعة رحلة. ولكل رحلة قصة."
            : "Every piece has a journey. Every journey has a story."}
        </p>

      </div>


      <div className="passport-book-stage">

        <div
          className="passport-open-book"
          aria-busy={isOpening}
          style={{
            visibility: "visible",

            animation: isOpening
              ? `${
                  isArabic
                    ? "centerPassportOpeningRTL"
                    : "centerPassportOpening"
                } 1.45s ease-in-out both`
              : "none",

            background: isOpening
              ? "transparent"
              : undefined,

            borderColor: isOpening
              ? "transparent"
              : undefined,

            boxShadow: isOpening
              ? "none"
              : undefined
          }}
        >


          {/* ==============================
              INTERACTIVE DRAGGABLE PAGES
              ============================== */}

          <PassportPageFlip
            spreadIndex={spread}
            totalSpreads={totalSpreads}
            renderSpread={renderSpread}
            onTurn={turnPage}
            isArabic={isArabic}
            isOpening={isOpening}
          >

            <div
              key={spread}
              className={
                `passport-book-spread turn-${turnDirection}`
              }
              aria-hidden={isOpening}
              ref={(element) => {
                if (element) {
                  element.inert = isOpening;
                }
              }}
              style={{
                visibility: isOpening
                  ? "hidden"
                  : "visible",

                opacity: isOpening ? 0 : 1,

                pointerEvents: isOpening
                  ? "none"
                  : "auto"
              }}
            >

              {renderSpread(spread)}

            </div>

          </PassportPageFlip>


          {/* ==============================
              ORIGINAL OPENING ANIMATION
              ============================== */}

          {isOpening && (

            <>

              <div
                aria-hidden="true"
                style={{
                  position: "absolute",

                  top: "var(--opening-inset, 10px)",

                  bottom: "var(--opening-inset, 10px)",

                  insetInlineStart: "50%",

                  insetInlineEnd:
                    "var(--opening-inset, 10px)",

                  background: "#FFF9EE",

                  border: "1px solid #D8C6A8",

                  borderRadius: "4px",

                  boxShadow:
                    "4px 4px 0 #D8C6A8, 7px 7px 0 #142D46",

                  pointerEvents: "none"
                }}
              />


              <div
                className="passport-opening-leaf"
                aria-hidden="true"
                onAnimationEnd={finishOpening}
              >

                <div className="passport-opening-front">

                  <span>
                    {isArabic
                      ? "جواز سفر الموضة"
                      : "FASHION PASSPORT"}
                  </span>

                  <ReWearLogo
                    variant="gold"
                    showWordmark={true}
                    showTagline={false}
                  />

                  <span>
                    {isArabic
                      ? "النسخة المصرية"
                      : "EGYPTIAN EDITION"}
                  </span>

                </div>

                <div className="passport-opening-back" />

              </div>

            </>

          )}

        </div>

      </div>


      {/* ==============================
          PAGE NAVIGATION CONTROLS
          ============================== */}

      {!isOpening && (

        <>

          <div
            className="passport-book-controls"
            style={{
              animation:
                "revealPassportControls 0.3s ease both"
            }}
          >

            <button
              type="button"
              className="passport-turn-button"
              disabled={spread === 0}
              onClick={() => turnPage(-1)}
              aria-label={
                isArabic
                  ? "الصفحات السابقة"
                  : "Previous pages"
              }
            >
              {isArabic ? "→" : "←"}
            </button>


            <div
              className="passport-page-counter"
              aria-live="polite"
            >

              <span>
                {isArabic ? "الصفحات" : "PAGES"}
              </span>

              <strong dir="ltr">
                {String(leftPage).padStart(2, "0")}
                {" — "}
                {String(rightPage).padStart(2, "0")}
              </strong>

              <small dir="ltr">
                {spread + 1} / {totalSpreads}
              </small>

            </div>


            <button
              type="button"
              className="passport-turn-button"
              disabled={
                spread === totalSpreads - 1
              }
              onClick={() => turnPage(1)}
              aria-label={
                isArabic
                  ? "الصفحات التالية"
                  : "Next pages"
              }
            >
              {isArabic ? "←" : "→"}
            </button>

          </div>


          <p
            className="passport-swipe-hint"
            style={{ animation: "none" }}
          >
            {isArabic
              ? "اسحب الصفحة بإصبعك لتقليبها"
              : "Drag a page with your finger to turn it"}
          </p>


          <button
            type="button"
            className="passport-close-button"
            onClick={onClose}
            style={{
              animation:
                "revealPassportControls 0.3s ease both"
            }}
          >
            {isArabic
              ? "إغلاق جواز السفر"
              : "Close passport"}
          </button>

        </>

      )}

    </main>

  );

}

export default PassportBook;
