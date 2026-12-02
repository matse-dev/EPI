import { assetHealthRankingData } from "../data/assetHealthRankingData";

export default function AssetHealthRanking() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold mb-4 text-slate-900">
        Lowest Asset Health
      </h2>

      <div className="space-y-3">
        {assetHealthRankingData.map((asset) => (
          <div
            key={asset.name}
            className="flex justify-between border-b border-slate-200 pb-2"
          >
            <span className="text-slate-800 font-medium">
              {asset.name}
            </span>

            <span className="font-bold text-red-600">
              {asset.health}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}