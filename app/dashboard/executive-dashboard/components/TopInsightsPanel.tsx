import { topInsightsData } from "../data/topInsightsData";

export default function TopInsightsPanel() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Executive Insights
      </h2>

      <div className="space-y-3">
        {topInsightsData.map((insight) => (
          <div
            key={insight}
            className="border-b border-slate-200 pb-2 text-slate-700"
          >
            {insight}
          </div>
        ))}
      </div>
    </div>
  );
}