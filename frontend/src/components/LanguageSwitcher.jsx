import React from "react";
import { useLanguage } from "./context/LanguageContext";

function LanguageSwitcher() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <button
      type="button"
      className="language-switcher"
      onClick={toggleLanguage}
      aria-label={
        language === "en"
          ? "Switch to Arabic"
          : "التبديل إلى الإنجليزية"
      }
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <ellipse cx="12" cy="12" rx="4" ry="10" />
        <path d="M2 12 H22" />
        <path d="M4 6 H20" />
        <path d="M4 18 H20" />
      </svg>

      <span
        lang={language === "en" ? "ar" : "en"}
        dir={language === "en" ? "rtl" : "ltr"}
      >
        {language === "en" ? "العربية" : "English"}
      </span>
    </button>
  );
}

export default LanguageSwitcher;