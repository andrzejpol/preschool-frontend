import {t} from "../../translations.ts";

const GuestPage = () => (
  <div className="m-4 rounded-2xl bg-white p-8 ring-1 ring-preschoolLine lg:m-8 lg:mt-4">
    <h1 className="text-2xl font-extrabold">{t("Your account is waiting for a role")}</h1>
    <p className="mt-2 max-w-prose text-preschoolMuted">
      {t("The preschool administrator has to confirm whether you are a parent or a teacher. Once that is done, log out and log in again to see your dashboard.")}
    </p>
  </div>
);

export default GuestPage;
