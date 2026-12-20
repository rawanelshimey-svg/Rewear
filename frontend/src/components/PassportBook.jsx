
import React, {
  useState,
  useEffect,
  useRef
} from "react";

import ReWearLogo from "./ReWearLogo";
import PassportPageFlip from "./PassportPageFlip";

import { useLanguage } from "./context/LanguageContext";

import {
  GOVERNORATE_STAMPS,
  SPECIAL_STAMPS
} from "../assets/data/cityStamps";

import {
  getMyPassport,
  savePassportPhoto,
  deletePassportPhoto
} from "../api/passportApi";

import "../assets/styles/PassportBook.css";
import "../assets/styles/PassportOpening.css";
import "../assets/styles/PassportMobile.css";
import "../assets/styles/PassportMotion.css";
import "../assets/styles/PassportPageFlip.css";
import "../assets/styles/PassportGoldenEdition.css";
import "../assets/styles/PassportAutoStamp.css";
import EgyptJourneyMap from "./EgyptJourneyMap";

// Keep numeric values readable in the selected interface language.
const ARABIC_INDIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function formatPassportDigits(value, isArabic) {
  const text = String(value);
  if (!isArabic) return text;

  return text
    .replace(/[0-9]/g, (digit) => ARABIC_INDIC_DIGITS[Number(digit)])
    .replace(/%/g, "٪");
}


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
// GET CURRENT USER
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
// PERSONAL PHOTO PLACEHOLDER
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
// LOCKED AND UNLOCKED DESTINATION STAMPS
// ==========================================

function DestinationStamp({
  name,
  stamp,
  unlocked,
  dataAvailable,
  animate = false,
  pending = false
}) {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  return (
    <div
      data-passport-destination={name}
      className={`passport-destination-slot${animate ? " passport-destination-slot--stamping" : ""}${pending ? " passport-destination-slot--pending" : ""}`}
      style={{
        "--destination-color": stamp.color,
        borderStyle: unlocked ? "solid" : "dashed",
        borderColor: unlocked ? stamp.color : undefined,
        background: unlocked ? "#FFF9EE" : undefined
      }}
    >
      <div className="passport-destination-art">
        <svg
          viewBox="0 0 160 145"
          className={`passport-mini-stamp${animate ? " passport-mini-stamp--stamping" : ""}`}
          role="img"
          aria-label={isArabic ? stamp.arabic : name}
          style={{
            opacity: unlocked ? 1 : undefined,
            filter: unlocked ? "none" : undefined
          }}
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

        {animate && (
          <svg
            className="passport-destination-stamper"
            viewBox="0 0 160 145"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="passport-destination-wood"
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <stop offset="0%" stopColor="#E3BC8A" />
                <stop offset="48%" stopColor="#A8794D" />
                <stop offset="100%" stopColor="#68452F" />
              </linearGradient>
            </defs>

            <g className="passport-destination-stamper-tool">
              <ellipse
                cx="80"
                cy="24"
                rx="17"
                ry="16"
                fill="url(#passport-destination-wood)"
                stroke="#59351F"
                strokeWidth="1.5"
              />
              <path
                d="M68 34 Q72 47 62 57 H98 Q88 47 92 34 Z"
                fill="url(#passport-destination-wood)"
                stroke="#59351F"
                strokeWidth="1.5"
              />
              <rect
                x="47"
                y="55"
                width="66"
                height="17"
                rx="5"
                fill="url(#passport-destination-wood)"
                stroke="#59351F"
                strokeWidth="1.5"
              />
              <rect
                x="49"
                y="70"
                width="62"
                height="6"
                rx="2"
                fill="#302521"
              />
              <path
                d="M72 12 Q80 6 88 12"
                fill="none"
                stroke="#F0D1A5"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>
          </svg>
        )}
      </div>

      <span
        className="passport-stamp-lock"
        style={{
          color: unlocked ? stamp.color : undefined,
          fontWeight: unlocked ? 600 : undefined
        }}
      >
        {unlocked ? (
          <>
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
            {isArabic ? "تم الجمع" : "Collected"}
          </>
        ) : dataAvailable ? (
          <>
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
          </>
        ) : (
          isArabic ? "غير متاح" : "Unavailable"
        )}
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
  const { language } = useLanguage();
  const isArabic = language === "ar";

  return (
    <span className="passport-page-number" dir="ltr">
      {formatPassportDigits(String(number).padStart(2, "0"), isArabic)}
    </span>
  );
}


// ==========================================
// MAIN PASSPORT
// ==========================================

function PassportBook({ onClose, highlightDestination = "", animateStamp = false, exchangeId = "", popup = false }) {
  const bookRoot = useRef(null);

  const { language } = useLanguage();
  const isArabic = language === "ar";

  const isGoldenPreview =
    !popup && import.meta.env.DEV &&
    new URLSearchParams(window.location.search)
      .get("demoGolden") === "1";

  const token = isGoldenPreview
    ? null
    : localStorage.getItem("token");

  const user = token
    ? getStoredUser()
    : null;

  const isGuest = !token;


  // ========================================
  // PASSPORT DATA
  // ========================================

  const [passport, setPassport] = useState(null);

  const [loading, setLoading] = useState(!isGuest);

  const [loadError, setLoadError] = useState("");

  const [reloadCount, setReloadCount] = useState(0);

  const [photo, setPhoto] = useState("");

  const [photoError, setPhotoError] = useState("");

  const [photoMessage, setPhotoMessage] = useState("");

  const [savingPhoto, setSavingPhoto] = useState(false);

  const photoBusy = useRef(false);

  const photoRequest = useRef(null);


  // ========================================
  // BOOK INTERACTION
  // ========================================

  const findStampSpread = (destination) => passportSpreads.findIndex(
    (page) => page.destinations?.some(([name]) => name === destination)
  );
  const [spread, setSpread] = useState(() => Math.max(0, findStampSpread(highlightDestination)));

  const [animatedDestination, setAnimatedDestination] =
    useState("");

  const [revealedStamps, setRevealedStamps] = useState([]);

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


  // ========================================
  // ACTUAL COLLECTION PROGRESS
  // ========================================

  const collectedDestinations = new Set(isGoldenPreview ? Object.keys(GOVERNORATE_STAMPS) :
    (passport?.stamps || []).map(
      (stamp) => stamp.destination
    )
  );

  // Only ink actually awarded for this exchange is animated. An already collected
  // destination is opened normally; special cities may award two stamps.
  const newStampDestinations = animateStamp && passport
    ? [...new Set((passport.stamps || []).filter(stamp => exchangeId
        ? String(stamp.exchange?._id || stamp.exchange || "") === String(exchangeId)
        : stamp.destination === highlightDestination).map(stamp => stamp.destination))]
        .filter(name => findStampSpread(name) >= 0)
        .sort((a, b) => Number(b === highlightDestination) - Number(a === highlightDestination))
    : [];
  const pendingStamps = newStampDestinations.filter(name => !revealedStamps.includes(name));
  const nextStamp = pendingStamps[0] || "";
  const isCelebrating = Boolean(animateStamp && (loading || nextStamp || animatedDestination) && !loadError);

  const dataAvailable =
    isGuest || Boolean(passport);

  const collectedCount = isGoldenPreview ? 27 :
    passport?.progress?.collectedStamps ??
    (isGuest ? 0 : null);

  const governorateCount = isGoldenPreview ? 27 :
    passport?.progress?.governorateCount ??
    (isGuest ? 0 : null);

  const goldenUnlocked = isGoldenPreview ||
    passport?.progress?.goldenPassportUnlocked
    === true;


  // ========================================
  // RETRIEVE PERSONAL PASSPORT
  // ========================================

  useEffect(() => {

    setPassport(null);
    setPhoto("");
    setLoadError("");
    setPhotoError("");
    setPhotoMessage("");

    if (!token) {

      setLoading(false);

      return;

    }

    const controller = new AbortController();

    setLoading(true);

    getMyPassport(controller.signal)

      .then((data) => {

        if (controller.signal.aborted) return;

        if (
          !Array.isArray(data.stamps) ||
          !data.progress
        ) {

          throw new Error(
            "Invalid passport data."
          );

        }

        setPassport(data);

        setPhoto(data.photo || "");

      })

      .catch((error) => {

        if (controller.signal.aborted) return;

        setLoadError(
          error.status === 401
            ? "unauthorized"
            : "connection"
        );

      })

      .finally(() => {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      });


    return () => {

      controller.abort();

    };

  }, [token, reloadCount]);


  // On the real passport, focus the next unprinted stamp before showing its ink.
  useEffect(() => {
    if (!passport || loading || animatedDestination || !nextStamp) return;
    const targetSpread = findStampSpread(nextStamp);
    if (targetSpread >= 0 && spread !== targetSpread) setSpread(targetSpread);
  }, [passport, loading, nextStamp, animatedDestination, spread]);

  useEffect(() => {
    if (!nextStamp || loading || isOpening || animatedDestination ||
        spread !== findStampSpread(nextStamp)) return;
    // Keep the actual stamp visible even on a small phone screen.
    const slot = [...(bookRoot.current?.querySelectorAll("[data-passport-destination]") || [])]
      .find(element => element.dataset.passportDestination === nextStamp);
    if (slot && !popup) {
      const rect = slot.getBoundingClientRect();
      if (rect.top < 95 || rect.bottom > window.innerHeight - 16) {
        slot.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      }
    }
    setAnimatedDestination(nextStamp);
  }, [nextStamp, loading, isOpening, animatedDestination, spread, popup]);

  useEffect(() => {
    if (!animatedDestination) return;
    const timer = window.setTimeout(() => {
      setRevealedStamps(previous => [...previous, animatedDestination]);
      setAnimatedDestination("");
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 50 : 3300);
    return () => window.clearTimeout(timer);
  }, [animatedDestination]);

  // Cancel photograph requests when leaving
  // the passport or changing accounts.

  useEffect(() => {

    return () => {

      photoRequest.current?.abort();

      photoBusy.current = false;

    };

  }, [token]);


  // ========================================
  // PRESERVE APPROVED OPENING ANIMATION
  // ========================================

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


  // ========================================
  // BUTTON AND FINGER-CONTROLLED PAGE TURNING
  // ========================================

  const turnPage = (
    direction,
    method = "button"
  ) => {

    if (isOpening || isCelebrating) return;

    const nextSpread = Math.max(
      0,
      Math.min(
        totalSpreads - 1,
        spread + direction
      )
    );

    if (nextSpread === spread) return;

    setTurnDirection(

      method === "drag"
        ? "none"
        : direction > 0
          ? "next"
          : "previous"

    );

    setSpread(nextSpread);

  };


  // ========================================
  // SAVE PHOTOGRAPH
  // ========================================

  const handlePhotoUpload = async (event) => {

    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file || photoBusy.current) return;

    if (!isGuest && (!passport || loading)) return;

    setPhotoError("");
    setPhotoMessage("");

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

    photoBusy.current = true;

    setSavingPhoto(true);

    const controller = new AbortController();

    photoRequest.current = controller;

    try {

      const imageData = await new Promise(
        (resolve, reject) => {

          const reader = new FileReader();

          reader.onload = () => {
            resolve(reader.result);
          };

          reader.onerror = reject;

          reader.readAsDataURL(file);

        }
      );

      if (controller.signal.aborted) return;


      // Guests can preview their photograph,
      // but it is not saved to the database.

      if (isGuest) {

        setPhoto(imageData);

        setPhotoMessage(

          isArabic
            ? "معاينة مؤقتة. سجل الدخول لحفظ صورتك."
            : "Temporary preview. Log in to save your photograph."

        );

        return;

      }


      // Registered users save to MongoDB.

      const updatedPassport =
        await savePassportPhoto(

          imageData,

          controller.signal

        );

      if (controller.signal.aborted) return;

      setPassport(updatedPassport);

      setPhoto(updatedPassport.photo || "");

      setPhotoMessage(

        isArabic
          ? "تم حفظ صورتك بنجاح."
          : "Your photograph has been saved."

      );

    } catch (error) {

      if (controller.signal.aborted) return;

      setPhotoError(

        error.status === 401

          ? isArabic
            ? "يرجى تسجيل الدخول مرة أخرى."
            : "Please log in again."

          : isArabic
            ? "تعذر حفظ الصورة."
            : error.message ||
              "Could not save your photograph."

      );

    } finally {

      if (photoRequest.current === controller) {

        photoRequest.current = null;

        photoBusy.current = false;

        if (!controller.signal.aborted) {

          setSavingPhoto(false);

        }

      }

    }

  };


  // ========================================
  // REMOVE PHOTOGRAPH
  // ========================================

  const handleRemovePhoto = async () => {

    if (photoBusy.current) return;

    setPhotoError("");
    setPhotoMessage("");

    if (isGuest) {

      setPhoto("");

      return;

    }

    if (!passport || loading) return;

    photoBusy.current = true;

    setSavingPhoto(true);

    const controller = new AbortController();

    photoRequest.current = controller;

    try {

      const updatedPassport =
        await deletePassportPhoto(
          controller.signal
        );

      if (controller.signal.aborted) return;

      setPassport(updatedPassport);

      setPhoto(updatedPassport.photo || "");

      setPhotoMessage(

        isArabic
          ? "تم حذف الصورة."
          : "Your photograph has been removed."

      );

    } catch (error) {

      if (controller.signal.aborted) return;

      setPhotoError(

        isArabic
          ? "تعذر حذف الصورة."
          : error.message ||
            "Could not remove your photograph."

      );

    } finally {

      if (photoRequest.current === controller) {

        photoRequest.current = null;

        photoBusy.current = false;

        if (!controller.signal.aborted) {

          setSavingPhoto(false);

        }

      }

    }

  };


  // ========================================
  // FIRST TWO PAGES — PERSONAL IDENTITY
  // ========================================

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

        <label
          className="passport-photo-upload"
          style={{
            opacity:
              savingPhoto ||
              (!isGuest && !passport)
                ? 0.5
                : 1
          }}
        >

          {savingPhoto

            ? isArabic
              ? "جارٍ الحفظ..."
              : "Saving..."

            : photo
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
            disabled={
              savingPhoto ||
              loading ||
              (!isGuest && !passport)
            }
          />

        </label>

        {photo && (

          <button
            type="button"
            className="passport-remove-photo"
            onClick={handleRemovePhoto}
            disabled={savingPhoto || loading}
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

        {photoMessage && (

          <p
            role="status"
            style={{
              color: "#647080",
              fontSize: "11px",
              textAlign: "center",
              lineHeight: 1.4
            }}
          >
            {photoMessage}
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

            {goldenUnlocked

              ? isArabic
                ? "الإصدار الذهبي"
                : "Golden Edition"

              : isArabic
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

          {collectedCount > 0

            ? isArabic
              ? "رحلتك مستمرة."
              : "Your journey continues."

            : isArabic
              ? "هنا تبدأ رحلتك."
              : "Your journey begins."}

        </h2>

        <div className="passport-interior-logo">

          <ReWearLogo
            variant={
              goldenUnlocked
                ? "gold"
                : "original"
            }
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

            {goldenUnlocked

              ? isArabic
                ? "المستكشف الذهبي"
                : "Golden Explorer"

              : isArabic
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

          <strong dir="ltr">

            {formatPassportDigits(`${collectedCount ?? "—"} / 35`, isArabic)}

          </strong>

          <progress
            value={collectedCount ?? undefined}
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


  // ========================================
  // DESTINATION COLLECTION PAGES
  // ========================================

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
                unlocked={
                  collectedDestinations.has(name)
                }
                dataAvailable={dataAvailable}
                animate={animatedDestination === name}
                pending={pendingStamps.includes(name) && animatedDestination !== name}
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
                  unlocked={
                    collectedDestinations.has(name)
                  }
                  dataAvailable={dataAvailable}
                  animate={animatedDestination === name}
                pending={pendingStamps.includes(name) && animatedDestination !== name}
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


  // ========================================
  // GOLDEN PASSPORT
  // ========================================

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

          <div
            className="passport-golden-emblem"
            style={{
              boxShadow: goldenUnlocked
                ? "0 0 25px rgba(213, 163, 76, 0.65)"
                : undefined
            }}
          >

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

            {goldenUnlocked

              ? isArabic
                ? "تهانينا! لقد جمعت أختام جميع محافظات مصر."
                : "Congratulations! You have collected every Egyptian governorate stamp."

              : isArabic
                ? "اجمع أختام محافظات مصر الـ٢٧ لفتح الإصدار الذهبي."
                : "Collect all 27 Egyptian governorate stamps to unlock the Golden Passport."}

          </p>

          <strong dir="ltr">

            {formatPassportDigits(`${governorateCount ?? "—"} / 27`, isArabic)}

          </strong>

          <progress
            value={governorateCount ?? undefined}
            max={27}
            aria-label={
              isArabic
                ? "تقدم الإصدار الذهبي"
                : "Golden Passport progress"
            }
          />

          <span
            className="golden-locked-label"
            style={{
              color: goldenUnlocked
                ? "#9C7435"
                : undefined,

              fontWeight: goldenUnlocked
                ? 700
                : undefined
            }}
          >

            {goldenUnlocked

              ? isArabic
                ? "تم فتح الإصدار الذهبي"
                : "GOLDEN PASSPORT UNLOCKED"

              : dataAvailable
                ? isArabic
                  ? "لم يتم فتحه بعد"
                  : "NOT YET UNLOCKED"

                : isArabic
                  ? "غير متاح"
                  : "STATUS UNAVAILABLE"}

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

            <span>{formatPassportDigits("02", isArabic)}</span>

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

            <span>{formatPassportDigits("03", isArabic)}</span>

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


  // ========================================
  // RENDER ANY PASSPORT SPREAD
  // ========================================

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


  // ========================================
  // FINAL PASSPORT DISPLAY
  // ========================================

  return (

    <main ref={bookRoot} className={`personal-passport-page ${goldenUnlocked ? "passport-golden-edition" : ""}${popup ? " passport-celebration-book" : ""}`}>

      {isGoldenPreview && (
        <p className="golden-preview-notice">
          {isArabic
            ? "معاينة تجريبية — لن يتم حفظ أي إنجاز."
            : "GOLDEN EDITION DEMO — No achievements will be saved."}
        </p>
      )}

      {popup && <p className="passport-popup-progress" role="status">{loading
        ? (isArabic ? "جارٍ تحميل جواز سفرك…" : "Loading your passport…")
        : loadError ? (isArabic ? "تعذر تحميل جواز السفر" : "Could not load passport")
        : isCelebrating || isOpening ? (isArabic ? "لحظة لختم رحلتك…" : "A new chapter is being stamped…")
        : newStampDestinations.length ? (isArabic ? "تمت إضافة الختم إلى جواز سفرك!" : "Your stamp is in your passport!")
        : (isArabic ? "تم التبادل بنجاح. هذه الوجهة موجودة في جواز سفرك بالفعل." : "Exchange complete. No new stamp was awarded for this exchange.")}</p>}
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


          {/* INTERACTIVE DRAGGABLE PAGES */}

          <PassportPageFlip
            spreadIndex={spread}
            totalSpreads={totalSpreads}
            renderSpread={renderSpread}
            onTurn={turnPage}
            isArabic={isArabic}
            isOpening={isOpening || isCelebrating || popup}
          >

            <div
              key={spread}
              className={
                `passport-book-spread turn-${turnDirection}${["governorates", "special"].includes(passportSpreads[spread]?.type) ? " passport-stamp-spread" : ""}`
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


          {/* ORIGINAL APPROVED OPENING ANIMATION */}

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

                    {goldenUnlocked ? (isArabic ? "جواز السفر الذهبي" : "GOLDEN PASSPORT") : (isArabic ? "جواز سفر الموضة" : "FASHION PASSPORT")}

                  </span>

                  <ReWearLogo
                    variant={goldenUnlocked ? "original" : "gold"}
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


      {/* PAGE NAVIGATION CONTROLS */}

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
              disabled={spread === 0 || isCelebrating}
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

                {formatPassportDigits(String(leftPage).padStart(2, "0"), isArabic)}
                {" — "}
                {formatPassportDigits(String(rightPage).padStart(2, "0"), isArabic)}

              </strong>

              <small dir="ltr">

                {formatPassportDigits(`${spread + 1} / ${totalSpreads}`, isArabic)}

              </small>

            </div>


            <button
              type="button"
              className="passport-turn-button"
              disabled={
                spread === totalSpreads - 1 || isCelebrating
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


          {/* PASSPORT DATA STATUS */}

          <div
            style={{
              textAlign: "center",
              fontSize: "12px",
              color: "#647080",
              margin: "15px auto",
              maxWidth: "400px",
              lineHeight: 1.6
            }}
          >

            {isGuest && !isGoldenPreview && (

              <p>

                {isArabic
                  ? "معاينة للزوار. سجل الدخول لحفظ جواز سفرك وأختامك."
                  : "Guest preview. Log in to save your passport and collect stamps."}

              </p>

            )}

            {loading && (

              <p role="status">

                {isArabic
                  ? "جارٍ تحميل جواز سفرك..."
                  : "Loading your personal passport..."}

              </p>

            )}

            {loadError && (

              <div role="alert">

                <p>

                  {loadError === "unauthorized"

                    ? isArabic
                      ? "يرجى تسجيل الدخول مرة أخرى."
                      : "Please log in again."

                    : isArabic
                      ? "تعذر الاتصال بجواز سفرك حالياً."
                      : "Your passport is temporarily unavailable."}

                </p>

                <button
                  type="button"
                  disabled={savingPhoto || loading}
                  onClick={() => {

                    setReloadCount(
                      (previous) => previous + 1
                    );

                  }}
                  style={{
                    background: "transparent",
                    color: "#A82D38",
                    border: "1px solid #A82D38",
                    borderRadius: "4px",
                    padding: "8px 15px"
                  }}
                >

                  {isArabic
                    ? "حاول مرة أخرى"
                    : "Try again"}

                </button>

              </div>

            )}

          </div>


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

    
      {!isOpening && !popup && (
        <EgyptJourneyMap
          collectedDestinations={Array.from(collectedDestinations)}
          dataAvailable={dataAvailable}
        />
      )}

    </main>

  );

}

export default PassportBook;
