const pageClass = "h-9 min-w-9 items-center justify-center rounded-xl px-2 hover:bg-preschoolMist";
const stepClass = "rounded-xl px-3 py-2 font-bold text-preschoolInk ring-1 ring-inset ring-preschoolLine hover:bg-preschoolMist";

const Pagination = () => {

  return (
    <div className="flex items-center justify-between border-t border-preschoolLine px-3 py-3.5 text-sm sm:px-5 text-preschoolMuted">
      <button type="button" className={stepClass}>Prev</button>
      <div className="flex items-center gap-1">
        <button type="button" aria-current="page"
                className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-preschoolTint px-2 font-extrabold text-preschoolDeep">1
        </button>
        <button type="button" className={`${pageClass} flex`}>2</button>
        <button type="button" className={`${pageClass} hidden sm:flex`}>3</button>
        ...
        <button type="button" className={`${pageClass} flex`}>10</button>
      </div>
      <button type="button" className={stepClass}>Next</button>
    </div>
  )
};

export default Pagination;
