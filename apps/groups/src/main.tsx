// Uruchomienie samodzielne (localhost:5174). Shell nie używa tego pliku,
// tylko ładuje GroupsApp przez Module Federation.
import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {BrowserRouter} from "react-router-dom";
import {language} from "@preschool/i18n";
import "./standalone.css";
import GroupsApp from "./GroupsApp.tsx";

document.documentElement.lang = language;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <GroupsApp role="Admin"/>
    </BrowserRouter>
  </StrictMode>,
);
