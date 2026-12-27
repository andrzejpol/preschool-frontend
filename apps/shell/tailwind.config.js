import preset from "@preschool/ui/tailwind-preset";

/** @type {import('tailwindcss').Config} */
export default {
    presets: [preset],
    theme: {
        extend: {
            fontFamily: {
                wordmark: ['"Bagel Fat One"', "system-ui", "sans-serif"],
            },
        },
    },
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
    ],
}
