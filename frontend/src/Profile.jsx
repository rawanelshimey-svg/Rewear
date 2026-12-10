
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "./LanguageContext";
import "./ProfileExperience.css";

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
    rating: "Rating"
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
    rating: "التقييم"
  }
};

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
          "http://localhost:3000/api/profile",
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
          `http://localhost:3000/api/reviews/${user._id}`,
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
      to: "/clothing"
    },
    {
      number: "03",
      icon: "exchange",
      title: t.exchanges,
      description: t.exchangesDescription,
      to: "/exchanges"
    }
  ];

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
                        {review.reviewer?.name || t.reviewerFallback}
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

                <p className="rewear-profile-review-comment" dir="auto">
                  {review.comment?.trim() || t.noComment}
                </p>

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
