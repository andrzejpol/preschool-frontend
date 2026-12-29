// Uruchomienie samodzielne (localhost:5175). Shell nie używa tego pliku,
// tylko ładuje MessagesApp przez Module Federation.
import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {BrowserRouter} from "react-router-dom";
import {getCurrentUser} from "@preschool/auth";
import {language} from "@preschool/i18n";
import "./standalone.css";
import MessagesApp from "./MessagesApp.tsx";

const user = getCurrentUser();

document.documentElement.lang = language;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <MessagesApp userId={user?.userId ?? ""} role={user?.userRole ?? ""} unread={{conversations: 0, announcements: 0}}
                   onUnreadChange={() => {}} subscribe={() => () => {}}/>
    </BrowserRouter>
  </StrictMode>,
);
