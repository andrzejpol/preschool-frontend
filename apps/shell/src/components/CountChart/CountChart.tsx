const data = [
  {name: 'Boys', count: 53, color: "bg-chartTeal"},
  {name: 'Girls', count: 50, color: "bg-chartOlive"},
];

const total = data.reduce((sum, item) => sum + item.count, 0);

const CountChart = () => {

  return (
    <section className="rounded-2xl bg-white p-6 ring-1 ring-preschoolLine">
      <h2 className="text-lg font-extrabold">Students</h2>
      <p className="text-sm text-preschoolMuted">{total} in total</p>
      <div className="mt-5 flex gap-0.5" aria-hidden="true">
        {data.map((item) => (
          <div key={item.name} title={`${item.name}: ${item.count}`} style={{flexGrow: item.count}}
               className={`h-7 basis-0 rounded ${item.color}`}/>
        ))}
      </div>
      <ul className="mt-4 flex gap-10">
        {data.map((item) => (
          <li key={item.name} className="flex items-start gap-2.5">
            <span className={`mt-1.5 h-3 w-3 rounded-sm ${item.color}`}/>
            <div>
              <p className="text-xl font-extrabold leading-tight">{item.count}</p>
              <p className="text-sm text-preschoolMuted">{item.name} ({Math.round(item.count / total * 100)}%)</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
};

export default CountChart;
