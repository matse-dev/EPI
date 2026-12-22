import { getExecutiveSummary } from "@/app/data/demo/services/executiveService";

export default async function ExecutiveSummaryPanel() {
  const executive = await getExecutiveSummary();

  const summary = [
    {
      title: "Revenue Performance",
      description: `Recorded revenue totals R${executive.revenueMillion}M, with R${executive.outstandingMillion}M outstanding.`,
    },
    {
      title: "Energy Performance",
      description: `${executive.energyDeliveredGWh} GWh was delivered across valid delivery readings. Matched consumption totals ${executive.energyConsumedGWh} GWh.`,
    },
    {
      title: "Energy Balance Coverage",
      description: `${executive.energyBalanceCoverage.toFixed(
        2
      )}% of delivered energy is included in matched feeder-level balance calculations.`,
    },
    {
      title: "Forecast Intelligence",
      description: `Forecast confidence is ${executive.dataConfidence}%. The current forecast confidence-score average is ${executive.forecastAccuracy}%.`,
    },
    {
      title: "Geographic Coverage",
      description: `${executive.provinces} provinces and ${executive.towns} towns are represented in the monitored footprint.`,
    },
    {
      title: "Forecast Recommendation",
      description: executive.recommendation,
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Executive Summary
      </h2>

      <div className="space-y-3">
        {summary.map((item) => (
          <div
            key={item.title}
            className="border-l-4 border-indigo-500 bg-slate-50 p-3"
          >
            <div className="font-semibold text-slate-900">
              {item.title}
            </div>

            <div className="text-sm text-slate-700 mt-1">
              {item.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}