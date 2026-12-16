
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
import EditProfile from "./EditProfile";
import Clothing from "./Clothing";
import StampPreview from "./StampPreview";
import Exchanges from "./Exchanges";
import LanguageSwitcher from "./LanguageSwitcher";
import PassportCover from "./PassportCover";
import PassportBook from "./PassportBook";

import { useLanguage } from "./LanguageContext";
import { translations } from "./translations";
import Wishlist from "./Wishlist";

import "./App.css";
import "./ExperienceLayout.css";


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
    heart: (
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z" />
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

  let accountName = t.profile;

  if (loggedIn) {
    try {
      const account = JSON.parse(
        localStorage.getItem("user") || "null"
      );

      const fullName = account?.name || account?.fullName;

      if (typeof fullName === "string" && fullName.trim()) {
        accountName = fullName.trim().split(/\s+/)[0];
      }
    } catch {
      accountName = t.profile;
    }
  }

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
  to: "/wishlist",
  label: isArabic ? "المفضلة" : "My Wishlist",
  icon: "heart"
},
    {
      to: "/exchanges",
      label: t.exchanges,
      icon: "swap"
    },
    {
      to: "/passport",
      label: t.myPassport || t.passport,
      icon: "passport"
    },
    {
      to: "/profile",
      label: t.profile,
      icon: "profile"
    }
  ];

  return (
    <>
      <header className="rewear-header">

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

        <nav className="desktop-navigation">

          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
            >
              {item.label}
            </NavLink>
          ))}

        </nav>

        <div className="header-actions">

          <Link
            to={loggedIn ? "/profile" : "/login"}
            className="desktop-login"
          >
            {loggedIn ? accountName : t.login}
          </Link>

          <LanguageSwitcher />

        </div>

      </header>

      {menuOpen && (
        <nav
          id="mobile-menu"
          className="mobile-menu-panel"
        >

          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setMenuOpen(false)}
            >
              <NavIcon name={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}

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
  const t = translations[language];
  const isArabic = language === "ar";

  const navigate = useNavigate();

  const openPassport = () => {
    navigate("/passport");
  };

  return (
    <main className="rewear-home">

      {/* HERO SECTION */}

      <section className="home-hero">

        <div className="hero-content">

          <p className="editorial-eyebrow">
            {isArabic
              ? "عالم جديد من الأزياء المستدامة"
              : "THE NEW ERA OF CIRCULAR FASHION"}
          </p>

          <h1 className="hero-title">

            {isArabic ? (
              <>
                <span className="hero-first-line">
                  لكل قطعة
                </span>

                <em>
                  رحلة<span className="hero-period">.</span>
                </em>
              </>
            ) : (
              <>
                <span className="hero-first-line">
                  Every Piece
                </span>

                <em>
                  Has a Journey<span className="hero-period">.</span>
                </em>
              </>
            )}

          </h1>

          <p className="hero-description">
            {isArabic
              ? "اكتشف أزياء جديدة، وشارك خزانة ملابسك، وامنح كل قطعة فرصة لبدء قصة جديدة."
              : "Discover new styles, exchange your wardrobe and give every garment the chance to begin another story."}
          </p>

          <div className="hero-actions">

            <Link
              to="/clothing"
              className="editorial-button primary"
            >
              {isArabic
                ? "ابدأ رحلتك"
                : "Start your journey"}

              <NavIcon name="arrow" />

            </Link>

          </div>

          <div className="hero-edition">

            <span>01</span>

            <p>
              {isArabic
                ? "الفصل الأول — مصر"
                : "CHAPTER 01 — EGYPT"}
            </p>

          </div>

        </div>

        <div className="hero-visual">

          <div className="editorial-image-placeholder">

            <span className="visual-edition">
              REWEAR / VOL. 01
            </span>

            <div className="visual-monogram">
              R.
            </div>

            <span className="visual-caption">
              {isArabic
                ? "لكل قطعة رحلة."
                : "EVERY PIECE HAS A JOURNEY."}
            </span>

          </div>

        </div>

      </section>


      {/* DISCOVERY STRIP */}

      <section className="journey-strip">

        <div>

          <strong>27</strong>

          <span>
            {isArabic
              ? "محافظة مصرية"
              : "Egyptian Governorates"}
          </span>

        </div>

        <div>

          <strong>35</strong>

          <span>
            {isArabic
              ? "ختماً قابلاً للجمع"
              : "Collectible Stamps"}
          </span>

        </div>

        <div>

          <strong>∞</strong>

          <span>
            {isArabic
              ? "قصص بلا حدود"
              : "Endless Stories"}
          </span>

        </div>

      </section>


      {/* REWEAR EXPERIENCE */}

      <section
        id="rewear-experience"
        className="home-experiences"
        style={{ scrollMarginTop: "90px" }}
      >

        <p className="editorial-eyebrow">
          {isArabic
            ? "اكتشف عالم ريوير"
            : "THE REWEAR EXPERIENCE"}
        </p>

        <h2>
          {isArabic
            ? "اكتشف فصلك القادم."
            : "Discover your next chapter."}
        </h2>

        <div className="experience-grid experience-layout">

          {/* 01 AND 02 — COMPACT CARDS */}

          <div className="experience-card-stack">

            {/* MY WARDROBE */}

            <Link
              to="/clothing"
              className="experience-card wardrobe-card"
            >

              <span className="experience-number">
                01
              </span>

              <NavIcon name="wardrobe" />

              <h3>{t.wardrobe}</h3>

              <p>
                {isArabic
                  ? "اكتشف قطعاً جديدة وأعد ابتكار أسلوبك."
                  : "Discover new pieces and reinvent your personal style."}
              </p>

              <span className="experience-link">

                {t.explore}

                <NavIcon name="arrow" />

              </span>

            </Link>


            {/* MY EXCHANGES */}

            <Link
              to="/exchanges"
              className="experience-card exchange-card-home"
            >

              <span className="experience-number">
                02
              </span>

              <NavIcon name="swap" />

              <h3>{t.exchanges}</h3>

              <p>
                {isArabic
                  ? "امنح ملابسك حياة جديدة من خلال التبادل."
                  : "Give your clothes a new life through meaningful exchanges."}
              </p>

              <span className="experience-link">

                {isArabic
                  ? "ابدأ التبادل"
                  : "Start swapping"}

                <NavIcon name="arrow" />

              </span>

            </Link>

          </div>


          {/* 03 — FLOATING FASHION PASSPORT */}

          <div className="experience-passport-feature">

            <span
              className="experience-passport-number"
              aria-hidden="true"
            >
              03
            </span>

            <PassportCover onOpen={openPassport} />

            <div className="experience-passport-caption">

              <h3>
                {isArabic
                  ? "جواز سفر الموضة"
                  : "Fashion Passport"}
              </h3>

              <p>
                {isArabic
                  ? "٣٥ وجهة. قصص بلا حدود."
                  : "35 destinations. Endless stories."}
              </p>

              <span className="passport-action-hint">
                {isArabic
                  ? "اضغط على جواز السفر لفتحه"
                  : "Tap the passport to open"}
              </span>

            </div>

          </div>

        </div>

      </section>


      {/* JOIN REWEAR */}

      <section className="home-join">

        <p className="editorial-eyebrow">
          REWEAR
        </p>

        <h2>{t.brandStatement}</h2>

        <p>
          {isArabic
            ? "انضم إلى مجتمع يمنح الموضة حياة جديدة."
            : "Join a community giving fashion a second life."}
        </p>

        <Link
          to={localStorage.getItem("token")
            ? "/profile"
            : "/register"}
          className="editorial-button primary"
        >
          {localStorage.getItem("token")
            ? t.profile
            : t.createAccount}
        </Link>

      </section>

    </main>
  );
}


// ==========================================
// INTERACTIVE PERSONAL PASSPORT
// ==========================================

function PassportPage() {
  const navigate = useNavigate();

  const closePassport = () => {
    navigate("/#rewear-experience");
  };

  return (
    <PassportBook onClose={closePassport} />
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
        "http://localhost:3000/api/auth/register",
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
            "http://localhost:3000/api/auth/login",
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
        "http://localhost:3000/api/auth/login",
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

          <Route
            path="/edit-profile"
            element={<EditProfile />}
          />

          <Route
            path="/clothing"
            element={<Clothing />}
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
