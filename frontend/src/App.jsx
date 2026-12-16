import { API_BASE as REWEAR_API_BASE } from "./apiConfig";
import { case3Api } from "./case3Api";
import SendSwapRequest from "./SendSwapRequest";
import React, { useState, useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useNavigate,
  useLocation
} from "react-router-dom";

import Profile from "./Profile";
import PublicProfile from "./PublicProfile";
import EditProfile from "./EditProfile";
import Clothing from "./Clothing";
import SwipeToSwap from "./SwipeToSwap";
import StampPreview from "./StampPreview";
import Exchanges from "./Exchanges";
import LanguageSwitcher from "./LanguageSwitcher";
import NotificationCenter from "./NotificationCenter";
import PassportBook from "./PassportBook";
import PassportStampPopup from "./PassportStampPopup";

import { useLanguage } from "./LanguageContext";
import { translations } from "./translations";
import Wishlist from "./Wishlist";
import SaveToCollectionPrompt from "./SaveToCollectionPrompt";

import "./App.css";
import "./ExperienceLayout.css";
import "./HomeRedesign.css";
import campaignRack from "./rewear-campaign-rack.webp";
import campaignFolded from "./rewear-campaign-folded.webp";


// ==========================================
// NAVIGATION ICONS
// ==========================================

function NavIcon({ name }) {
  const paths = {
    home: (
      <>
        <path d="M3 10 12 3 21 10" />
        <path d="M5 9v12h14V9M9 21v-8h6v8" />
      </>
    ),

    explore: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z" />
      </>
    ),
    wishlist: (
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
    ),

    swap: (
      <>
        <path d="M3 7h17m-5-5 5 5-5 5" />
        <path d="M21 17H4m5-5-5 5 5 5" />
      </>
    ),

    passport: (
      <>
        <rect x="5" y="2" width="14" height="20" rx="2" />
        <circle cx="12" cy="10" r="4" />
        <path d="M8 10h8M12 6v8M9 18h6" />
      </>
    ),

    profile: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
      </>
    ),

    menu: (
      <path d="M3 6h18M3 12h18M3 18h18" />
    ),

    close: (
      <path d="m5 5 14 14M19 5 5 19" />
    ),

    arrow: (
      <path d="M3 12h18m-7-7 7 7-7 7" />
    ),

    wardrobe: (
      <>
        <path d="M10 6a2 2 0 1 1 2 2v3" />
        <path d="m12 11 9 6a2 2 0 0 1-1 4H4a2 2 0 0 1-1-4Z" />
      </>
    ),

    star: (
      <path d="m12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z" />
    )
  };

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}


// ==========================================
// WEBSITE NAVIGATION
// ==========================================

function Navigation() {
  const { language } = useLanguage();
  const t = translations[language];
  const isArabic = language === "ar";

  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const loggedIn = Boolean(
    localStorage.getItem("token")
  );

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  const navigation = [
    {
      to: "/",
      label: t.home,
      icon: "home"
    },
    {
      to: "/clothing",
      label: t.explore,
      icon: "explore"
    },
    {
      to: "/profile",
      label: t.profile,
      icon: "profile"
    },
    {
      to: "/wishlist",
      label: isArabic ? "المفضلة" : "Wishlist",
      icon: "wishlist"
    }
  ];

  const shopCategories = [
    { value: "Outerwear", label: isArabic ? "ملابس خارجية" : "Outerwear" },
    { value: "Tops", label: isArabic ? "ملابس علوية" : "Tops" },
    { value: "Dresses", label: isArabic ? "فساتين" : "Dresses" },
    { value: "Bottoms", label: isArabic ? "ملابس سفلية" : "Bottoms" },
    { value: "Shoes", label: isArabic ? "أحذية" : "Shoes" },
    { value: "Accessories", label: isArabic ? "إكسسوارات" : "Accessories" }
  ];

  return (
    <>
      <header className="rewear-header">

        <div className="mobile-brand-group">
          <button
            type="button"
            className="mobile-menu-button"
            aria-label={
              isArabic
                ? "القائمة الرئيسية"
                : "Main menu"
            }
            aria-expanded={menuOpen}
            aria-controls={
              menuOpen ? "mobile-menu" : undefined
            }
            onClick={() =>
              setMenuOpen((previous) => !previous)
            }
          >
            <NavIcon
              name={menuOpen ? "close" : "menu"}
            />
          </button>

          <Link
            to="/"
            className="rewear-logo"
            dir="ltr"
            onClick={() => setMenuOpen(false)}
          >
            ReWear<span>.</span>
          </Link>
        </div>

        <nav className="desktop-navigation">

          {navigation.map((item) => (
            item.icon === "explore" ? (
              <div className="desktop-explore-dropdown" key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) => isActive ? "active" : ""}
                >
                  {item.label}
                  <span className="desktop-explore-chevron" aria-hidden="true">⌄</span>
                </NavLink>

                <div className="desktop-explore-menu">
                  <p>{isArabic ? "تسوّق حسب الفئة" : "SHOP BY CATEGORY"}</p>
                  {shopCategories.map((category) => (
                    <Link
                      key={category.value}
                      to={`/clothing?category=${encodeURIComponent(category.value)}`}
                    >
                      {category.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) => [
                  item.icon === "wishlist" ? "wishlist-nav-link" : "",
                  isActive ? "active" : ""
                ].filter(Boolean).join(" ")}
                aria-label={
                  item.icon === "wishlist"
                    ? (isArabic ? "المفضلة" : "Wishlist")
                    : undefined
                }
                title={
                  item.icon === "wishlist"
                    ? (isArabic ? "المفضلة" : "Wishlist")
                    : undefined
                }
              >
                {item.icon === "wishlist"
                  ? <NavIcon name="wishlist" />
                  : item.label}
              </NavLink>
            )
          ))}

        </nav>

        <div className="header-actions">

          <Link
            to="/wishlist"
            className="mobile-wishlist-link"
            aria-label={isArabic ? "المفضلة" : "Wishlist"}
            title={isArabic ? "المفضلة" : "Wishlist"}
            onClick={() => setMenuOpen(false)}
          >
            <NavIcon name="wishlist" />
          </Link>

          {loggedIn && <NotificationCenter />}

          {!loggedIn && (
            <Link to="/login" className="desktop-login">
              {t.login}
            </Link>
          )}

          <LanguageSwitcher />

        </div>

      </header>

      {menuOpen && (
        <nav
          id="mobile-menu"
          className="mobile-menu-panel"
          aria-label={isArabic ? "القائمة الرئيسية" : "Main menu"}
        >
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => [
                item.icon === "wishlist" ? "wishlist-nav-link" : "",
                isActive ? "active" : ""
              ].filter(Boolean).join(" ")}
            >
              <NavIcon name={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}

          <div className="mobile-menu-categories">
            <p>{isArabic ? "تسوّق حسب الفئة" : "SHOP BY CATEGORY"}</p>
            {shopCategories.map((category) => (
              <Link
                key={category.value}
                to={`/clothing?category=${encodeURIComponent(category.value)}`}
                onClick={() => setMenuOpen(false)}
              >
                <span>{category.label}</span>
                <NavIcon name="arrow" />
              </Link>
            ))}
          </div>

          {loggedIn ? (
            <Link
              to="/login"
              onClick={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                setMenuOpen(false);
              }}
            >
              {t.logout}
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
              >
                {t.login}
              </Link>

              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
              >
                {t.register}
              </Link>
            </>
          )}
        </nav>
      )}
    </>
  );
}


// ==========================================
// HOMEPAGE
// ==========================================

function Home() {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [items, setItems] = useState([]);
  const [savedItems, setSavedItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [wishlistMessage, setWishlistMessage] = useState("");
  const [collectionPromptItem, setCollectionPromptItem] = useState(null);

  const clothingEndpoint = `${REWEAR_API_BASE.replace(/\/+$/, "")}/clothing`;

  useEffect(() => {
    let active = true;

    const loadHomepageData = async () => {
      try {
        const response = await fetch(clothingEndpoint);
        const data = await response.json();

        if (!response.ok) {
          throw new Error("Could not load clothing.");
        }

        if (active && Array.isArray(data)) {
          const newestFirst = [...data].sort((a, b) => {
            const dateA = new Date(a.createdAt || a.created_at || 0).getTime();
            const dateB = new Date(b.createdAt || b.created_at || 0).getTime();
            return dateB - dateA;
          });

          setItems(newestFirst.slice(0, 4));
        }
      } catch (error) {
        console.error("Homepage clothing could not be loaded:", error);
      } finally {
        if (active) setLoadingItems(false);
      }

      if (token) {
        try {
          const saved = await case3Api("/wishlist");
          if (active) {
            setSavedItems(Array.isArray(saved) ? saved : []);
          }
        } catch (error) {
          console.error("Homepage wishlist could not be loaded:", error);
        }
      } else if (active) {
        setSavedItems([]);
      }
    };

    loadHomepageData();

    return () => {
      active = false;
    };
  }, [clothingEndpoint, token]);

  const isSaved = (item) => savedItems.some((entry) => {
    const savedClothingId = entry.clothing?._id || entry.clothing;
    return String(savedClothingId) === String(item._id);
  });

  const toggleSaved = async (item) => {
    if (!token) {
      navigate("/login");
      return;
    }

    setSavingId(String(item._id));
    setWishlistMessage("");

    try {
      const existing = savedItems.find((entry) => {
        const savedClothingId = entry.clothing?._id || entry.clothing;
        return String(savedClothingId) === String(item._id);
      });

      if (existing) {
        await case3Api(`/wishlist/${existing._id}`, "DELETE");
        setWishlistMessage(
          isArabic ? "تمت الإزالة من المفضلة." : "Removed from your wishlist."
        );
      } else {
        await case3Api("/wishlist", "POST", { clothing: item._id });
        setWishlistMessage(
          isArabic ? "تمت الإضافة إلى المفضلة." : "Added to your wishlist."
        );
        setCollectionPromptItem(item);
      }

      const refreshed = await case3Api("/wishlist");
      setSavedItems(Array.isArray(refreshed) ? refreshed : []);
    } catch (error) {
      console.error("Wishlist update failed:", error);
      setWishlistMessage(
        isArabic ? "تعذر تحديث المفضلة. حاول مرة أخرى." : "Could not update your wishlist. Please try again."
      );
    } finally {
      setSavingId("");
    }
  };

  const categoryLabels = {
    Tops: isArabic ? "ملابس علوية" : "Tops",
    Bottoms: isArabic ? "ملابس سفلية" : "Bottoms",
    Dresses: isArabic ? "فساتين" : "Dresses",
    Outerwear: isArabic ? "ملابس خارجية" : "Outerwear",
    Shoes: isArabic ? "أحذية" : "Shoes",
    Accessories: isArabic ? "إكسسوارات" : "Accessories"
  };

  const conditionLabels = {
    New: isArabic ? "جديدة" : "New",
    "Like New": isArabic ? "كالجديدة" : "Like New",
    Good: isArabic ? "حالة جيدة" : "Good",
    Fair: isArabic ? "حالة مقبولة" : "Fair"
  };


  const renderImage = (item, className, altText) => (
    <div className={className}>
      {item?.image ? (
        <img
          src={item.image}
          alt={altText || item.description || "ReWear clothing"}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = "none";
            event.currentTarget.parentElement?.classList.add("rw-image-missing");
          }}
        />
      ) : null}
      <span className="rw-image-fallback" aria-hidden="true">ReWear.</span>
    </div>
  );

  return (
    <main className="rewear-home rw-home" dir={isArabic ? "rtl" : "ltr"}>
      {/* EDITORIAL HERO */}
      <section className="rw-hero">
        <div className="rw-hero-copy">
          <p className="rw-eyebrow">
            {isArabic ? "ملابس مستعملة. خيارك الأول." : "SECOND-HAND. FIRST CHOICE."}
          </p>

          <h1>
            {isArabic ? (
              <>
                <span>لكل قطعة</span>
                <em>رحلة.</em>
              </>
            ) : (
              <>
                <span>Every Piece</span>
                <em>Has a Journey.</em>
              </>
            )}
          </h1>

          <p className="rw-hero-description">
            {isArabic
              ? "اكتشف قطعاً مميزة، وامنح ملابسك حياة جديدة من خلال التبادل. أزياء أجمل، واستهلاك أذكى."
              : "Discover one-of-a-kind pieces and give your wardrobe a new story. Find something you love, then pass something on."}
          </p>

          <div className="rw-hero-actions">
            <Link to="/swipe" className="rw-button rw-button-primary">
              {isArabic ? "ابدأ رحلتك" : "Start your journey"}
              <NavIcon name="arrow" />
            </Link>
            <Link to="/clothing" className="rw-button rw-button-secondary">
              {isArabic ? "أضف قطعة" : "List a piece"}
            </Link>
          </div>

          <div className="rw-hero-footnote">
            <span>REWEAR / EGYPT</span>
            <span>{isArabic ? "أزياء لها قصة أخرى" : "PRE-LOVED. RE-LOVED."}</span>
          </div>
        </div>

        <div className="rw-hero-gallery" aria-label={isArabic ? "قطع من ريوير" : "ReWear clothing highlights"}>
          <div className="rw-hero-photo rw-hero-photo-main">
            <img src={campaignRack} alt={isArabic ? "مجموعة ملابس بألوان دافئة على حامل" : "Editorial clothing rack with leather, knitwear and a trench coat"} fetchPriority="high" decoding="async" />
          </div>
          <div className="rw-hero-gallery-side">
            <div className="rw-hero-photo rw-hero-photo-small">
              <img src={campaignFolded} alt={isArabic ? "جينز وملابس محبوكة مطوية" : "Folded denim and cream and burgundy knitwear"} decoding="async" />
            </div>
            <div className="rw-gallery-note" dir={isArabic ? "rtl" : "ltr"}>
              <span>01 / 06</span>
              <p>{isArabic ? "أسلوبك. قصتك. اختيارك." : "Your style. Your story. Your choice."}</p>
            </div>
          </div>
          <span className="rw-gallery-caption">{isArabic ? "خزانة ملابس أكثر وعياً" : "A MORE CONSIDERED WARDROBE"}</span>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="rw-arrivals" id="new-arrivals">
        <div className="rw-section-heading">
          <div>
            <p className="rw-eyebrow">{isArabic ? "قطع تستحق اكتشافها" : "FRESH FINDS"}</p>
            <h2>{isArabic ? "وصلت حديثاً" : "New Arrivals"}</h2>
          </div>
          <Link to="/clothing" className="rw-text-link">
            {isArabic ? "عرض كل القطع" : "View all pieces"}
            <NavIcon name="arrow" />
          </Link>
        </div>

        {wishlistMessage && (
          <p className="rw-wishlist-message" role="status">{wishlistMessage}</p>
        )}

        {loadingItems ? (
          <div className="rw-product-grid" aria-label={isArabic ? "جارٍ تحميل القطع" : "Loading pieces"}>
            {[1, 2, 3, 4].map((number) => (
              <div className="rw-product-skeleton" key={number} />
            ))}
          </div>
        ) : items.length > 0 ? (
          <div className="rw-product-grid">
            {items.map((item) => {
              const saved = isSaved(item);
              const category = categoryLabels[item.category] || item.category || (isArabic ? "قطعة أزياء" : "Fashion piece");
              const condition = conditionLabels[item.condition] || item.condition || "";

              return (
                <article className="rw-product-card" key={item._id}>
                  <div className="rw-product-image-wrap">
                    {renderImage(item, "rw-product-image", item.description)}
                    <span className="rw-product-label">
                      {isArabic ? "قطعة مميزة" : "PRE-LOVED FIND"}
                    </span>
                    <button
                      type="button"
                      className={`rw-heart-button${saved ? " is-saved" : ""}`}
                      aria-label={saved ? (isArabic ? "إزالة من المفضلة" : "Remove from wishlist") : (isArabic ? "أضف إلى المفضلة" : "Add to wishlist")}
                      aria-pressed={saved}
                      disabled={savingId === String(item._id)}
                      onClick={() => toggleSaved(item)}
                    >
                      <NavIcon name="wishlist" />
                    </button>
                  </div>

                  <div className="rw-product-details">
                    <p className="rw-product-category">{category}</p>
                    <h3 dir="auto">{item.description || (isArabic ? "قطعة بدون وصف" : "Untitled piece")}</h3>
                    <div className="rw-product-meta">
                      <span>{isArabic ? "المقاس" : "Size"}: <bdi>{item.size || "—"}</bdi></span>
                      {condition && <span>{condition}</span>}
                    </div>
                    <Link to="/clothing" className="rw-product-link">
                      {isArabic ? "اكتشف القطعة" : "Discover piece"}
                      <NavIcon name="arrow" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rw-empty-arrivals">
            <p>{isArabic ? "لا توجد قطع جديدة حالياً. كن أول من يضيف قطعة!" : "No pieces have been listed yet. Be the first to share something."}</p>
            <Link to="/clothing" className="rw-button rw-button-primary">
              {isArabic ? "أضف أول قطعة" : "List the first piece"}
              <NavIcon name="arrow" />
            </Link>
          </div>
        )}
      </section>


      {/* HOW REWEAR WORKS */}
      <section className="rw-how-it-works">
        <div className="rw-how-heading">
          <p className="rw-eyebrow">{isArabic ? "طريقة بسيطة لتجديد خزانة ملابسك" : "A BETTER WAY TO REFRESH YOUR WARDROBE"}</p>
          <h2>{isArabic ? "ثلاث خطوات. قصة جديدة." : "Three steps. A new story."}</h2>
          <p>{isArabic ? "اكتشف، تبادل، وامنح القطع فرصة أخرى." : "Discover pieces, exchange what you own, and keep good clothes in circulation."}</p>
        </div>

        <div className="rw-steps-grid">
          <article className="rw-step">
            <span>01</span>
            <h3>{isArabic ? "اكتشف" : "Discover"}</h3>
            <p>{isArabic ? "تصفّح قطعاً اختارها أشخاص مثلك." : "Browse unique pieces shared by the community."}</p>
          </article>
          <article className="rw-step">
            <span>02</span>
            <h3>{isArabic ? "اطلب التبادل" : "Request a swap"}</h3>
            <p>{isArabic ? "اختر قطعة وأرسل طلب تبادل لصاحبها." : "Find a piece you love and send its owner a swap request."}</p>
          </article>
          <article className="rw-step">
            <span>03</span>
            <h3>{isArabic ? "ابدأ قصة جديدة" : "Pass it on"}</h3>
            <p>{isArabic ? "أكمل التبادل وامنح ملابسك حياة جديدة." : "Complete your exchange and give clothing another life."}</p>
          </article>
        </div>
        <div className="rw-exchange-shortcut">
          <Link to="/exchanges" className="rw-text-link">
            {isArabic ? "تبادلاتي" : "My Exchanges"}
            <NavIcon name="arrow" />
          </Link>
        </div>
      </section>

      {/* SMALLER FASHION PASSPORT FEATURE */}
      <section className="rw-passport-promo" id="rewear-experience">
        <div className="rw-passport-mark" aria-hidden="true">
          <span>RW</span>
          <small>FASHION PASSPORT</small>
        </div>
        <div className="rw-passport-copy">
          <p className="rw-eyebrow">{isArabic ? "كل تبادل يترك أثراً" : "COLLECT THE MOMENTS"}</p>
          <h2>{isArabic ? "رحلتك تستحق أن تُحفظ." : "Your journey, collected."}</h2>
          <p>{isArabic ? "اجمع أختام رحلتك مع ريوير واكتشف وجهات مصر من خلال كل تبادل." : "Collect stamps as you exchange, and discover the places and stories that make Egypt unique."}</p>
          <Link to="/passport" className="rw-text-link">
            {isArabic ? "اكتشف جواز السفر" : "Explore the Fashion Passport"}
            <NavIcon name="arrow" />
          </Link>
        </div>
      </section>

      <SaveToCollectionPrompt
        item={collectionPromptItem}
        isArabic={isArabic}
        onClose={() => setCollectionPromptItem(null)}
      />
    </main>
  );
}


// ==========================================
// INTERACTIVE PERSONAL PASSPORT
// ==========================================

function PassportPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [storedEntry, setStoredEntry] = useState(() => location.state || {});
  // Accept a new completion even if the user is already viewing their passport.
  const passportEntry = location.state || storedEntry;

  useEffect(() => {
    if (!location.state) return;
    setStoredEntry(location.state);
    navigate(location.pathname + location.search, { replace: true, state: null });
  }, [location.state, location.pathname, location.search, navigate]);

  return (
    <PassportBook
      key={passportEntry.exchangeId || passportEntry.highlightDestination || "ordinary-passport"}
      onClose={() => navigate(passportEntry.exchangeId ? "/exchanges?tab=history" : "/#rewear-experience")}
      highlightDestination={passportEntry.highlightDestination || ""}
      animateStamp={passportEntry.stampAnimation === true}
      exchangeId={passportEntry.exchangeId || ""}
    />
  );
}


// ==========================================
// REGISTRATION
// ==========================================

function Register() {
  const { language } = useLanguage();
  const t = translations[language];
  const isArabic = language === "ar";

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (event) => {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${REWEAR_API_BASE}/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name,
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (response.ok) {

        try {
          const loginResponse = await fetch(
            `${REWEAR_API_BASE}/auth/login`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                email,
                password
              })
            }
          );

          const session = await loginResponse.json();

          if (
            !loginResponse.ok ||
            typeof session.token !== "string" ||
            !session.token ||
            !session.user
          ) {
            throw new Error("Automatic login failed");
          }

          localStorage.setItem(
            "user",
            JSON.stringify(session.user)
          );

          localStorage.setItem(
            "token",
            session.token
          );

          navigate("/", { replace: true });

        } catch {
          navigate("/login", {
            replace: true,
            state: { registered: true }
          });
        }

      } else {

        setMessage(
          data.message ||
          (isArabic
            ? "تعذر إنشاء الحساب."
            : "Registration failed.")
        );

      }

    } catch (error) {

      setMessage(t.serverError);

    } finally {

      setLoading(false);

    }
  };

  return (
    <main className="auth-page">

      <div className="auth-editorial-panel">

        <span className="editorial-eyebrow">
          REWEAR / 01
        </span>

        <h2>{t.brandStatement}</h2>

        <p>
          {isArabic
            ? "ابدأ فصلاً جديداً في عالم الموضة."
            : "Begin a new chapter in fashion."}
        </p>

        <NavIcon name="passport" />

      </div>

      <div className="auth-container">

        <p className="editorial-eyebrow">
          {isArabic
            ? "ابدأ رحلتك"
            : "BEGIN YOUR JOURNEY"}
        </p>

        <h1>{t.createAccount}</h1>

        <form onSubmit={handleRegister}>

          <label htmlFor="register-name">
            {t.fullName}
          </label>

          <input
            id="register-name"
            type="text"
            placeholder={t.fullName}
            value={name}
            autoComplete="name"
            onChange={(event) =>
              setName(event.target.value)
            }
            required
          />

          <label htmlFor="register-email">
            {t.email}
          </label>

          <input
            id="register-email"
            type="email"
            placeholder={t.email}
            value={email}
            autoComplete="email"
            dir="ltr"
            onChange={(event) =>
              setEmail(event.target.value)
            }
            required
          />

          <label htmlFor="register-password">
            {t.password}
          </label>

          <input
            id="register-password"
            type="password"
            placeholder={t.password}
            value={password}
            autoComplete="new-password"
            onChange={(event) =>
              setPassword(event.target.value)
            }
            required
          />

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? t.loading : t.register}
          </button>

        </form>

        {message && (
          <p
            className="auth-message"
            role="status"
          >
            {message}
          </p>
        )}

        <p>
          {t.alreadyHaveAccount}{" "}
          <Link to="/login">
            {t.login}
          </Link>
        </p>

      </div>

    </main>
  );
}


// ==========================================
// LOGIN
// ==========================================

function Login() {
  const { language } = useLanguage();
  const t = translations[language];
  const isArabic = language === "ar";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const location = useLocation();

  const [message, setMessage] = useState(
    location.state?.registered
      ? (
        isArabic
          ? "تم إنشاء حسابك. يرجى تسجيل الدخول."
          : "Your account is ready. Please log in."
      )
      : ""
  );
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${REWEAR_API_BASE}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (
        response.ok &&
        typeof data.token === "string" &&
        data.token &&
        data.user
      ) {

        localStorage.setItem(
          "token",
          data.token
        );

        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        navigate("/", { replace: true });

      } else {

        setMessage(
          data.message ||
          (isArabic
            ? "تعذر تسجيل الدخول."
            : "Login failed.")
        );

      }

    } catch (error) {

      setMessage(t.serverError);

    } finally {

      setLoading(false);

    }
  };

  return (
    <main className="auth-page">

      <div className="auth-editorial-panel">

        <span className="editorial-eyebrow">
          REWEAR / 02
        </span>

        <h2>{t.brandStatement}</h2>

        <p>
          {isArabic
            ? "رحلتك مستمرة."
            : "Your journey continues."}
        </p>

        <NavIcon name="passport" />

      </div>

      <div className="auth-container">

        <p className="editorial-eyebrow">
          {isArabic
            ? "أهلاً بعودتك"
            : "THE JOURNEY CONTINUES"}
        </p>

        <h1>{t.welcomeBack}</h1>

        <form onSubmit={handleLogin}>

          <label htmlFor="login-email">
            {t.email}
          </label>

          <input
            id="login-email"
            type="email"
            placeholder={t.email}
            value={email}
            autoComplete="email"
            dir="ltr"
            onChange={(event) =>
              setEmail(event.target.value)
            }
            required
          />

          <label htmlFor="login-password">
            {t.password}
          </label>

          <input
            id="login-password"
            type="password"
            placeholder={t.password}
            value={password}
            autoComplete="current-password"
            onChange={(event) =>
              setPassword(event.target.value)
            }
            required
          />

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? t.loading : t.login}
          </button>

        </form>

        {message && (
          <p
            className="auth-message"
            role="status"
          >
            {message}
          </p>
        )}

        <p>
          {t.dontHaveAccount}{" "}
          <Link to="/register">
            {t.register}
          </Link>
        </p>

      </div>

    </main>
  );
}


// ==========================================
// WEBSITE FOOTER
// ==========================================

function Footer() {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <footer className="rewear-footer">

      <Link
        to="/"
        className="footer-logo"
        dir="ltr"
      >
        ReWear.
      </Link>

      <p>{t.brandStatement}</p>

      <div className="footer-links">

        <Link to="/clothing">
          {t.explore}
        </Link>

        <Link to={localStorage.getItem("token")
          ? "/profile"
          : "/register"}>
          {localStorage.getItem("token")
            ? t.profile
            : t.register}
        </Link>

      </div>

      <small>
        © {new Date().getFullYear()} ReWear
      </small>

    </footer>
  );
}


// ==========================================
// PAGE SCROLL MANAGEMENT
// ==========================================

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {

    if (hash === "#rewear-experience") {

      const section = document.getElementById(
        "rewear-experience"
      );

      if (section) {
        section.scrollIntoView({
          behavior: "instant",
          block: "start"
        });

        return;
      }

    }

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });

  }, [pathname, hash]);

  return null;
}


// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {
  return (
    <BrowserRouter>

      <ScrollToTop />

      <PassportStampPopup />
      <Navigation />

      <div className="site-content">

        <Routes>

          <Route
            path="/"
            element={<Home />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/profile"
            element={<Profile />}
          />

          <Route path="/member/:userId" element={<PublicProfile />} />

          <Route
            path="/edit-profile"
            element={<EditProfile />}
          />

          <Route
            path="/clothing"
            element={<Clothing />}
          />

          <Route
            path="/swipe"
            element={<SwipeToSwap />}
          />

          {/* CASE 3 - WISHLIST */}

          <Route
            path="/wishlist"
            element={<Wishlist />}
          />

          <Route
            path="/exchanges"
            element={<Exchanges />}
          />
          <Route
            path="/swap-request/:id"
            element={<SendSwapRequest />}
          />

          <Route
            path="/sent-requests"
            element={<Exchanges />}
          />
          {/* NEW INTERACTIVE FASHION PASSPORT */}

          <Route
            path="/passport"
            element={<PassportPage />}
          />

          {/* ORIGINAL STAMP ANIMATION PREVIEW */}

          <Route
            path="/stamp-preview"
            element={<StampPreview />}
          />

        </Routes>

      </div>

      <Footer />

    </BrowserRouter>
  );
}

export default App;
