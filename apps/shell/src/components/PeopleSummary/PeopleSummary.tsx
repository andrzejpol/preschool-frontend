import {Link} from "react-router-dom";
import type {DashboardData} from "../Dashboard/types.ts";
import {t, tn} from "../../translations.ts";

const PeopleSummary = ({data}: { data: DashboardData }) => {
  const {children, parents, groups, teachers, withoutGroup, applications} = data;
  const totals = [
    {label: t("Children"), count: children},
    {label: t("Parents"), count: parents},
    {label: t("Groups"), count: groups},
    {label: t("Teachers"), count: teachers},
  ];
  // Sprawy, które czekają na dyrekcję.
  const tasks = [
    {count: applications, text: tn(applications ?? 0, "{count} application to review", "{count} applications to review")},
    {count: withoutGroup, text: tn(withoutGroup ?? 0, "{count} child without a group", "{count} children without a group")},
  ].filter(({count}) => count);

  return (
    <section aria-label={t("People")} className="rounded-3xl bg-white p-6 ring-1 ring-preschoolLine sm:p-8">
      <div className="grid grid-cols-2 gap-6 sm:flex sm:justify-between">
        {totals.filter(({count}) => count !== null).map(({label, count}) => (
          <div key={label}>
            <h2 className="font-semibold text-preschoolMuted">{label}</h2>
            <p className="text-4xl font-extrabold leading-tight">{count}</p>
          </div>
        ))}
      </div>
      {tasks.length > 0 && (
        <ul aria-label={t("To do")} className="mt-6 flex flex-wrap gap-3 border-t border-preschoolLine pt-5">
          {tasks.map(({text}) => (
            <li key={text}>
              <Link to="/dashboard/students"
                    className="inline-block rounded-xl bg-preschoolTint px-4 py-2 text-sm font-bold text-preschoolDeep hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep">
                {text}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default PeopleSummary;
