import { getExternalFactors } from "@/app/data/demo/services/externalFactorsService";

export default async function ExternalFactorKPICards() {
  const factors = await getExternalFactors();

  const kpis = [
    {
      label: "Inflation",
      value: `${factors.inflationRate}%`,
    },
    {
      label: "GDP Growth",
      value: `${factors.gdpGrowth}%`,
    },
    {
      label: "Population Growth",
      value: `${factors.populationGrowthRate}%`,
    },
    {
      label: "Weather Risk",
      value: factors.weatherRisk,
    },
    {
      label: "Tariff Impact",
      value: `+${factors.tariffImpact}%`,
    },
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