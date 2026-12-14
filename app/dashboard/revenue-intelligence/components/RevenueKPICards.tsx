export default function RevenueKPICards() {
  const kpis = [
    {
      title: "Revenue",
      value: "R183.3M",
      color: "text-green-600",
    },
    {
      title: "Revenue at Risk",
      value: "R7.53M",
      color: "text-red-600",
    },
    {
      title: "Collection Rate",
      value: "96.4%",
      color: "text-blue-600",
    },
    {
      title: "Outstanding Debt",
      value: "R24.8M",
      color: "text-orange-600",
    },
    {
      title: "High-Risk Customers",
      value: "127",
      color: "text-red-600",
    },
    {
      title: "Recovered Revenue",
      value: "R3.2M",
      color: "text-emerald-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.title}
          className="bg-white border border-slate-200 rounded-lg shadow-sm p-4"
        >
          <div className="text-sm text-slate-500">
            {kpi.title}
          </div>

          <div className={`text-2xl font-bold mt-2 ${kpi.color}`}>
            {kpi.value}
          </div>
        </div>
      ))}
    </div>
  );
}
