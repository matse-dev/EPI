import { getPopulationSummary }
from "@/app/data/demo/loaders/populationService";

export default async function PopulationGrowthIntelligence() {
  const population =
    await getPopulationSummary();

  const populationData = [
    {
      metric: "Population",
      value: Math.round(
        population.totalPopulation
      ),
    },
    {
      metric: "Growth %",
      value: Number(
        population.averageGrowth.toFixed(2)
      ),
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Population Growth Intelligence
      </h2>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Records
          </div>

          <div className="text-xl font-bold">
            {population.recordCount.toLocaleString()}
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Latest Year
          </div>

          <div className="text-xl font-bold">
            {population.latestYear}
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Avg Growth
          </div>

          <div className="text-xl font-bold">
            {population.averageGrowth.toFixed(2)}%
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {populationData.map((item) => (
          <div
            key={item.metric}
            className="flex justify-between border-b pb-2"
          >
            <span>{item.metric}</span>

            <span>
              {item.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}