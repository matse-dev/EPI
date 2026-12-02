import { assetRiskHeatmapData } from "../data/assetRiskHeatmapData";

export default function AssetRiskHeatmap() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Asset Risk Heatmap
      </h2>

      <div className="flex justify-center">
        <div>
          <div className="grid grid-cols-3 gap-2">
            {assetRiskHeatmapData
              .flat()
              .map((cell, index) => (
                <div
                  key={index}
                  className={`${cell.colour} w-20 h-20 rounded-lg flex items-center justify-center font-bold text-lg`}
                >
                  {cell.value}
                </div>
              ))}
          </div>

          <div className="flex justify-around mt-3 text-sm font-medium text-slate-600">
            <span>Low</span>
            <span>Medium</span>
            <span>High</span>
          </div>

          <div className="text-center mt-2 text-sm text-slate-500">
            Consequence →
          </div>

          <div className="text-center mt-4 text-sm text-slate-500">
            ↑ Likelihood
          </div>
        </div>
      </div>
    </div>
  );
}