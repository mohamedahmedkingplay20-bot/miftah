"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Language = "ar" | "en" | "de" | "it" | "fr" | "es";

export const SUPPORTED_LANGUAGES: {
  code: Language;
  label: string;
  nativeName: string;
}[] = [
  { code: "ar", label: "Arabic", nativeName: "العربية" },
  { code: "en", label: "English", nativeName: "English" },
  { code: "de", label: "German", nativeName: "Deutsch" },
  { code: "it", label: "Italian", nativeName: "Italiano" },
  { code: "fr", label: "French", nativeName: "Français" },
  { code: "es", label: "Spanish", nativeName: "Español" },
];

type LanguageContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  isArabic: boolean;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("ar");

  useEffect(() => {
    const saved = localStorage.getItem("miftah-language") as Language | null;
    if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
      setLanguageState(saved);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  function setLanguage(nextLang: Language) {
    setLanguageState(nextLang);
    try {
      localStorage.setItem("miftah-language", nextLang);
    } catch {}
  }

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        isArabic: language === "ar",
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
}
