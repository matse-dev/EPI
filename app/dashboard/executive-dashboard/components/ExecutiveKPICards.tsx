export default function ExecutiveKPICards() {
  const kpis = [
    { label: "Energy Delivered", value: "125 GWh" },
    { label: "Revenue At Risk", value: "R14.6M" },
    { label: "Critical Assets", value: "23" },
    { label: "High-Risk Feeders", value: "12" },
    { label: "Detected Anomalies", value: "41" },
    { label: "Data Confidence", value: "91%" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4">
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