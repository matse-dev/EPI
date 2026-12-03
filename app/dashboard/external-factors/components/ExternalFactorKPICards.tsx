export default function ExternalFactorKPICards() {
  const kpis = [
    {
      label: "Inflation",
      value: "5.2%",
    },
    {
      label: "GDP Growth",
      value: "2.8%",
    },
    {
      label: "Population Growth",
      value: "1.4%",
    },
    {
      label: "Weather Risk",
      value: "Moderate",
    },
    {
      label: "Tariff Impact",
      value: "+7.8%",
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