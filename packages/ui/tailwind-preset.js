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
                // Para sprawdzona pod kątem daltonizmu, tylko do wykresów.
                chartTeal: "#009C8D",
                chartOrange: "#E8963A",
                chartOlive: "#98A11A",
            },
        },
    },
}
