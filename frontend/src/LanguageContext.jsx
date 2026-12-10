import React, {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem("rewearLanguage");

    return savedLanguage === "ar" ? "ar" : "en";
  });

  const isArabic = language === "ar";

  useEffect(() => {
    localStorage.setItem("rewearLanguage", language);

    document.documentElement.lang = language;

    document.documentElement.dir = isArabic
      ? "rtl"
      : "ltr";

  }, [language, isArabic]);

  const changeLanguage = (newLanguage) => {
    if (newLanguage === "en" || newLanguage === "ar") {
      setLanguage(newLanguage);
    }
  };

  const toggleLanguage = () => {
    setLanguage((previous) =>
      previous === "en" ? "ar" : "en"
    );
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        isArabic,
        changeLanguage,
        toggleLanguage
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      "useLanguage must be used within LanguageProvider"
    );
  }

  return context;
}