import { revenueRecoveryData } from "../data/revenueRecoveryData";

export default function RevenueRecoveryOpportunities() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Revenue Recovery Opportunities
      </h2>

      <div className="space-y-3">
        {revenueRecoveryData.map((item) => (
          <div
            key={item.item}
            className="flex justify-between border-b border-slate-200 pb-2"
          >
            <span className="text-slate-800">
              {item.item}
            </span>

            <span className="font-bold text-emerald-600">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}