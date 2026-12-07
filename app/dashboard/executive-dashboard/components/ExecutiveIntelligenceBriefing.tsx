import { getExecutiveSummary } from "@/app/data/demo/services/executiveService";

export default async function ExecutiveIntelligenceBriefing() {
  const executive = await getExecutiveSummary();

  const briefings = [
    {
      category: "Revenue Intelligence",
      colour: "bg-red-100 border-red-300 text-red-700",
      description: `Revenue at risk is currently estimated at R${executive.revenueAtRisk}M.`,
    },
    {
      category: "Consumption Intelligence",
      colour: "bg-blue-100 border-blue-300 text-blue-700",
      description: `${executive.energyConsumedGWh} GWh has been consumed across the monitored footprint.`,
    },
    {
      category: "Forecast Intelligence",
      colour: "bg-amber-100 border-amber-300 text-amber-700",
      description: `Forecast confidence is currently ${executive.dataConfidence}% with an overall accuracy of ${executive.forecastAccuracy}%.`,
    },
    {
      category: "Geographic Intelligence",
      colour: "bg-green-100 border-green-300 text-green-700",
      description: `${executive.provinces} provinces and ${executive.towns} towns are represented in the monitored network.`,
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Executive Intelligence Briefing
      </h2>

      <div className="space-y-3">
        {briefings.map((item, index) => (
          <div
            key={index}
            className={`border rounded-lg p-3 ${item.colour}`}
          >
            <div className="font-semibold mb-1">
              {item.category}
            </div>

            <div className="text-sm">
              {item.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}