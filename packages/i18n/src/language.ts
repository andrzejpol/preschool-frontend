const locales = {en: "en-GB", pl: "pl-PL"};

export type Language = keyof typeof locales;

// Lista z przeglądarki jest ułożona od najbardziej lubianego języka, np. ["de", "pl-PL", "en"].
export const chooseLanguage = (preferred: readonly string[]): Language =>
  preferred.map((code) => code.toLowerCase().split("-")[0])
    .find((code): code is Language => code in locales) ?? "en";

// Ustalany raz, przy starcie. Każdy mikrofrontend sprawdza to sam i zawsze wychodzi mu to samo.
export const language = chooseLanguage(navigator.languages);

// Dla dat i rozpoznawania mowy.
export const locale = locales[language];
