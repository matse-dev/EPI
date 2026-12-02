import { geographicRiskData } from "../data/geographicRiskData";

export default function GeographicRiskMap() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Geographic Risk Overview
      </h2>

      <div className="space-y-4 mt-6">
        {geographicRiskData.map((region) => (
          <div
            key={region.name}
            className="flex justify-between items-center"
          >
            <span className="font-medium text-slate-700">
              {region.name}
            </span>

            <span
              className={`${region.colour} text-white px-3 py-1 rounded-full text-sm font-semibold`}
            >
              {region.risk}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}