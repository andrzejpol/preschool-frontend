import {children, childrenTotal, parentsTotal, teachersTotal} from "../Dashboard/sampleData.ts";

const split = [
  {label: "boys", count: children.boys, color: "bg-chartTeal"},
  {label: "girls", count: children.girls, color: "bg-chartOlive"},
];

const Total = ({label, count}: { label: string; count: number }) => (
  <div>
    <h2 className="font-semibold text-preschoolMuted">{label}</h2>
    <p className="text-4xl font-extrabold leading-tight">{count}</p>
  </div>
);

const PeopleSummary = () => (
  <section aria-label="People"
           className="grid grid-cols-2 gap-6 rounded-3xl bg-white p-6 ring-1 ring-preschoolLine sm:p-8 md:grid-cols-[2fr_1fr_1fr] md:gap-12">
    <div className="col-span-2 flex items-center gap-8 md:col-span-1">
      <Total label="Children" count={childrenTotal}/>
      <div className="max-w-xs flex-1">
        <div className="flex gap-0.5" aria-hidden="true">
          {split.map(({label, count, color}) => (
            <span key={label} style={{flexGrow: count}} className={`h-3 basis-0 rounded ${color}`}/>
          ))}
        </div>
        <ul className="mt-2 flex justify-between text-sm text-preschoolMuted">
          {split.map(({label, count, color}) => (
            <li key={label} className="flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-sm ${color}`}/>{count} {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
    <Total label="Parents" count={parentsTotal}/>
    <Total label="Teachers" count={teachersTotal}/>
  </section>
);

export default PeopleSummary;
