# Preschool frontend

Monorepo (npm workspaces) przygotowane pod mikrofrontendy.

| Katalog | Pakiet | Zawartość |
|---|---|---|
| `apps/shell` | `@preschool/shell` | aplikacja: routing, layout, logowanie i pozostałe domeny (port 5173) |
| `apps/groups` | `@preschool/groups` | mikrofrontend Groups, ładowany przez shell w przeglądarce (port 5174) |
| `apps/messages` | `@preschool/messages` | mikrofrontend Messages: rozmowy rodziców z nauczycielami i ogłoszenia (port 5175) |
| `packages/ui` | `@preschool/ui` | wspólne komponenty: `List`, `ListPage`, `TableSearch`, `ConfirmationPopup` |
| `packages/auth` | `@preschool/auth` | `apiClient`, logowanie i token, dane użytkownika (slice) |
| `packages/i18n` | `@preschool/i18n` | język z przeglądarki (polski albo angielski), tłumaczenia i odmiana po liczbie |

Pakiety z `packages/` nie mają własnego builda: Vite kompiluje ich kod źródłowy razem z aplikacją.

Każdy mikrofrontend ma własny słownik w `src/translations.ts`. Kluczem jest tekst angielski: `t("Save")`, a z liczbą `tn(count, "{count} year old", "{count} years old")`.

Shell pobiera mikrofrontendy spod adresów `VITE_GROUPS_URL` (domyślnie `http://localhost:5174`) i `VITE_MESSAGES_URL` (domyślnie `http://localhost:5175`), ustalanych podczas builda shella.

Komendy uruchamiaj z katalogu głównego: `npm install`, `npm run dev` (shell i mikrofrontendy razem), `npm test`, `npm run lint`, `npm run build`.

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type aware lint rules:

- Configure the top-level `parserOptions` property like this:

```js
export default tseslint.config({
  languageOptions: {
    // other options...
    parserOptions: {
      project: ['./tsconfig.node.json', './tsconfig.app.json'],
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
```

- Replace `tseslint.configs.recommended` to `tseslint.configs.recommendedTypeChecked` or `tseslint.configs.strictTypeChecked`
- Optionally add `...tseslint.configs.stylisticTypeChecked`
- Install [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react) and update the config:

```js
// eslint.config.js
import react from 'eslint-plugin-react'

export default tseslint.config({
  // Set the react version
  settings: { react: { version: '18.3' } },
  plugins: {
    // Add the react plugin
    react,
  },
  rules: {
    // other rules...
    // Enable its recommended rules
    ...react.configs.recommended.rules,
    ...react.configs['jsx-runtime'].rules,
  },
})
```
