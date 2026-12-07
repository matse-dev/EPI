import { getInflationSummary }
from "@/app/data/demo/loaders/inflationService";

export default async function InflationIntelligence() {
  const inflation =
    await getInflationSummary();

  const inflationData = [
    {
      metric: "Inflation",
      value: Number(
        inflation.inflationRate
      ),
    },
    {
      metric: "Repo Rate",
      value: Number(
        inflation.repoRate
      ),
    },
    {
      metric: "Average",
      value: Number(
        inflation.averageInflation.toFixed(2)
      ),
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Inflation Intelligence
      </h2>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Records
          </div>

          <div className="text-xl font-bold">
            {inflation.recordCount.toLocaleString()}
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Latest Month
          </div>

          <div className="text-xl font-bold">
            {inflation.latestMonth}
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Inflation
          </div>

          <div className="text-xl font-bold">
            {inflation.inflationRate}%
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {inflationData.map((item) => (
          <div
            key={item.metric}
            className="flex justify-between border-b pb-2"
          >
            <span>{item.metric}</span>

            <span>
              {item.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}