// Nazwa aplikacji zamiast logo. Rozmiar ustawia się klasą tekstu, np. "text-3xl".
const Wordmark = ({className = ""}: { className?: string }) => (
  <span className={`inline-flex items-center gap-[0.2em] whitespace-nowrap font-wordmark leading-none text-preschoolDeep ${className}`}>
    Preschool{" "}
    <span className="-rotate-6 rounded-[0.35em] bg-preschoolSecondaryLight px-[0.35em] pb-[0.25em] pt-[0.2em] text-[0.6em] text-preschoolInk">
      app
    </span>
  </span>
);

export default Wordmark;
