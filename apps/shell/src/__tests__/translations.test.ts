import type {PluralForms} from "@preschool/i18n";

type Dictionary = Record<string, string | PluralForms>;

// Słowniki wszystkich mikrofrontendów i pakietów, także tych, które dopiero powstaną.
const modules = import.meta.glob<{ polish: Dictionary }>("../../../../{apps,packages}/*/src/translations.ts", {eager: true});

const placeholders = (text: string): string[] => text.match(/\{\w+}/g) ?? [];

describe("Polish dictionaries", () => {
  it("finds the dictionaries", () => {
    expect(Object.keys(modules).length).toBeGreaterThanOrEqual(4);
  });

  it.each(Object.entries(modules))("%s uses only the values given in the code", (_path, {polish}) => {
    const wrong = Object.entries(polish).filter(([english, translation]) => {
      const texts = typeof translation === "string" ? [translation] : Object.values(translation);
      return texts.some((text) => !text.trim() || placeholders(text).some((name) => !placeholders(english).includes(name)));
    });
    expect(wrong).toEqual([]);
  });
});
