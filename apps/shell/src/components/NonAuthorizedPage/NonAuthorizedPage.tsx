import {t} from "../../translations.ts";

const NotAuthorizedPage = () => {
  return (
    <div className="m-4 rounded-2xl bg-white p-8 ring-1 ring-preschoolLine lg:m-8 lg:mt-4">
      <h1 className="text-2xl font-extrabold">{t("403 - Not Authorized")}</h1>
      <p className="mt-2 text-preschoolMuted">{t("You do not have permission to access this page.")}</p>
    </div>
  );
};

export default NotAuthorizedPage;
