import { feederRankingData } from "../data/feederRankingData";

export default function FeederRanking() {
  return (
    <div className="bg-white rounded-lg shadow border p-6">
      <h2 className="text-xl font-bold mb-4 text-slate-900">
        Worst Performing Feeders
      </h2>

      <div className="space-y-3">
        {feederRankingData.map((feeder) => (
          <div
            key={feeder.name}
            className="flex justify-between border-b border-slate-200 pb-2"
          >
            <span className="text-slate-800 font-medium">
              {feeder.name}
            </span>

            <span className="font-bold text-red-600">
              {feeder.loss}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}