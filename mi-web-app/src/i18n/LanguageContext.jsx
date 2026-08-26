import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";
import { translations } from "./translations";

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("language") || "es";
  });

  const changeLanguage = (newLanguage) => {
  setLanguage(newLanguage);
  localStorage.setItem("language", newLanguage);
  document.documentElement.lang = newLanguage;

};

  useEffect(() => {
  document.documentElement.lang = language;
}, [language]);

  const t = translations[language];

  return (
    <LanguageContext.Provider
      value={{
        language,
        changeLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}