import {useState} from "react";
import {locale} from "@preschool/i18n";
import {today} from "../../dates.ts";
import type {DashboardDay} from "../Dashboard/types.ts";
import {t, tn} from "../../translations.ts";

const colors = {
  present: "bg-preschoolDeep",
  absent: "bg-preschoolSecondary",
  notMarked: "bg-preschoolLine",
};

// Sam dzień jest czytany jako północ UTC, więc i nazwa musi być z UTC.
const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(date).toLocaleDateString(locale, {...options, timeZone: "UTC"});

type AttendanceChartProps = {
  // Dzieci w grupach.
  total: number;
  week: DashboardDay[];
};

const AttendanceChart = ({total, week}: AttendanceChartProps) => {
  // W weekend pokazujemy piątek.
  const [selected, setSelected] = useState(() => {
    const index = week.findIndex(({date}) => date === today());
    return index === -1 ? week.length - 1 : index;
  });
  const {date, present, absent} = week[selected];
  const legend = [
    {label: t("Present"), count: present, color: colors.present},
    {label: t("Absent"), count: absent, color: colors.absent},
    {label: t("Not marked"), count: total - present - absent, color: colors.notMarked},
  ];

  return (
    <section aria-labelledby="attendance-title" className="rounded-3xl bg-white p-6 ring-1 ring-preschoolLine sm:p-8">
      <h2 id="attendance-title" className="text-lg font-extrabold">{t("Attendance")}</h2>
      {total === 0 && <p className="mt-2 text-preschoolMuted">{t("There are no children in the groups yet.")}</p>}
      {total > 0 && (
        <div className="mt-4 flex flex-col gap-8 md:flex-row md:items-end md:gap-12">
          <div className="shrink-0 md:w-48" aria-live="polite">
            <h3 className="text-sm font-semibold first-letter:uppercase text-preschoolMuted">
              {formatDate(date, {weekday: "long"})}, {formatDate(date, {day: "numeric", month: "long"})}
            </h3>
            <p className="mt-1 text-5xl font-extrabold leading-tight">{present}</p>
            <p className="font-semibold">{tn(total, "of {count} child present", "of {count} children present")}</p>
            <ul className="mt-5 flex flex-col gap-2 text-sm">
              {legend.map(({label, count, color}) => (
                <li key={label} className="flex items-center gap-2.5">
                  <span className={`h-3 w-3 rounded ${color}`}/>
                  <span className="text-preschoolMuted">{label}</span>
                  <span className="ml-auto font-bold tabular-nums">{count}</span>
                </li>
              ))}
            </ul>
          </div>
          <div role="group" aria-label={t("Day of the week")} className="grid flex-1 grid-cols-5 gap-1 sm:gap-2">
            {week.map((day, index) => {
              const isMarked = day.present + day.absent > 0;
              const percent = Math.round(day.present / total * 100);
              const isSelected = index === selected;
              // Wysokość słupka to wszystkie dzieci, więc dni łatwo porównać.
              const parts = [
                {count: total - day.present - day.absent, color: colors.notMarked},
                {count: day.absent, color: colors.absent},
                {count: day.present, color: colors.present},
              ];

              return (
                <button key={day.date} type="button" aria-pressed={isSelected}
                        aria-label={`${formatDate(day.date, {weekday: "long"})}, ${isMarked ? t("{percent}% present", {percent}) : t("not marked")}`}
                        onClick={() => setSelected(index)}
                        className={`flex flex-col items-center rounded-2xl px-1 py-3 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep ${
                          isSelected ? "bg-preschoolTint text-preschoolDeep" : "hover:bg-preschoolMist"
                        }`}>
                  <span className="font-bold tabular-nums">{isMarked ? `${percent}%` : "–"}</span>
                  <span className="my-2 flex h-36 w-8 flex-col gap-0.5 overflow-hidden rounded-lg sm:w-10">
                    {parts.filter(({count}) => count > 0).map(({count, color}) => (
                      <span key={color} style={{flexGrow: count}} className={`basis-0 ${color}`}/>
                    ))}
                  </span>
                  <span className={isSelected ? "font-bold" : "font-semibold text-preschoolMuted"}>
                    {formatDate(day.date, {weekday: "short"})}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};

export default AttendanceChart;
