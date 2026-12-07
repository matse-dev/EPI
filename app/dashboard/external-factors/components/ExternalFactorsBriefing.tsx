import { getExternalFactors } from "@/app/data/demo/services/externalFactorsService";

export default async function ExternalFactorsBriefing() {
  const factors = await getExternalFactors();

  const insights = [
    `Inflation is currently running at ${factors.inflationRate}%.`,
    `Population growth remains at ${factors.populationGrowthRate}% and continues to support long-term demand growth.`,
    `Current tariff impact is estimated at ${factors.tariffImpact}%.`,
    `Weather risk classification is ${factors.weatherRisk}.`,
    `GDP growth remains at ${factors.gdpGrowth}% and continues to influence consumption patterns.`,
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        External Factors Intelligence
      </h2>

      <div className="space-y-3">
        {insights.map((factor, index) => (
          <div
            key={index}
            className="border-l-4 border-blue-500 bg-slate-50 p-3"
          >
            {factor}
          </div>
        ))}
      </div>
    </div>
  );
}