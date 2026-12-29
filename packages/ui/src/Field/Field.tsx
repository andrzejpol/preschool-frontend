import type {ReactNode} from "react";

export const inputClass = "w-full rounded-xl bg-white px-3 py-2.5 text-sm text-preschoolInk ring-1 ring-inset ring-preschoolLine placeholder:text-preschoolMuted hover:ring-preschoolPrimary focus:outline-none focus:ring-2 focus:ring-preschoolDeep";

// Własna strzałka: systemowa przykleja się do prawej krawędzi i nie da się jej odsunąć.
export const selectClass = `${inputClass} appearance-none bg-chevron bg-[length:0.75rem] bg-[position:right_0.875rem_center] bg-no-repeat pr-9`;

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
};

const Field = ({id, label, error, className = "", children}: FieldProps) => (
  <div className={className}>
    <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-preschoolInk">{label}</label>
    {children}
    {error && <p className="mt-1.5 text-sm text-preschoolDanger">{error}</p>}
  </div>
);

export default Field;
