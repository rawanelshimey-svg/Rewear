import React, { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import LanguageSwitcher from "./LanguageSwitcher";
import NotificationCenter from "./NotificationCenter";
import { useLanguage } from "./context/LanguageContext";
import { translations } from "../assets/data/translations";
import NavIcon from "./NavIcon";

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

export default Navigation;
