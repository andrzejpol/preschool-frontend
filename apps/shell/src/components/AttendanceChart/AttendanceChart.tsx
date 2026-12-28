import {useState} from "react";
import {childrenTotal, week} from "../Dashboard/sampleData.ts";

// Klocki: koło, kwadrat i łuk. Jeden klocek to jedno dziecko.
const shapes = ["rounded-full", "rounded", "rounded-b rounded-t-full"];

// W weekend pokazujemy piątek.
const todayIndex = () => {
  const day = new Date().getDay();
  return day >= 1 && day <= 5 ? day - 1 : 4;
};

const AttendanceChart = () => {
  const [selected, setSelected] = useState(todayIndex);
  const {name, present} = week[selected];
  const absent = childrenTotal - present;

  return (
    <section className="rounded-3xl bg-preschoolDeep p-6 text-white sm:p-8">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-10">
        <div className="shrink-0 lg:w-44" aria-live="polite">
          <h2 className="font-bold">{name}</h2>
          <p className="mt-1 font-wordmark text-8xl leading-none text-preschoolSecondaryLight">{present}</p>
          <p className="mt-3 font-semibold">of {childrenTotal} children present</p>
        </div>
        <div className="flex-1">
          <div role="img" aria-label={`${present} children present, ${absent} absent`} className="flex flex-wrap gap-1.5">
            {Array.from({length: childrenTotal}, (_, index) => (
              <span key={index}
                    className={`h-4 w-4 transition-colors sm:h-5 sm:w-5 motion-reduce:transition-none ${shapes[index % shapes.length]} ${
                      index < present ? "bg-preschoolSecondaryLight" : "ring-1 ring-inset ring-white/60"
                    }`}/>
            ))}
          </div>
          <ul className="mt-4 flex gap-5 text-sm font-semibold">
            <li className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-preschoolSecondaryLight"/>Present
            </li>
            <li className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full ring-1 ring-inset ring-white/60"/>Absent ({absent})
            </li>
          </ul>
        </div>
      </div>
      <div role="group" aria-label="Day of the week" className="mt-8 grid grid-cols-5 gap-1 sm:gap-2">
        {week.map((day, index) => {
          const percent = Math.round(day.present / childrenTotal * 100);
          const isSelected = index === selected;

          return (
            <button key={day.name} type="button" aria-pressed={isSelected}
                    aria-label={`${day.name}, ${percent}% present`}
                    onClick={() => setSelected(index)}
                    className={`rounded-xl px-1 py-2.5 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-4 sm:text-left ${
                      isSelected ? "bg-white text-preschoolInk" : "hover:bg-white/10"
                    }`}>
              <span className="block text-sm font-semibold">{day.short}</span>
              <span className="block text-base font-extrabold leading-tight sm:text-xl">{percent}%</span>
            </button>
          );
        })}
      </div>
    </section>
  )
};

export default AttendanceChart;
