import { getExecutiveSummary } from "@/app/data/demo/services/executiveService";

export default async function ExecutiveTrendSummary() {
  const executive = await getExecutiveSummary();

  const trends = [
    {
      label: "Revenue Trend",
      value: "+4.2%",
      colour: "text-green-600",
    },
    {
      label: "Demand Trend",
      value: "+3.8%",
      colour: "text-blue-600",
    },
    {
      label: "Revenue At Risk",
      value: `R${executive.revenueAtRisk}M`,
      colour: "text-amber-600",
    },
    {
      label: "Geographic Coverage",
      value: `${executive.provinces} Provinces`,
      colour: "text-indigo-600",
    },
    {
      label: "Forecast Confidence",
      value: `${executive.dataConfidence}%`,
      colour: "text-purple-600",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Executive Trend Summary
      </h2>

      <div className="space-y-4">
        {trends.map((trend) => (
          <div
            key={trend.label}
            className="flex justify-between items-center border-b border-slate-100 pb-3"
          >
            <span className="text-slate-700">
              {trend.label}
            </span>

            <span
              className={`font-bold ${trend.colour}`}
            >
              {trend.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}