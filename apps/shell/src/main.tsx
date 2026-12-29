import 'regenerator-runtime/runtime';
import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import {BrowserRouter} from "react-router-dom";
import store from "./store/store.ts";
import {Provider} from "react-redux";
import {language} from "@preschool/i18n";

// Czytniki ekranu czytają stronę w tym języku.
document.documentElement.lang = language;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App/>
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)
