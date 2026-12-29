import {useState} from "react";
import {today} from "../../dates.ts";
import type {DashboardDay} from "../Dashboard/types.ts";

// Klocki: koło, kwadrat i łuk. Jeden klocek to jedno dziecko.
const shapes = ["rounded-full", "rounded", "rounded-b rounded-t-full"];

const styles = {
  present: "bg-preschoolSecondaryLight",
  absent: "ring-1 ring-inset ring-white/60",
  notMarked: "bg-white/20",
};

// Sam dzień jest czytany jako północ UTC, więc i nazwa musi być z UTC.
const dayName = (date: string, weekday: "long" | "short") =>
  new Date(date).toLocaleDateString("en-GB", {weekday, timeZone: "UTC"});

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
  const notMarked = total - present - absent;
  const legend = [
    {label: "Present", count: present, style: styles.present},
    {label: "Absent", count: absent, style: styles.absent},
    {label: "Not marked", count: notMarked, style: styles.notMarked},
  ];

  if (total === 0) {
    return (
      <section className="rounded-3xl bg-preschoolDeep p-6 text-white sm:p-8">
        <h2 className="font-bold">Attendance</h2>
        <p className="mt-2">There are no children in the groups yet.</p>
      </section>
    );
  }

  return (
    <section className="rounded-3xl bg-preschoolDeep p-6 text-white sm:p-8">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-10">
        <div className="shrink-0 lg:w-44" aria-live="polite">
          <h2 className="font-bold">{dayName(date, "long")}</h2>
          <p className="mt-1 font-wordmark text-8xl leading-none text-preschoolSecondaryLight">{present}</p>
          <p className="mt-3 font-semibold">of {total} {total === 1 ? "child" : "children"} present</p>
        </div>
        <div className="flex-1">
          <div role="img" aria-label={`${present} present, ${absent} absent, ${notMarked} not marked`}
               className="flex flex-wrap gap-1.5">
            {Array.from({length: total}, (_, index) => (
              <span key={index}
                    className={`h-4 w-4 transition-colors sm:h-5 sm:w-5 motion-reduce:transition-none ${shapes[index % shapes.length]} ${
                      index < present ? styles.present : index < present + absent ? styles.absent : styles.notMarked
                    }`}/>
            ))}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            {legend.map(({label, count, style}) => (
              <li key={label} className="flex items-center gap-2">
                <span className={`h-3 w-3 rounded-full ${style}`}/>{label} ({count})
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div role="group" aria-label="Day of the week" className="mt-8 grid grid-cols-5 gap-1 sm:gap-2">
        {week.map((day, index) => {
          const isMarked = day.present + day.absent > 0;
          const percent = Math.round(day.present / total * 100);
          const isSelected = index === selected;

          return (
            <button key={day.date} type="button" aria-pressed={isSelected}
                    aria-label={`${dayName(day.date, "long")}, ${isMarked ? `${percent}% present` : "not marked"}`}
                    onClick={() => setSelected(index)}
                    className={`rounded-xl px-1 py-2.5 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-4 sm:text-left ${
                      isSelected ? "bg-white text-preschoolInk" : "hover:bg-white/10"
                    }`}>
              <span className="block text-sm font-semibold">{dayName(day.date, "short")}</span>
              <span className="block text-base font-extrabold leading-tight sm:text-xl">{isMarked ? `${percent}%` : "–"}</span>
            </button>
          );
        })}
      </div>
    </section>
  )
};

export default AttendanceChart;
