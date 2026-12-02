import { assetHealthSummaryData } from "../data/assetHealthSummaryData";

export default function AssetHealthSummary() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Asset Health Summary
      </h2>

      <div className="space-y-4">
        {assetHealthSummaryData.map((item) => (
          <div
            key={item.label}
            className="flex justify-between"
          >
            <span>{item.label}</span>

            <span
              className={`font-bold ${item.colour}`}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}