import { getExecutiveSummary } from "@/app/data/demo/services/executiveService";

export default async function ExecutiveSummaryPanel() {
  const executive = await getExecutiveSummary();

  const summary = [
    {
      title: "Revenue Outlook",
      description: `Revenue at risk is currently estimated at R${executive.revenueAtRisk}M.`,
    },
    {
      title: "Energy Balance",
      description: `${executive.energyDeliveredGWh} GWh delivered versus ${executive.energyConsumedGWh} GWh consumed.`,
    },
    {
      title: "Forecast Confidence",
      description: `Current forecasting confidence is ${executive.dataConfidence}% with an accuracy of ${executive.forecastAccuracy}%.`,
    },
    {
      title: "Geographic Coverage",
      description: `${executive.provinces} provinces and ${executive.towns} towns are represented in the monitored footprint.`,
    },
    {
      title: "Recommended Action",
      description: executive.recommendation,
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Executive Summary
      </h2>

      <div className="space-y-3">
        {summary.map((item, index) => (
          <div
            key={index}
            className="border-l-4 border-indigo-500 bg-slate-50 p-3"
          >
            <div className="font-semibold">
              {item.title}
            </div>

            <div className="text-sm text-slate-700">
              {item.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}