const data = [
  {name: 'Mon', present: 34, absent: 20},
  {name: 'Tue', present: 34, absent: 12},
  {name: 'Wed', present: 43, absent: 23},
  {name: 'Thu', present: 34, absent: 12},
  {name: 'Fri', present: 43, absent: 25},
];

const series = [
  {key: 'present', label: 'Present', color: 'bg-chartTeal'},
  {key: 'absent', label: 'Absent', color: 'bg-chartOrange'},
] as const;

const max = Math.max(...data.flatMap((day) => [day.present, day.absent]));

const AttendanceChart = () => {

  return (
    <section className="rounded-2xl bg-white p-6 ring-1 ring-preschoolLine">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold">Attendance</h2>
        <ul className="flex gap-5 text-sm text-preschoolMuted">
          {series.map(({key, label, color}) => (
            <li key={key} className="flex items-center gap-2">
              <span className={`h-3 w-3 rounded-sm ${color}`}/>
              {label}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6 grid grid-cols-5">
        {data.map((day) => (
          <div key={day.name} tabIndex={0}
               aria-label={`${day.name}: ${day.present} present, ${day.absent} absent`}
               className="group relative rounded-xl pt-6 outline-none hover:bg-preschoolMist focus-visible:bg-preschoolMist">
            <p aria-hidden="true"
               className="pointer-events-none absolute -top-3 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-preschoolInk px-2.5 py-1.5 text-xs font-bold text-white group-hover:block group-focus-visible:block">
              {Math.round(day.present / (day.present + day.absent) * 100)}% present
            </p>
            <div className="flex h-48 items-end justify-center gap-0.5 border-b border-preschoolLine">
              {series.map(({key, color}) => (
                <div key={key} className="flex h-full w-4 flex-col sm:w-6 justify-end text-center">
                  <span className="mb-1 text-xs font-bold">{day[key]}</span>
                  <div className={`rounded-t ${color}`} style={{height: `${day[key] / max * 85}%`}}/>
                </div>
              ))}
            </div>
            <p className="py-2 text-center text-sm text-preschoolMuted">{day.name}</p>
          </div>
        ))}
      </div>
    </section>
  )
};

export default AttendanceChart;
