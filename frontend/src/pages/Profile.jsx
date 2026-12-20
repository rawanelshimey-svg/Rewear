import { API_BASE as REWEAR_API_BASE } from "../api/apiConfig";

import PublicProfileLink from "../components/PublicProfileLink";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "../components/context/LanguageContext";
import "../assets/styles/ProfileExperience.css";

const profileText = {
  en: {
    eyebrow: "YOUR PERSONAL SPACE",
    title: "My ReWear Profile.",
    subtitle: "Your style. Your story. Your journey.",
    member: "REWEAR MEMBER",
    bio: "About me",
    noBio: "Every story starts somewhere. Tell us a little about yourself.",
    email: "Email address",
    edit: "Edit my profile",
    experience: "THE REWEAR EXPERIENCE",
    chapter: "Continue your journey.",
    passport: "My Fashion Passport",
    passportDescription: "Discover destinations, collect stamps and follow your fashion journey.",
    wardrobe: "My Wardrobe",
    wardrobeDescription: "Explore new styles and give your clothes another chapter.",
    exchanges: "My Exchanges",
    exchangesDescription: "Manage your swaps and follow your clothing journeys.",
    open: "Explore",
    logout: "Log out",
    loading: "Loading your personal space...",
    loadError: "We could not load your profile.",
    connectionError: "Could not connect to the server.",
    retry: "Try again",
    photo: "Profile photograph",
    slogan: "Every Piece Has a Journey.",

    reviews: "COMMUNITY REVIEWS",
    reviewsTitle: "Kind words from the ReWear community.",
    reviewsSubtitle: "Experiences shared by people you've swapped with.",
    loadingReviews: "Loading reviews...",
    noReviews: "No reviews yet. Your completed exchanges can lead to your first review.",
    reviewsError: "We couldn't load reviews right now.",
    reviewerFallback: "ReWear Member",
    noComment: "No written comment.",
    reviewTranslating: "Translating review...",
    reviewTranslationUnavailable: "Translation unavailable; showing the original comment.",
    rating: "Rating",
    averageRating: "Average rating",
    reviewCountSingular: "Based on 1 review",
    reviewCountPlural: "Based on {count} reviews"
  },

  ar: {
    eyebrow: "مساحتك الشخصية",
    title: "حسابي على ريوير.",
    subtitle: "أسلوبك. قصتك. رحلتك.",
    member: "عضو في ريوير",
    bio: "نبذة عني",
    noBio: "لكل قصة بداية. أخبرنا قليلاً عن نفسك.",
    email: "البريد الإلكتروني",
    edit: "تعديل حسابي",
    experience: "عالم ريوير",
    chapter: "واصل رحلتك.",
    passport: "جواز سفر الموضة",
    passportDescription: "اكتشف الوجهات واجمع الأختام وتابع رحلتك في عالم الموضة.",
    wardrobe: "خزانة ملابسي",
    wardrobeDescription: "اكتشف أساليب جديدة وامنح ملابسك فصلاً جديداً.",
    exchanges: "تبادلاتي",
    exchangesDescription: "أدر عمليات التبادل وتابع رحلات ملابسك.",
    open: "اكتشف",
    logout: "تسجيل الخروج",
    loading: "جارٍ تحميل مساحتك الشخصية...",
    loadError: "تعذر تحميل حسابك الشخصي.",
    connectionError: "تعذر الاتصال بالخادم.",
    retry: "حاول مرة أخرى",
    photo: "الصورة الشخصية",
    slogan: "لكل قطعة رحلة.",

    reviews: "آراء مجتمع ريوير",
    reviewsTitle: "كلمات جميلة من مجتمع ريوير.",
    reviewsSubtitle: "تجارب شاركها الأشخاص الذين تبادلت معهم الملابس.",
    loadingReviews: "جارٍ تحميل التقييمات...",
    noReviews: "لا توجد تقييمات بعد. قد تحصل على أول تقييم لك بعد إتمام إحدى عمليات التبادل.",
    reviewsError: "تعذر تحميل التقييمات حاليًا.",
    reviewerFallback: "عضو في ريوير",
    noComment: "لا يوجد تعليق مكتوب.",
    reviewTranslating: "جارٍ ترجمة التقييم...",
    reviewTranslationUnavailable: "تعذرت الترجمة؛ يتم عرض التعليق الأصلي.",
    rating: "التقييم",
    averageRating: "متوسط التقييم",
    reviewCountSingular: "بناءً على تقييم واحد",
    reviewCountPlural: "بناءً على {count} تقييمات"
  }
};

// Translate review comments with the same Cloudflare-backed API used by clothing descriptions.
const profileReviewTranslationCache = new Map();

function detectReviewLanguage(text) {
  return /[\u0600-\u06FF]/.test(text || "") ? "ar" : "en";
}

async function translateReviewComment(text, targetLang, token, signal) {
  const cleanText = String(text || "").trim();

  if (!cleanText) return "";

  const sourceLang = detectReviewLanguage(cleanText);

  if (sourceLang === targetLang) {
    return cleanText;
  }

  if (cleanText.length > 2000) {
    throw new Error("Review is too long to translate.");
  }

  if (!token) {
    throw new Error("Login is required for translation.");
  }

  const cacheKey = JSON.stringify([cleanText, targetLang]);

  if (profileReviewTranslationCache.has(cacheKey)) {
    return profileReviewTranslationCache.get(cacheKey);
  }

  const response = await fetch(`${REWEAR_API_BASE}/translate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      text: cleanText,
      sourceLang,
      targetLang
    }),
    signal
  });

  const data = await response.json().catch(() => ({}));

  if (
    !response.ok ||
    typeof data.translatedText !== "string" ||
    !data.translatedText.trim()
  ) {
    throw new Error(data.message || "Review translation failed.");
  }

  const translatedText = data.translatedText.trim();

  if (profileReviewTranslationCache.size >= 200) {
    const oldestKey = profileReviewTranslationCache.keys().next().value;
    profileReviewTranslationCache.delete(oldestKey);
  }

  profileReviewTranslationCache.set(cacheKey, translatedText);
  return translatedText;
}

function ProfileIcon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "passport" && (
        <>
          <rect x="5" y="2" width="14" height="20" rx="2" />
          <circle cx="12" cy="10" r="4" />
          <path d="M8 10h8M12 6v8M9 18h6" />
        </>
      )}

      {name === "wardrobe" && (
        <>
          <path d="M8 3 3 6l-2 5 5 2v9h12v-9l5-2-2-5-5-3" />
          <path d="M8 3c0 5 8 5 8 0" />
        </>
      )}

      {name === "exchange" && (
        <>
          <path d="M3 7h17M16 3l4 4-4 4" />
          <path d="M21 17H4M8 13l-4 4 4 4" />
        </>
      )}

      {name === "arrow" && (
        <path d="M3 12h17M14 6l6 6-6 6" />
      )}

      {name === "logout" && (
        <path d="M10 3H4v18h6M10 12h11M16 7l5 5-5 5" />
      )}
    </svg>
  );
}

function Profile() {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const t = profileText[isArabic ? "ar" : "en"];

  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [photoFailed, setPhotoFailed] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState(false);
  const [reviewTranslations, setReviewTranslations] = useState({
    language: null,
    values: {},
    failedIds: []
  });

  // LOAD PROFILE

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const controller = new AbortController();

    const getProfile = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${REWEAR_API_BASE}/profile`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            },
            signal: controller.signal
          }
        );

        if (controller.signal.aborted) return;

        if (localStorage.getItem("token") !== token) return;

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
          return;
        }

        const data = await response.json();

        if (controller.signal.aborted) return;

        if (!response.ok || !data.user) {
          setError("loadError");
          return;
        }

        setUser(data.user);
        setPhotoFailed(false);

      } catch (error) {
        if (!controller.signal.aborted) {
          setError("connectionError");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    getProfile();

    return () => controller.abort();
  }, [navigate, retry]);

  // LOAD REVIEWS RECEIVED BY THIS USER

  useEffect(() => {
    if (!user?._id) {
      setReviewsLoading(false);
      return;
    }

    const controller = new AbortController();

    const getReviews = async () => {
      setReviewsLoading(true);
      setReviewsError(false);

      try {
        const response = await fetch(
          `${REWEAR_API_BASE}/reviews/${user._id}`,
          {
            method: "GET",
            signal: controller.signal
          }
        );

        if (!response.ok) {
          throw new Error("Could not load reviews");
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setReviews(Array.isArray(data) ? data : []);
        }

      } catch (error) {
        if (!controller.signal.aborted) {
          setReviewsError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setReviewsLoading(false);
        }
      }
    };

    getReviews();

    return () => controller.abort();
  }, [user?._id]);



  // AUTOMATICALLY TRANSLATE REVIEW COMMENTS TO THE SELECTED LANGUAGE.
  // Use two concurrent requests at most and cache results to avoid repeat API calls.
  useEffect(() => {
    const targetLang = isArabic ? "ar" : "en";
    const controller = new AbortController();
    let nextReviewIndex = 0;

    setReviewTranslations({
      language: targetLang,
      values: {},
      failedIds: []
    });

    if (!reviews.length) {
      return () => controller.abort();
    }

    const token = localStorage.getItem("token");

    const updateReviewTranslation = (reviewId, translatedText, failed = false) => {
      if (controller.signal.aborted) return;

      setReviewTranslations(current => {
        if (current.language !== targetLang) return current;

        return {
          ...current,
          values: {
            ...current.values,
            [reviewId]: translatedText
          },
          failedIds: failed
            ? [...current.failedIds, reviewId]
            : current.failedIds
        };
      });
    };

    const worker = async () => {
      while (
        nextReviewIndex < reviews.length &&
        !controller.signal.aborted
      ) {
        const review = reviews[nextReviewIndex++];
        const originalComment =
          typeof review.comment === "string"
            ? review.comment.trim()
            : "";

        if (!originalComment) {
          updateReviewTranslation(review._id, "");
          continue;
        }

        try {
          const translatedText = await translateReviewComment(
            originalComment,
            targetLang,
            token,
            controller.signal
          );

          updateReviewTranslation(review._id, translatedText);
        } catch (error) {
          if (controller.signal.aborted) return;

          updateReviewTranslation(
            review._id,
            originalComment,
            true
          );
        }
      }
    };

    const workerCount = Math.min(2, reviews.length);
    Promise.all(
      Array.from({ length: workerCount }, () => worker())
    ).catch(error => {
      if (!controller.signal.aborted) {
        console.error("Review translation failed:", error);
      }
    });

    return () => controller.abort();
  }, [reviews, language, isArabic]);

  // FORMAT REVIEW DATE

  const formatReviewDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleDateString(
      isArabic ? "ar-EG" : "en-GB",
      {
        day: "numeric",
        month: "short",
        year: "numeric"
      }
    );
  };

  // LOGOUT

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  // LOADING STATE

  if (loading) {
    return (
      <main
        className="rewear-profile-page"
        dir={isArabic ? "rtl" : "ltr"}
      >
        <div className="rewear-profile-state" role="status">
          {t.loading}
        </div>
      </main>
    );
  }

  // ERROR STATE

  if (error || !user) {
    return (
      <main
        className="rewear-profile-page"
        dir={isArabic ? "rtl" : "ltr"}
      >
        <div className="rewear-profile-state">
          <p role="alert">
            {t[error] || t.loadError}
          </p>

          <button
            type="button"
            className="rewear-profile-retry"
            onClick={() =>
              setRetry(previous => previous + 1)
            }
          >
            {t.retry}
          </button>
        </div>
      </main>
    );
  }

  // PERSONAL INITIALS

  const initials = (user.name || "RW")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0])
    .join("")
    .toUpperCase() || "RW";

  // EXPERIENCE CARDS

  const experiences = [
    {
      number: "01",
      icon: "passport",
      title: t.passport,
      description: t.passportDescription,
      to: "/passport"
    },
    {
      number: "02",
      icon: "wardrobe",
      title: t.wardrobe,
      description: t.wardrobeDescription,
      to: "/clothing?view=wardrobe"
    },
    {
      number: "03",
      icon: "exchange",
      title: t.exchanges,
      description: t.exchangesDescription,
      to: "/exchanges"
    }
  ];

  // CALCULATE THE PROFILE'S COMMUNITY RATING FROM THE REVIEWS RETURNED BY THE API.
  const validReviewRatings = reviews
    .map(review => Number(review.rating))
    .filter(rating => Number.isFinite(rating) && rating >= 1 && rating <= 5);

  const averageRating = validReviewRatings.length
    ? validReviewRatings.reduce((total, rating) => total + rating, 0) /
      validReviewRatings.length
    : 0;

  const localizedNumber = new Intl.NumberFormat(
    isArabic ? "ar-EG" : "en-GB",
    { maximumFractionDigits: 1 }
  );

  const formattedAverageRating = localizedNumber.format(averageRating);
  const formattedReviewCount = new Intl.NumberFormat(
    isArabic ? "ar-EG" : "en-GB"
  ).format(reviews.length);
  const formattedMaximumRating = new Intl.NumberFormat(
    isArabic ? "ar-EG" : "en-GB"
  ).format(5);

  const reviewCountText = reviews.length === 1
    ? t.reviewCountSingular
    : t.reviewCountPlural.replace("{count}", formattedReviewCount);

  const starFillPercentage = validReviewRatings.length
    ? `${(averageRating / 5) * 100}%`
    : "0%";

  return (
    <main
      className="rewear-profile-page"
      dir={isArabic ? "rtl" : "ltr"}
    >

      {/* PROFILE HEADING */}

      <section className="rewear-profile-heading">
        <p className="editorial-eyebrow">
          {t.eyebrow}
        </p>

        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
      </section>

      {/* PERSONAL IDENTITY CARD */}

      <section className="rewear-profile-identity">

        <div className="rewear-profile-identity-top">

          <div className="rewear-profile-avatar">
            <span>{initials}</span>

            {user.profilePicture && !photoFailed && (
              <img
                src={user.profilePicture}
                alt={t.photo}
                onError={() => setPhotoFailed(true)}
              />
            )}
          </div>

          <div className="rewear-profile-person">
            <p className="rewear-profile-member">
              {t.member}
            </p>

            <h2>
              <bdi>{user.name}</bdi>
            </h2>

            <p>{t.slogan}</p>
          </div>

          <Link
            to="/edit-profile"
            className="rewear-profile-edit"
          >
            {t.edit}
          </Link>

        </div>

        {/* EMAIL AND BIOGRAPHY */}

        <div className="rewear-profile-information">

          <div>
            <span>{t.email}</span>
            <p dir="ltr">{user.email}</p>
          </div>

          <div>
            <span>{t.bio}</span>
            <p dir="auto">
              {user.bio || t.noBio}
            </p>
          </div>

        </div>
      </section>

      {/* PERSONAL EXPERIENCE */}

      <section className="rewear-profile-experience">

        <p className="editorial-eyebrow">
          {t.experience}
        </p>

        <h2>{t.chapter}</h2>

        <div className="rewear-profile-grid">

          {experiences.map(item => (
            <Link
              key={item.number}
              to={item.to}
              className="rewear-profile-feature"
            >
              <span className="rewear-profile-number">
                {item.number}
              </span>

              <div className="rewear-profile-icon">
                <ProfileIcon name={item.icon} />
              </div>

              <h3>{item.title}</h3>
              <p>{item.description}</p>

              <span className="rewear-profile-feature-link">
                {t.open}
                <ProfileIcon name="arrow" />
              </span>
            </Link>
          ))}

        </div>
      </section>

      {/* COMMUNITY REVIEWS */}

      <section className="rewear-profile-reviews">

        <p className="editorial-eyebrow">
          {t.reviews}
        </p>

        <div className="rewear-profile-reviews-heading">
          <h2>{t.reviewsTitle}</h2>
          <p>{t.reviewsSubtitle}</p>
        </div>

        {!reviewsLoading &&
          !reviewsError &&
          reviews.length > 0 &&
          validReviewRatings.length > 0 && (
            <div className="rewear-profile-review-summary">
              <div
                className="rewear-profile-review-summary-score"
                dir="ltr"
              >
                <span className="rewear-profile-review-summary-value">
                  {formattedAverageRating}
                </span>
                <span className="rewear-profile-review-summary-out-of">
                  / {formattedMaximumRating}
                </span>
              </div>

              <div className="rewear-profile-review-summary-details">
                <p className="rewear-profile-review-summary-label">
                  {t.averageRating}
                </p>

                <div
                  className="rewear-profile-review-summary-stars"
                  role="img"
                  aria-label={`${t.averageRating}: ${formattedAverageRating} / ${formattedMaximumRating}`}
                  dir="ltr"
                >
                  <span className="rewear-profile-review-summary-stars-track">
                    ★★★★★
                  </span>
                  <span
                    className="rewear-profile-review-summary-stars-fill"
                    style={{ width: starFillPercentage }}
                    aria-hidden="true"
                  >
                    ★★★★★
                  </span>
                </div>

                <p className="rewear-profile-review-summary-count">
                  {reviewCountText}
                </p>
              </div>
            </div>
          )}

        {reviewsLoading ? (
          <p className="rewear-profile-reviews-message">
            {t.loadingReviews}
          </p>
        ) : reviewsError ? (
          <p
            className="rewear-profile-reviews-message"
            role="alert"
          >
            {t.reviewsError}
          </p>
        ) : reviews.length === 0 ? (
          <div className="rewear-profile-reviews-empty">
            {t.noReviews}
          </div>
        ) : (
          <div className="rewear-profile-reviews-list">

            {reviews.map(review => (
              <article
                key={review._id}
                className="rewear-profile-review-card"
              >

                <div className="rewear-profile-review-header">

                  <div className="rewear-profile-review-avatar">
                    {review.reviewer?.profilePicture ? (
                      <img
                        src={review.reviewer.profilePicture}
                        alt={review.reviewer.name || t.reviewerFallback}
                      />
                    ) : (
                      <span>
                        {(review.reviewer?.name || "R")
                          .trim()
                          .charAt(0)
                          .toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="rewear-profile-review-person">
                    <h3>
                      <bdi>
                        <PublicProfileLink user={review.reviewer} fallback={t.reviewerFallback} />
                      </bdi>
                    </h3>

                    <time dateTime={review.createdAt}>
                      {formatReviewDate(review.createdAt)}
                    </time>
                  </div>

                  <div
                    className="rewear-profile-review-rating"
                    aria-label={`${t.rating}: ${review.rating}/5`}
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <span key={index}>
                        {index < Number(review.rating) ? "★" : "☆"}
                      </span>
                    ))}
                  </div>

                </div>

                <div
                  className="rewear-profile-review-comment"
                  dir={isArabic ? "rtl" : "ltr"}
                  aria-live="polite"
                >
                  {!review.comment?.trim() ? (
                    t.noComment
                  ) : (
                    <>
                      {reviewTranslations.language === (isArabic ? "ar" : "en") &&
                      Object.prototype.hasOwnProperty.call(
                        reviewTranslations.values,
                        review._id
                      )
                        ? reviewTranslations.values[review._id]
                        : t.reviewTranslating}

                      {reviewTranslations.language === (isArabic ? "ar" : "en") &&
                        reviewTranslations.failedIds.includes(review._id) && (
                          <small className="rewear-profile-review-translation-note">
                            {t.reviewTranslationUnavailable}
                          </small>
                        )}
                    </>
                  )}
                </div>

              </article>
            ))}

          </div>
        )}

      </section>

      {/* LOGOUT */}

      <div className="rewear-profile-bottom">

        <button
          type="button"
          className="rewear-profile-logout"
          onClick={handleLogout}
        >
          <ProfileIcon name="logout" />
          {t.logout}
        </button>

      </div>

    </main>
  );
}

export default Profile;
