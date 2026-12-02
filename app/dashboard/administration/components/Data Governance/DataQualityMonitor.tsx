export default function DataQualityMonitor() {
  const qualityMetrics = [
    {
      metric: "Completeness",
      value: "98%",
      colour: "text-green-600",
    },
    {
      metric: "Duplicate Records",
      value: "0.8%",
      colour: "text-amber-600",
    },
    {
      metric: "Missing Values",
      value: "1.5%",
      colour: "text-green-600",
    },
    {
      metric: "Validation Errors",
      value: "0.3%",
      colour: "text-green-600",
    },
    {
      metric: "Field Mapping",
      value: "95%",
      colour: "text-green-600",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Data Quality Monitor
      </h2>

      <div className="space-y-4">
        {qualityMetrics.map((item) => (
          <div
            key={item.metric}
            className="flex justify-between items-center border-b pb-2"
          >
            <span className="font-medium text-slate-700">
              {item.metric}
            </span>

            <span className={`font-bold ${item.colour}`}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}