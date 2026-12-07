import { getEnergyBalance } from "@/app/data/demo/loaders/energyBalanceService";

export default async function EnergyBalanceIntelligenceBriefing() {
  const balance = await getEnergyBalance();

  const insights = [
    {
      title: "Energy Delivered",
      description: `${Math.round(
        balance.deliveredKwh
      ).toLocaleString()} kWh was delivered into the network during the reporting period.`,
    },
    {
      title: "Energy Consumed",
      description: `${Math.round(
        balance.consumedKwh
      ).toLocaleString()} kWh was recorded as billed consumption across connected customers.`,
    },
    {
      title: "Energy Variance",
      description: `${Math.round(
        balance.varianceKwh
      ).toLocaleString()} kWh remains unaccounted for between delivered and consumed energy.`,
    },
    {
      title: "Loss Percentage",
      description: `Current network losses are operating at ${balance.lossPercent.toFixed(
        2
      )}% of delivered energy.`,
    },
    {
      title: "Recommended Action",
      description:
        "Focus investigations on high-loss feeders and substations contributing most to variance.",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Energy Balance Intelligence Briefing
      </h2>

      <div className="space-y-3">
        {insights.map((item, index) => (
          <div
            key={index}
            className="border-l-4 border-amber-500 bg-slate-50 p-3"
          >
            <div className="font-semibold text-slate-900">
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