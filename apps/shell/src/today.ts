// Dzisiejsza data jako RRRR-MM-DD: taki format mają <input type="date"> i backend.
export const today = () => new Date().toLocaleDateString("en-CA");
