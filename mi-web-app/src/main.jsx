import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./styles/globals.css";

import App from "./App.jsx";
import { CursorProvider } from "./context/CursorContext";
import { LanguageProvider } from "./i18n/LanguageContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <LanguageProvider>
      <CursorProvider>
        <App />
      </CursorProvider>
    </LanguageProvider>
  </StrictMode>
);

