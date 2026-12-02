import { revenueRiskPanelData } from "../data/revenueRiskPanelData";

export default function RevenueRiskPanel() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Revenue Risk
      </h2>

      <div className="space-y-3">
        {revenueRiskPanelData.map((risk) => (
          <div
            key={risk.source}
            className="flex justify-between border-b border-slate-200 pb-2"
          >
            <span className="text-slate-800">
              {risk.source}
            </span>

            <span className="font-bold text-red-600">
              {risk.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}