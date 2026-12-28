// Uruchomienie samodzielne (localhost:5175). Shell nie używa tego pliku,
// tylko ładuje MessagesApp przez Module Federation.
import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {BrowserRouter} from "react-router-dom";
import {getCurrentUser} from "@preschool/auth";
import "./standalone.css";
import MessagesApp from "./MessagesApp.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <MessagesApp userId={getCurrentUser()?.userId ?? ""} onUnreadChange={() => {}}/>
    </BrowserRouter>
  </StrictMode>,
);
