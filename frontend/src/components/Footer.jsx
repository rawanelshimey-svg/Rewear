import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "./context/LanguageContext";
import { translations } from "../assets/data/translations";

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

export default Footer;
