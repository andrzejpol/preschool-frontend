const Spinner = ({label}: { label: string }) => (
  <div role="status" className="flex animate-appear flex-col items-center justify-center gap-3 px-5 py-14 text-sm font-semibold text-preschoolMuted">
    <span aria-hidden="true"
          className="h-10 w-10 animate-spin rounded-full border-4 border-preschoolTint border-t-preschoolDeep motion-reduce:animate-none"/>
    {label}
  </div>
);

export default Spinner;
