import {t} from "../../translations.ts";

const NotFoundPage = () => {

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-preschoolDeep px-6 text-center text-white">
      <h1 className="text-8xl font-black text-preschoolSecondaryLight">404</h1>
      <p className="mt-4 text-xl font-semibold">{t("Oops! The page you're looking for doesn't exist.")}</p>
      <a href="/dashboard"
         className="mt-8 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-preschoolDeep hover:bg-preschoolSecondaryLight">
        {t("Go to the dashboard")}
      </a>
    </div>
  )
};

export default NotFoundPage;
