/** Wspólny motyw: używa go shell i każdy mikrofrontend. */
export default {
    theme: {
        extend: {
            keyframes: {
                appear: {from: {opacity: "0"}, to: {opacity: "1"}},
            },
            animation: {
                appear: "appear 150ms ease-out 200ms both",
            },
            backgroundImage: {
                chevron: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='%235B7370' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m2 4 4 4 4-4'/%3E%3C/svg%3E\")",
            },
            colors: {
                preschoolPrimary: "#00B7A6",
                preschoolPrimaryLight: "#1CF6E2",
                preschoolSecondary: "#B7C12D",
                preschoolSecondaryLight: "#E7EF78",
                // Ciemniejszy turkus: biały tekst na nim i on na białym są czytelne.
                preschoolDeep: "#00776C",
                preschoolTint: "#E0F5F2",
                preschoolInk: "#17332F",
                preschoolMuted: "#5B7370",
                preschoolLine: "#DCE8E5",
                preschoolMist: "#F2F7F5",
                preschoolDanger: "#B93A20",
                preschoolDangerTint: "#FDEDE8",
            },
        },
    },
}
