export default function CustomerKPICards() {
  const kpis = [
    {
      label: "Active Customers",
      value: "865,432",
    },
    {
      label: "Residential",
      value: "72%",
    },
    {
      label: "Commercial",
      value: "18%",
    },
    {
      label: "Industrial",
      value: "10%",
    },
    {
      label: "Revenue per Customer",
      value: "R2,340",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="bg-white rounded-lg shadow border border-slate-200 p-4"
        >
          <p className="text-sm text-slate-600">
            {kpi.label}
          </p>

          <p className="text-2xl font-bold text-slate-900 mt-2">
            {kpi.value}
          </p>
        </div>
      ))}
    </div>
  );
}
