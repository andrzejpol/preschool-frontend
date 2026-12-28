import preset from "@preschool/ui/tailwind-preset";

/** @type {import('tailwindcss').Config} */
export default {
    presets: [preset],
    // Klasy działają tylko wewnątrz .mf-messages. Bez tego np. `.hidden` z tego
    // mikrofrontendu, wczytane później, nadpisałoby `lg:block` w menu shella.
    important: ".mf-messages",
    content: [
        "./src/**/*.{js,ts,jsx,tsx}",
        "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
    ],
}
