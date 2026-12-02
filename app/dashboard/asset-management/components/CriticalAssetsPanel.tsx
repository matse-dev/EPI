import { criticalAssetsData } from "../data/criticalAssetsData";

export default function CriticalAssetsPanel() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold mb-4 text-slate-900">
        Critical Assets
      </h2>

      <div className="space-y-3">
        {criticalAssetsData.map((asset) => (
          <div
            key={asset.id}
            className="border-b border-slate-200 pb-2"
          >
            <p className="font-semibold text-slate-900">
              {asset.id}
            </p>

            <p className="text-slate-700">
              {asset.name}
            </p>

            <p className="text-sm text-slate-500">
              {asset.location}
            </p>

            <p className="text-sm text-red-600 font-semibold">
              {asset.risk} Risk
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}