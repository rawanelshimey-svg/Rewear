import { API_BASE as REWEAR_API_BASE } from "./apiConfig";

import PublicProfileLink from "./PublicProfileLink";
import VirtualCloset from "./VirtualCloset";
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { case3Api } from "./case3Api";
import { useLanguage } from "./LanguageContext";
import "./ClothingExploreFilters.css";
import "./ClothingFormFix.css";
import SaveToCollectionPrompt from "./SaveToCollectionPrompt";

const API_BASE = (
  REWEAR_API_BASE
).replace(/\/+$/, "");

const API = `${API_BASE}/clothing`;
const TRANSLATION_API = `${API_BASE}/translate`;

const emptyForm = {
  description: "",
  category: "",
  size: "",
  style: "",
  condition: "",
  image: ""
};

// ==========================================
// BILINGUAL CLOTHING INTERFACE
// ==========================================

const clothingText = {
  en: {
    tagline: "SECOND-HAND. FIRST CHOICE.",
    title: "Discover pre-loved fashion",
    explore: "Explore",
    exploreClothing: "Explore Clothing",
    upload: "Upload Clothing",
    wardrobe: "My Wardrobe",
    wardrobeDescription: "Manage your clothing listings here.",
    uploadDescription: "Share a piece with the ReWear community.",
    editDescription: "Update the details of your clothing listing.",
    piecesFound: "pieces found",
    search: "Search clothing...",
    allCategories: "All Categories",
    allSizes: "All Sizes",
    allConditions: "All Conditions",
    filters: "Filters",
    hideFilters: "Hide Filters",
    clearFilters: "Clear Filters",
    noClothing: "No clothing found.",
    size: "Size",
    listedBy: "Listed by",
    saved: "♥ Saved — remove",
    saveWishlist: "♡ Save to wishlist",
    loginSave: "Login to save",
    requestSwap: "Request Swap",
    loginTranslate: "Login to translate",
    edit: "Edit",
    delete: "Delete",
    editListing: "Edit Listing",
    uploadTitle: "Upload Your Clothing",
    description: "Clothing description",
    selectCategory: "Select Category",
    selectSize: "Select Size",
    selectCondition: "Select Condition",
    style: "Style (e.g. Casual)",
    image: "Image URL",
    saveChanges: "Save Changes",
    cancel: "Cancel",
    showOriginal: "Show original",
    showTranslation: "Show translation",
    translating: "Translating...",
    translationError: "Translation unavailable. Retry",
    loginFirst: "Please login first.",
    updated: "Clothing updated successfully!",
    uploaded: "Clothing uploaded successfully!",
    deleted: "Clothing deleted successfully!",
    removedWishlist: "Removed from wishlist.",
    addedWishlist: "Saved to wishlist!",
    confirmDelete: "Are you sure you want to delete this listing?",
    connectionError: "Could not connect to the server.",
    loadError: "Could not load clothing.",
    wardrobeError: "Could not load your wardrobe.",
    actionError: "Something went wrong. Please try again."
  },

  ar: {
    tagline: "ملابس مستعملة. خيارك الأول.",
    title: "اكتشف أزياء بحياة جديدة",
    explore: "اكتشف",
    exploreClothing: "اكتشف الملابس",
    upload: "أضف قطعة ملابس",
    wardrobe: "خزانة ملابسي",
    wardrobeDescription: "أدر قطع الملابس الخاصة بك هنا.",
    uploadDescription: "شارك قطعة ملابس مع مجتمع ريوير.",
    editDescription: "حدّث تفاصيل قطعة الملابس الخاصة بك.",
    piecesFound: "قطعة متاحة",
    search: "ابحث عن الملابس...",
    allCategories: "جميع الفئات",
    allSizes: "جميع المقاسات",
    allConditions: "جميع الحالات",
    filters: "الفلاتر",
    hideFilters: "إخفاء الفلاتر",
    clearFilters: "إزالة الفلاتر",
    noClothing: "لا توجد ملابس.",
    size: "المقاس",
    listedBy: "أضيفت بواسطة",
    saved: "♥ محفوظة — إزالة",
    saveWishlist: "♡ حفظ في المفضلة",
    loginSave: "سجل الدخول للحفظ",
    requestSwap: "طلب تبادل",
    loginTranslate: "سجل الدخول للترجمة",
    edit: "تعديل",
    delete: "حذف",
    editListing: "تعديل القطعة",
    uploadTitle: "أضف ملابسك",
    description: "وصف قطعة الملابس",
    selectCategory: "اختر الفئة",
    selectSize: "اختر المقاس",
    selectCondition: "اختر الحالة",
    style: "الستايل (مثال: كاجوال)",
    image: "رابط الصورة",
    saveChanges: "حفظ التعديلات",
    cancel: "إلغاء",
    showOriginal: "عرض النص الأصلي",
    showTranslation: "عرض الترجمة",
    translating: "جارٍ الترجمة...",
    translationError: "تعذرت الترجمة. حاول مرة أخرى",
    loginFirst: "يرجى تسجيل الدخول أولاً.",
    updated: "تم تعديل قطعة الملابس بنجاح!",
    uploaded: "تمت إضافة قطعة الملابس بنجاح!",
    deleted: "تم حذف قطعة الملابس بنجاح!",
    removedWishlist: "تمت الإزالة من المفضلة.",
    addedWishlist: "تم الحفظ في المفضلة!",
    confirmDelete: "هل أنت متأكد من حذف هذه القطعة؟",
    connectionError: "تعذر الاتصال بالخادم.",
    loadError: "تعذر تحميل الملابس.",
    wardrobeError: "تعذر تحميل خزانة ملابسك.",
    actionError: "حدث خطأ. يرجى المحاولة مرة أخرى."
  }
};

const categories = [
  "Tops",
  "Bottoms",
  "Dresses",
  "Outerwear",
  "Shoes",
  "Accessories"
];

const exploreCategories = [
  "Outerwear",
  "Tops",
  "Dresses",
  "Bottoms",
  "Shoes",
  "Accessories"
];

const clothingSizes = ["XS", "S", "M", "L", "XL", "XXL"];

const shoeSizes = Array.from(
  { length: 12 },
  (_, index) => `EU ${index + 35}`
);

const accessorySizes = [
  "One Size",
  "Adjustable",
  "Custom",
  "Not Applicable"
];

const allSizeOptions = [
  ...clothingSizes,
  ...shoeSizes,
  ...accessorySizes
];

const getSizeOptions = (category) => {
  if (category === "Shoes") return shoeSizes;
  if (category === "Accessories") return accessorySizes;
  if (category) return clothingSizes;
  return allSizeOptions;
};

const arabicSizeLabels = {
  "One Size": "مقاس واحد",
  Adjustable: "قابل للتعديل",
  Custom: "مقاس مخصص",
  "Not Applicable": "لا ينطبق"
};

const getSizeLabel = (size, isArabic) => (
  isArabic ? arabicSizeLabels[size] || size : size
);

const conditions = [
  "New",
  "Like New",
  "Good",
  "Fair"
];

const arabicCategories = {
  Tops: "ملابس علوية",
  Bottoms: "ملابس سفلية",
  Dresses: "فساتين",
  Outerwear: "ملابس خارجية",
  Shoes: "أحذية",
  Accessories: "إكسسوارات"
};

const arabicConditions = {
  New: "جديدة",
  "Like New": "كالجديدة",
  Good: "حالة جيدة",
  Fair: "حالة مقبولة"
};

const arabicStyles = {
  casual: "كاجوال",
  formal: "رسمي",
  sporty: "رياضي",
  sportswear: "ملابس رياضية",
  vintage: "فينتج",
  classic: "كلاسيكي",
  streetwear: "ستايل الشارع",
  elegant: "أنيق"
};

const INVALID_LISTING_IMAGE_PATTERNS = [
  /placehold/i,
  /placeholder/i,
  /dummyimage/i,
  /via\.placeholder\.com/i,
  /placehold\.co/i,
  /400\s*[x×]\s*400/i
];

const hasUsableListingImage = item => {
  const imageUrl = typeof item?.image === "string" ? item.image.trim() : "";
  if (!imageUrl) return false;

  const haystack = `${imageUrl} ${item?.description || ""}`;
  return !INVALID_LISTING_IMAGE_PATTERNS.some(pattern => pattern.test(haystack));
};

// ==========================================
// AUTOMATIC TRANSLATION SERVICE
// ==========================================

const translationCache = new Map();
const pendingTranslations = new Map();

let activeTranslations = 0;
const translationQueue = [];

function processTranslationQueue() {
  while (
    activeTranslations < 2 &&
    translationQueue.length > 0
  ) {
    const job = translationQueue.shift();

    activeTranslations++;

    Promise.resolve()
      .then(job.run)
      .then(job.resolve, job.reject)
      .finally(() => {
        activeTranslations--;
        processTranslationQueue();
      });
  }
}

function queueTranslation(run) {
  return new Promise((resolve, reject) => {
    translationQueue.push({
      run,
      resolve,
      reject
    });

    processTranslationQueue();
  });
}

function detectLanguage(text) {
  return /[\u0600-\u06FF]/.test(text || "")
    ? "ar"
    : "en";
}

export function translateDescription(text, targetLang, token) {
  const sourceLang = detectLanguage(text);

  if (sourceLang === targetLang) {
    return Promise.resolve(text);
  }

  const cacheKey = JSON.stringify([
    text,
    targetLang
  ]);

  if (translationCache.has(cacheKey)) {
    return Promise.resolve(
      translationCache.get(cacheKey)
    );
  }

  if (pendingTranslations.has(cacheKey)) {
    return pendingTranslations.get(cacheKey);
  }

  const request = queueTranslation(async () => {
    const response = await fetch(TRANSLATION_API, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },

      body: JSON.stringify({
        text,
        sourceLang,
        targetLang
      }),

      signal: AbortSignal.timeout(40000)
    });

    const data = await response.json();

    if (
      !response.ok ||
      typeof data.translatedText !== "string" ||
      !data.translatedText.trim()
    ) {
      throw new Error(
        data.message || "Translation failed."
      );
    }

    const translatedText =
      data.translatedText.trim();

    // Limit the number of cached translations.
    if (translationCache.size >= 200) {
      const oldestKey =
        translationCache.keys().next().value;

      translationCache.delete(oldestKey);
    }

    translationCache.set(
      cacheKey,
      translatedText
    );

    return translatedText;

  }).finally(() => {
    pendingTranslations.delete(cacheKey);
  });

  pendingTranslations.set(cacheKey, request);

  return request;
}

// ==========================================
// SMALL TRANSLATION TEXT LINK
// ==========================================

const translationLinkStyle = {
  display: "inline-block",
  background: "transparent",
  backgroundColor: "transparent",
  color: "#A82D38",
  border: "none",
  borderRadius: 0,
  boxShadow: "none",
  padding: "2px 0",
  margin: "3px 0 10px",
  width: "auto",
  minWidth: 0,
  minHeight: 0,
  fontFamily: "inherit",
  fontSize: "12px",
  fontWeight: 500,
  lineHeight: 1.5,
  textDecoration: "underline",
  textTransform: "none",
  cursor: "pointer"
};

// ==========================================
// AUTOMATIC TRANSLATED DESCRIPTION
// ==========================================

function TranslatedDescription({
  text,
  language,
  token,
  t
}) {
  const [translatedText, setTranslatedText] = useState("");
  const [showOriginal, setShowOriginal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  const needsTranslation =
    Boolean(text?.trim()) &&
    detectLanguage(text) !== language;

  useEffect(() => {
    let cancelled = false;

    if (!needsTranslation || !token) {
      setTranslatedText("");
      setLoading(false);
      setFailed(false);
      return;
    }

    setLoading(true);
    setFailed(false);
    setTranslatedText("");

    translateDescription(text, language, token)
      .then(result => {
        if (!cancelled) {
          setTranslatedText(result);
        }
      })
      .catch(error => {
        console.error("Product translation failed:", error);

        if (!cancelled) {
          setFailed(true);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };

  }, [
    text,
    language,
    token,
    needsTranslation,
    retry
  ]);

  const displayedText =
    needsTranslation &&
    translatedText &&
    token &&
    !showOriginal
      ? translatedText
      : text;

  return (
    <div>

      <h3 dir="auto">
        {displayedText}
      </h3>

      {needsTranslation && !token && (
        <Link
          to="/login"
          style={translationLinkStyle}
        >
          {t.loginTranslate}
        </Link>
      )}

      {needsTranslation && token && loading && (
        <span
          role="status"
          style={{
            display: "block",
            color: "#777777",
            fontSize: "12px",
            marginBottom: "8px"
          }}
        >
          {t.translating}
        </span>
      )}

      {needsTranslation &&
        token &&
        !loading &&
        translatedText && (
          <button
            type="button"
            style={translationLinkStyle}
            onClick={() =>
              setShowOriginal(previous => !previous)
            }
          >
            {showOriginal
              ? t.showTranslation
              : t.showOriginal}
          </button>
        )}

      {needsTranslation &&
        token &&
        failed &&
        !loading && (
          <button
            type="button"
            style={translationLinkStyle}
            onClick={() =>
              setRetry(previous => previous + 1)
            }
          >
            {t.translationError}
          </button>
        )}

    </div>
  );
}



// ==========================================
// CLOTHING CARDS
// ==========================================

function ClothingCards({
  items,
  ownerActions = false,
  myClothes = [],
  token,
  currentUser,
  savedItems = [],
  saving,
  toggleSaved,
  startEditing,
  deleteClothing,
  onImageError,
  language,
  t
}) {
  const isArabic = language === "ar";

  const userId = currentUser?._id || currentUser?.id;

  return (
    <div className="clothing-grid">

      {items.length === 0 ? (
        <p>{t.noClothing}</p>
      ) : (

        items.map(item => {

          const ownerId = item.owner?._id || item.owner;

          const isOwner =
            (Boolean(userId) &&
              String(ownerId) === String(userId)) ||
            myClothes.some(
              own => String(own._id) === String(item._id)
            );

          const isSaved = savedItems.some(entry => {
            const savedId =
              entry.clothing?._id || entry.clothing;

            return String(savedId) === String(item._id);
          });

          const categoryLabel = isArabic
            ? arabicCategories[item.category] || item.category
            : item.category;

          const conditionLabel = isArabic
            ? arabicConditions[item.condition] || item.condition
            : item.condition;

          const styleLabel = isArabic
            ? arabicStyles[String(item.style || "").toLowerCase()] || item.style
            : item.style;

          const heartStyle = {
            position: "absolute",
            top: "12px",
            insetInlineEnd: "12px",
            width: "43px",
            height: "43px",
            borderRadius: "50%",
            border: "1px solid rgba(120, 80, 75, 0.15)",
            background: "rgba(255,255,255,0.96)",
            color: "#A82D38",
            display: "grid",
            placeItems: "center",
            padding: 0,
            cursor: "pointer",
            zIndex: 2,
            boxShadow: "0 3px 12px rgba(0,0,0,0.12)",
            textDecoration: "none"
          };

          return (
            <div className="clothing-card" key={item._id}>

              {/* PRODUCT IMAGE AND WISHLIST HEART */}

              <div className="clothing-image-wrap">

                <img
                  src={item.image}
                  alt={item.description}
                  className="clothing-image"
                  loading="lazy"
                  onError={event => {
                    if (ownerActions) {
                      event.currentTarget.hidden = true;
                      event.currentTarget.parentElement?.classList.add("image-missing");
                      return;
                    }

                    onImageError?.(item);
                  }}
                />

                <div
                  className="clothing-image-fallback"
                  aria-hidden="true"
                >
                  <span>ReWear</span>
                  <small>SECOND-HAND. FIRST CHOICE.</small>
                </div>

                {!ownerActions && !isOwner && (

                  token ? (

                    <button
                      type="button"
                      style={heartStyle}
                      disabled={saving}
                      aria-label={
                        isSaved ? t.saved : t.saveWishlist
                      }
                      aria-pressed={isSaved}
                      title={
                        isSaved ? t.saved : t.saveWishlist
                      }
                      onClick={() => toggleSaved(item)}
                    >

                      <svg
                        width="23"
                        height="23"
                        viewBox="0 0 24 24"
                        fill={isSaved ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
                      </svg>

                    </button>

                  ) : (

                    <Link
                      to="/login"
                      style={heartStyle}
                      aria-label={t.loginSave}
                      title={t.loginSave}
                    >
                      <svg
                        width="23"
                        height="23"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
                      </svg>
                    </Link>

                  )

                )}

              </div>

              {/* PRODUCT INFORMATION */}

              <div className="clothing-info">

                <TranslatedDescription
                  key={JSON.stringify([
                    item._id,
                    item.description,
                    language
                  ])}
                  text={item.description}
                  language={language}
                  token={token}
                  t={t}
                />

                <p>
                  {categoryLabel} · {t.size}{" "}
                  <bdi>{item.size}</bdi>
                </p>

                <p>
                  {styleLabel} · {conditionLabel}
                </p>

                {ownerActions && item.privateOffer === true && (
                  <p style={{ fontSize: "0.82em", color: "#82704c" }}>
                    {language === "ar" ? "قطعة خاصة · غير معروضة" : "Private piece · Not listed"}
                  </p>
                )}

                {item.owner?.name && (
                  <p>
                    {t.listedBy}{" "}
                    <PublicProfileLink user={item.owner} />
                  </p>
                )}

                {!ownerActions && !isOwner && (
                  <div className="clothing-actions">

                    {item.availability === true && (
                      <Link
                        to={
                          token
                            ? "/swap-request/" + item._id
                            : "/login"
                        }
                      >
                        <span className="editorial-button primary">
                          {t.requestSwap}
                        </span>
                      </Link>
                    )}

                  </div>
                )}

                {ownerActions && (
                  <div
                    className="clothing-actions clothing-owner-icon-actions"
                    dir="ltr"
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      flexWrap: "nowrap",
                      justifyContent: "flex-end",
                      alignItems: "center",
                      gap: "8px",
                      marginTop: "12px"
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => startEditing(item)}
                      aria-label={t.edit}
                      title={t.edit}
                      style={{
                        width: "34px",
                        height: "34px",
                        minWidth: "34px",
                        minHeight: "34px",
                        padding: 0,
                        display: "grid",
                        placeItems: "center",
                        border: "1px solid #E7E0D6",
                        borderRadius: "50%",
                        background: "#FBF8F3",
                        color: "#26364A",
                        boxShadow: "none",
                        cursor: "pointer",
                        flex: "0 0 34px"
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                      </svg>
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteClothing(item._id)}
                      aria-label={t.delete}
                      title={t.delete}
                      style={{
                        width: "34px",
                        height: "34px",
                        minWidth: "34px",
                        minHeight: "34px",
                        padding: 0,
                        display: "grid",
                        placeItems: "center",
                        border: "1px solid #E8D9D7",
                        borderRadius: "50%",
                        background: "#FBF8F3",
                        color: "#A33A40",
                        boxShadow: "none",
                        cursor: "pointer",
                        flex: "0 0 34px"
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M3 6h18" />
                        <path d="M8 6V4h8v2" />
                        <path d="m19 6-1 14H6L5 6" />
                        <path d="M10 11v5M14 11v5" />
                      </svg>
                    </button>
                  </div>
                )}

              </div>

            </div>
          );
        })

      )}

    </div>
  );
}


// ==========================================
// MAIN CLOTHING PAGE
// ==========================================

function Clothing() {
  const { language } = useLanguage();
  const location = useLocation();

  const isArabic = language === "ar";
  const t = clothingText[isArabic ? "ar" : "en"];

  const [clothes, setClothes] = useState([]);
  const [myClothes, setMyClothes] = useState([]);
  // Public catalogue cards with a failed image are hidden, not replaced by placeholders.
  // Store the failed URL per listing so an owner can later replace it with a working photo.
  const [brokenImages, setBrokenImages] = useState(() => new Map());
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [page, setPage] = useState(() =>
    new URLSearchParams(location.search).get("view") === "wardrobe"
      ? "wardrobe"
      : "explore"
  );

  // Respond to navigation even if Clothing is already mounted.
  useEffect(() => {
    setPage(new URLSearchParams(location.search).get("view") === "wardrobe"
      ? "wardrobe" : "explore");
  }, [location.key, location.search]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [condition, setCondition] = useState("");
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [message, setMessage] = useState("");

  const [savedItems, setSavedItems] = useState([]);
  const [saving, setSaving] = useState(false);
  const [collectionPromptItem, setCollectionPromptItem] = useState(null);

  // The header's desktop and mobile category links navigate with ?category=... .
  // Keep the catalogue filter in sync with that URL so those links actually filter.
  useEffect(() => {
    const requestedCategory = new URLSearchParams(location.search).get("category");
    const matchedCategory = categories.find(categoryOption =>
      categoryOption.toLocaleLowerCase() === String(requestedCategory || "").trim().toLocaleLowerCase()
    ) || "";

    setCategory(matchedCategory);
    setSize("");
    setCondition("");
    setSearch("");
    setShowCategoryMenu(false);
  }, [location.key, location.search]);

  const token = localStorage.getItem("token");

  let currentUser = null;

  try {
    currentUser = JSON.parse(
      localStorage.getItem("user") || "null"
    );
  } catch {
    currentUser = null;
  }

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };

  const showError = (error) => {
    setMessage(
      isArabic
        ? t.actionError
        : error?.message || t.actionError
    );
  };

  // ==========================================
  // WISHLIST
  // ==========================================

  const loadSaved = async () => {
    if (!token) {
      setSavedItems([]);
      return;
    }

    try {
      const data = await case3Api("/wishlist");

      setSavedItems(
        Array.isArray(data) ? data : []
      );

    } catch (error) {
      showError(error);
    }
  };

  const toggleSaved = async item => {
    setSaving(true);

    try {
      const existing = savedItems.find(
        entry =>
          entry.clothing?._id === item._id
      );

      if (existing) {
        await case3Api(
          `/wishlist/${existing._id}`,
          "DELETE"
        );
      } else {
        await case3Api(
          "/wishlist",
          "POST",
          { clothing: item._id }
        );
      }

      await loadSaved();

      setMessage(
        existing
          ? "removedWishlist"
          : "addedWishlist"
      );

      if (!existing) {
        setCollectionPromptItem(item);
      }

    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // LOAD CLOTHING
  // ==========================================

  const loadClothes = async () => {
    try {
      const response = await fetch(API);
      const data = await response.json();

      if (response.ok && Array.isArray(data)) {
        setClothes(data);
      } else {
        setMessage("loadError");
      }

    } catch {
      setMessage("loadError");
    }
  };

  const loadMyClothes = async () => {
    if (!token) {
      setMyClothes([]);
      return;
    }

    try {
      const response = await fetch(
        `${API}/closet`,
        { headers: authHeaders }
      );

      const data = await response.json();

      if (response.ok && Array.isArray(data)) {
        setMyClothes(data);
      } else {
        setMessage("wardrobeError");
      }

    } catch {
      setMessage("wardrobeError");
    }
  };

  useEffect(() => {
    loadClothes();
    loadMyClothes();
    loadSaved();
  }, [token]);

  const handleChange = e => {
    const { name, value } = e.target;

    if (name === "category") {
      setForm(previous => ({
        ...previous,
        category: value,
        size: getSizeOptions(value).includes(previous.size)
          ? previous.size
          : ""
      }));
      return;
    }

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  };

  // ==========================================
  // UPLOAD AND EDIT CLOTHING
  // ==========================================

  const handleSubmit = async e => {
    e.preventDefault();

    if (!token) {
      setMessage("loginFirst");
      return;
    }

    try {
      const response = await fetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? "PUT" : "POST",
          headers: authHeaders,
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        showError(data);
        return;
      }

      setMessage(
        editingId ? "updated" : "uploaded"
      );

      setForm(emptyForm);
      setEditingId(null);

      await loadClothes();
      await loadMyClothes();

      setPage("wardrobe");

    } catch {
      setMessage("connectionError");
    }
  };

  const startEditing = item => {
    setForm({
      description: item.description,
      category: item.category,
      size: item.size || "",
      style: item.style,
      condition: item.condition,
      image: item.image
    });

    setEditingId(item._id);
    setPage("upload");
    setMessage("");
  };

  const deleteClothing = async id => {
    if (!window.confirm(t.confirmDelete)) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/${id}`,
        {
          method: "DELETE",
          headers: authHeaders
        }
      );

      if (response.ok) {
        setMessage("deleted");

        await loadClothes();
        await loadMyClothes();

      } else {
        const data = await response.json();
        showError(data);
      }

    } catch {
      setMessage("connectionError");
    }
  };

  const openUpload = () => {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
    setPage("upload");
  };

  // ==========================================
  // FILTER CLOTHING
  // ==========================================

  const searchTerm = String(search || "").trim().toLocaleLowerCase();

  const filteredClothes = clothes.filter(item => {
    const imageUrl = typeof item.image === "string" ? item.image.trim() : "";
    const failedImageUrl = brokenImages.get(String(item._id));

    // Do not show listings with no usable image, placeholder images,
    // or an image URL that has already failed.
    if (!hasUsableListingImage(item) || failedImageUrl === imageUrl) return false;

    const searchableText = [
      item.description,
      item.descriptionTranslations?.en,
      item.descriptionTranslations?.ar,
      item.category,
      item.size,
      item.style,
      item.condition,
      item.owner?.name
    ]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase();

    return (
      (!searchTerm || searchableText.includes(searchTerm)) &&
      (!category || String(item.category || "").toLocaleLowerCase() === category.toLocaleLowerCase()) &&
      (!size || item.size === size) &&
      (!condition || item.condition === condition)
    );
  });

  const cardsProps = {
    myClothes,
    token,
    currentUser,
    savedItems,
    saving,
    toggleSaved,
    startEditing,
    deleteClothing,
    onImageError: item => {
      const id = String(item?._id || "");
      const imageUrl = typeof item?.image === "string" ? item.image.trim() : "";
      if (!id || !imageUrl) return;

      setBrokenImages(previous => {
        if (previous.get(id) === imageUrl) return previous;
        const next = new Map(previous);
        next.set(id, imageUrl);
        return next;
      });
    },
    language: isArabic ? "ar" : "en",
    t
  };

  // ==========================================
  // WEBSITE INTERFACE
  // ==========================================

  return (
    <main
      className={`clothing-page${page === "wardrobe" ? " rw-closet-page" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <section className="clothing-heading">
        <div className="clothing-heading-copy">
          <p className="welcome-tagline">
            {t.tagline}
          </p>

          <h1>
            {page === "explore"
              ? t.title
              : page === "upload"
                ? (editingId ? t.editListing : t.uploadTitle)
                : t.wardrobe}
          </h1>

          {page !== "explore" && (
            <p>
              {page === "upload"
                ? (editingId ? t.editDescription : t.uploadDescription)
                : (isArabic ? "كل قطعة لها حكاية." : "Every piece has a story.")}
            </p>
          )}
        </div>

        <div className="clothing-page-actions">
          {page !== "explore" && (
            <button
              type="button"
              className="clothing-page-action secondary"
              onClick={() => setPage("explore")}
            >
              {t.explore}
            </button>
          )}

          {page !== "upload" && (
            <button
              type="button"
              className="clothing-page-action primary"
              onClick={openUpload}
            >
              {t.upload}
            </button>
          )}

          {page !== "wardrobe" && (
            <button
              type="button"
              className="clothing-page-action secondary"
              onClick={() => {
                loadMyClothes();
                setPage("wardrobe");
              }}
            >
              {t.wardrobe}
            </button>
          )}
        </div>
      </section>

      {message && (
        <p
          className={`clothing-message ${
            ["updated", "uploaded", "deleted", "addedWishlist", "removedWishlist"].includes(message)
              ? "success"
              : ""
          }`}
          role="status"
          aria-live="polite"
        >
          {t[message] || message}
        </p>
      )}

      {/* EXPLORE CLOTHING */}
      {page === "explore" && (
        <section className="clothing-catalogue">
          <div className="clothing-catalogue-heading">
            <h2>{t.exploreClothing}</h2>
            <p className="clothing-results-count">
              {filteredClothes.length} {t.piecesFound}
            </p>
          </div>

          <div className="clothing-explore-tools">
            <div className="clothing-search-area">
              <label className="clothing-search">
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m16 16 4 4" />
                </svg>

                <input
                  type="search"
                  aria-label={t.search}
                  aria-expanded={showCategoryMenu}
                  aria-controls="clothing-category-menu"
                  placeholder={t.search}
                  value={search}
                  onFocus={() => setShowCategoryMenu(true)}
                  onClick={() => setShowCategoryMenu(true)}
                  onBlur={event => {
                    const searchArea = event.currentTarget.closest(
                      ".clothing-search-area"
                    );

                    if (!searchArea?.contains(event.relatedTarget)) {
                      setShowCategoryMenu(false);
                    }
                  }}
                  onKeyDown={event => {
                    if (event.key === "Escape") {
                      setShowCategoryMenu(false);
                      event.currentTarget.blur();
                    }
                  }}
                  onChange={event => setSearch(event.target.value)}
                />
              </label>

              {showCategoryMenu && (
                <div
                  className="clothing-category-menu"
                  id="clothing-category-menu"
                  role="group"
                  aria-label={t.allCategories}
                >
                  <button
                    type="button"
                    className={
                      `clothing-category-option${!category ? " active" : ""}`
                    }
                    onPointerDown={event => event.preventDefault()}
                    onClick={() => {
                      setCategory("");
                      setSize("");
                      setShowCategoryMenu(false);
                    }}
                  >
                    {t.allCategories}
                  </button>

                  {exploreCategories.map(itemCategory => (
                    <button
                      type="button"
                      key={itemCategory}
                      className={
                        `clothing-category-option${
                          category === itemCategory ? " active" : ""
                        }`
                      }
                      onPointerDown={event => event.preventDefault()}
                      onClick={() => {
                        setCategory(itemCategory);
                        setSize("");
                        setShowCategoryMenu(false);
                      }}
                    >
                      {isArabic
                        ? arabicCategories[itemCategory]
                        : itemCategory}
                    </button>
                  ))}
                </div>
              )}

              {category && (
                <span className="clothing-selected-category">
                  {isArabic ? arabicCategories[category] : category}
                </span>
              )}
            </div>

            <button
              type="button"
              className="clothing-filter-toggle"
              aria-expanded={showFilters}
              aria-controls="clothing-extra-filters"
              onClick={() => {
                setShowFilters(previous => !previous);
                setShowCategoryMenu(false);
              }}
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 7h16M7 12h10m-7 5h4" />
                <circle cx="8" cy="7" r="1.5" fill="currentColor" />
                <circle cx="15" cy="12" r="1.5" fill="currentColor" />
              </svg>
              {showFilters ? t.hideFilters : t.filters}
              {(size || condition) && (
                <span className="clothing-filter-count">
                  {[size, condition].filter(Boolean).length}
                </span>
              )}
            </button>

            {showFilters && (
              <div
                className="clothing-filter-controls"
                id="clothing-extra-filters"
              >
                <select
                  aria-label={t.allSizes}
                  value={size}
                  onChange={event => setSize(event.target.value)}
                >
                  <option value="">{t.allSizes}</option>
                  {getSizeOptions(category).map(option => (
                    <option key={option} value={option}>
                      {getSizeLabel(option, isArabic)}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={t.allConditions}
                  value={condition}
                  onChange={event => setCondition(event.target.value)}
                >
                  <option value="">{t.allConditions}</option>
                  {conditions.map(option => (
                    <option key={option} value={option}>
                      {isArabic ? arabicConditions[option] : option}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="clothing-clear-filters"
                  onClick={() => {
                    setSearch("");
                    setCategory("");
                    setSize("");
                    setCondition("");
                    setShowCategoryMenu(false);
                  }}
                >
                  {t.clearFilters}
                </button>
              </div>
            )}
          </div>

          <ClothingCards
            {...cardsProps}
            items={filteredClothes}
          />
        </section>
      )}

      {/* UPLOAD AND EDIT CLOTHING */}
      {page === "upload" && (
        <section className="clothing-form-section">
          <form
            onSubmit={handleSubmit}
            className="clothing-form"
          >
            <input
              name="description"
              placeholder={t.description}
              value={form.description}
              onChange={handleChange}
              dir="auto"
              required
            />

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">
                {t.selectCategory}
              </option>

              {categories.map(c => (
                <option key={c} value={c}>
                  {isArabic
                    ? arabicCategories[c]
                    : c}
                </option>
              ))}
            </select>

            <select
              name="size"
              value={form.size}
              onChange={handleChange}
              required
            >
              <option value="">
                {t.selectSize}
              </option>

              {form.size &&
                !getSizeOptions(form.category).includes(form.size) && (
                  <option value={form.size}>
                    {isArabic
                      ? `${form.size} (المقاس الحالي)`
                      : `${form.size} (existing size)`}
                  </option>
                )}

              {getSizeOptions(form.category).map(s => (
                <option key={s} value={s}>
                  {getSizeLabel(s, isArabic)}
                </option>
              ))}
            </select>

            <input
              name="style"
              placeholder={t.style}
              value={form.style}
              onChange={handleChange}
              dir="auto"
              required
            />

            <select
              name="condition"
              value={form.condition}
              onChange={handleChange}
              required
            >
              <option value="">
                {t.selectCondition}
              </option>

              {conditions.map(c => (
                <option key={c} value={c}>
                  {isArabic
                    ? arabicConditions[c]
                    : c}
                </option>
              ))}
            </select>

            <input
              name="image"
              placeholder={t.image}
              value={form.image}
              onChange={handleChange}
              dir="ltr"
              required
            />

            <div className="clothing-form-actions">
              <button
                type="submit"
                className="clothing-submit-button"
              >
                {editingId
                  ? t.saveChanges
                  : t.upload}
              </button>

              <button
                type="button"
                className="clothing-cancel-button"
                onClick={() => {
                  setForm(emptyForm);
                  setEditingId(null);
                  setPage(editingId ? "wardrobe" : "explore");
                }}
              >
                {t.cancel}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* MY WARDROBE */}
      {page === "wardrobe" && (
        <section className="clothing-wardrobe-section">
          <VirtualCloset items={myClothes} isArabic={isArabic} token={token}
            categories={categories} categoryLabel={c => isArabic ? arabicCategories[c] || c : c}
            sizeLabel={s => getSizeLabel(s, isArabic)}
            conditionLabel={c => isArabic ? arabicConditions[c] || c : c}
            styleLabel={s => isArabic ? arabicStyles[String(s || "").toLowerCase()] || s : s}
            onEdit={startEditing} onDelete={deleteClothing} onAdd={openUpload}
            onRefresh={async () => { await loadMyClothes(); await loadClothes(); }}
            api={API} translate={translateDescription} />
        </section>
      )}

      <SaveToCollectionPrompt
        item={collectionPromptItem}
        isArabic={isArabic}
        onClose={() => setCollectionPromptItem(null)}
      />
    </main>
  );
}

export default Clothing;
