export default function KPIComparisonMatrix() {
  const kpis = [
    {
      name: "Energy Loss",
      current: "8.2%",
      target: "6.0%",
      variance: "+2.2%",
      colour: "text-red-600",
    },
    {
      name: "Revenue Risk",
      current: "R14.6M",
      target: "R8.0M",
      variance: "+R6.6M",
      colour: "text-red-600",
    },
    {
      name: "Asset Health",
      current: "81%",
      target: "90%",
      variance: "-9%",
      colour: "text-amber-600",
    },
    {
      name: "Data Quality",
      current: "92%",
      target: "95%",
      variance: "-3%",
      colour: "text-green-600",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        KPI Performance Matrix
      </h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left pb-2">KPI</th>
            <th className="text-right pb-2">Current</th>
            <th className="text-right pb-2">Target</th>
            <th className="text-right pb-2">Variance</th>
          </tr>
        </thead>

        <tbody>
          {kpis.map((kpi) => (
            <tr key={kpi.name} className="border-b">
              <td className="py-3">{kpi.name}</td>
              <td className="text-right">{kpi.current}</td>
              <td className="text-right">{kpi.target}</td>
              <td className={`text-right font-semibold ${kpi.colour}`}>
                {kpi.variance}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}