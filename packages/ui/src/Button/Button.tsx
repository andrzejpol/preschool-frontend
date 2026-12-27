import type {ButtonHTMLAttributes} from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
};

const variants = {
  primary: "bg-preschoolDeep text-white hover:bg-preschoolInk",
  secondary: "bg-white text-preschoolInk ring-1 ring-inset ring-preschoolLine hover:bg-preschoolMist",
  danger: "bg-preschoolDanger text-white hover:brightness-90",
};

const Button = ({variant = "primary", type = "button", className = "", ...props}: ButtonProps) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-preschoolDeep ${variants[variant]} ${className}`}
    {...props}
  />
);

export default Button;
