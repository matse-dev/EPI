export default function AssetTypeDistribution() {
  const assetTypes = [
    { type: "Transformers", count: 420 },
    { type: "Feeders", count: 1320 },
    { type: "Breakers", count: 980 },
    { type: "Meters", count: 5200 },
    { type: "Capacitors", count: 1501 },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold mb-4 text-slate-900">
        Asset Type Distribution
      </h2>

      <div className="space-y-3">
        {assetTypes.map((asset) => (
          <div
            key={asset.type}
            className="flex justify-between border-b border-slate-200 pb-2"
          >
            <span className="text-slate-800 font-medium">
              {asset.type}
            </span>

            <span className="font-bold text-slate-900">
              {asset.count.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}