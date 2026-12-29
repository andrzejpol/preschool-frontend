import {chooseLanguage, createTranslations} from "../index.ts";

const dictionary = {
  "Hello, {name}": "Cześć, {name}",
  "{count} children": {one: "{count} dziecko", few: "{count} dzieci", many: "{count} dzieci"},
  "{count} years": {one: "{count} rok", few: "{count} lata", many: "{count} lat"},
};

describe("i18n", () => {
  it.each([
    [["pl-PL", "en"], "pl"],
    [["pl"], "pl"],
    [["en-US", "pl"], "en"],
    [["de-DE", "pl", "en"], "pl"],
    [["de", "fr"], "en"],
    [[], "en"],
  ])("for browser languages %j chooses %s", (preferred, expected) => {
    expect(chooseLanguage(preferred)).toBe(expected);
  });

  it("translates and fills in the values", () => {
    expect(createTranslations(dictionary, "pl").t("Hello, {name}", {name: "Ola"})).toBe("Cześć, Ola");
    expect(createTranslations(dictionary, "en").t("Hello, {name}", {name: "Ola"})).toBe("Hello, Ola");
  });

  it("chooses the form for the number", () => {
    const years = (language: "pl" | "en") => [1, 3, 5, 12, 22]
      .map((count) => createTranslations(dictionary, language).tn(count, "{count} year", "{count} years"));
    expect(years("pl")).toEqual(["1 rok", "3 lata", "5 lat", "12 lat", "22 lata"]);
    expect(years("en")).toEqual(["1 year", "3 years", "5 years", "12 years", "22 years"]);
  });
});
