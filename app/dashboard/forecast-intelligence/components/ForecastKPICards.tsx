export default function ForecastKPICards() {
  const kpis = [
    { label: "Forecast Accuracy", value: "94%" },
    { label: "Forecast Confidence", value: "91%" },
    { label: "Demand Growth", value: "+4.8%" },
    { label: "Revenue Projection", value: "R214M" },
    { label: "Forecast Variance", value: "2.1%" },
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