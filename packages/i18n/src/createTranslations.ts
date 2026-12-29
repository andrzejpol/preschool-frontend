import {language} from "./language.ts";

// Odmiana po liczbie: 1 dziecko, 2 dzieci, 5 dzieci. Tak samo nazywa te formy Intl.PluralRules.
export type PluralForms = { one: string; few: string; many: string };

type Params = Record<string, string | number>;

type KeysOf<Dictionary, Value> = {
  [Key in keyof Dictionary]: Dictionary[Key] extends Value ? Key : never
}[keyof Dictionary] & string;

const fill = (text: string, params: Params = {}) =>
  text.replace(/\{(\w+)}/g, (placeholder, name) => String(params[name] ?? placeholder));

// Kluczem jest tekst angielski, więc angielski nie potrzebuje słownika,
// a brak polskiego tłumaczenia zatrzymuje TypeScript.
export const createTranslations = <Dictionary extends Record<string, string | PluralForms>>(
  polish: Dictionary, currentLanguage = language,
) => {
  const t = (text: KeysOf<Dictionary, string>, params?: Params) =>
    fill(currentLanguage === "pl" ? polish[text] as string : text, params);

  // Angielskie formy podajemy w kodzie, a polskie są w słowniku pod formą mnogą.
  const tn = (count: number, one: string, other: KeysOf<Dictionary, PluralForms>, params?: Params) => {
    const forms = polish[other] as PluralForms;
    const text = currentLanguage === "pl"
      ? forms[new Intl.PluralRules("pl").select(count) as keyof PluralForms]
      : count === 1 ? one : other;
    return fill(text, {count, ...params});
  };

  return {t, tn};
};
