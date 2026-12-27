// Uruchomienie samodzielne (localhost:5174). Shell nie używa tego pliku,
// tylko ładuje GroupsApp przez Module Federation.
import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {BrowserRouter} from "react-router-dom";
import "./standalone.css";
import GroupsApp from "./GroupsApp.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <GroupsApp role="admin"/>
    </BrowserRouter>
  </StrictMode>,
);
