import { getEnergyBalance } from "@/app/data/demo/loaders/energyBalanceService";

export default async function FeederRanking() {
  const balance = await getEnergyBalance();

  const rankedFeeders = [...balance.feederBalances]
    .filter(
      (feeder) =>
        feeder.deliveredKwh > 0 &&
        Number.isFinite(feeder.lossPercent)
    )
    .sort((a, b) => b.lossPercent - a.lossPercent)
    .slice(0, 100);

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold mb-4 text-slate-900">
        Worst Performing Feeders
      </h2>

      <p className="text-xs text-slate-500 mb-4">
        Top 100 feeders ranked by indicative energy loss percentage.
      </p>

      {rankedFeeders.length === 0 ? (
        <p className="text-sm text-slate-500">
          No matching feeder energy balance records available.
        </p>
      ) : (
        <div className="space-y-3">
          {rankedFeeders.map((feeder) => (
            <div
              key={feeder.feederID}
              className="flex justify-between gap-4 border-b border-slate-200 pb-2"
            >
              <span className="text-slate-800 font-medium">
                {feeder.feederID}
              </span>

              <span
                className={`font-bold ${
                  feeder.lossPercent > 0
                    ? "text-red-600"
                    : "text-green-600"
                }`}
              >
                {feeder.lossPercent.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-amber-700 mt-4">
        Demonstration data. Loss percentages are indicative
        and calculated using matching feeder and 30-minute
        reporting intervals.
      </p>
    </div>
  );
}