import type {ReactNode} from "react";
import Wordmark from "../Wordmark";

type AuthLayoutProps = {
  title: string;
  children: ReactNode;
};

const AuthLayout = ({title, children}: AuthLayoutProps) => (
  <div className="flex min-h-screen items-center justify-center bg-preschoolDeep px-4 py-10 text-preschoolInk">
    <div className="w-full max-w-md rounded-3xl bg-white px-6 py-10 sm:px-10">
      <div className="mb-8 text-center">
        <Wordmark className="text-4xl sm:text-5xl"/>
        <h1 className="mt-4 text-lg font-semibold text-preschoolMuted">{title}</h1>
      </div>
      {children}
    </div>
  </div>
);

export default AuthLayout;
