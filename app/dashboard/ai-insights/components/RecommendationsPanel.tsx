import { recommendationsData } from "../data/recommendationsData";

export default function RecommendationsPanel() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        AI Recommendations
      </h2>

      <div className="space-y-3">
        {recommendationsData.map((item) => (
          <div
            key={item}
            className="border-b border-slate-200 pb-2 text-slate-700"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}