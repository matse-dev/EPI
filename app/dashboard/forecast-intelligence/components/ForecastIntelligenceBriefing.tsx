import { getForecastAnalytics } from "@/app/data/demo/services/forecastAnalyticsService";

export default async function ForecastIntelligenceBriefing() {
  const { latest } =
    await getForecastAnalytics();

  const insights = [
    `Primary forecast driver is ${latest?.PrimaryDriver}.`,
    `Current confidence score is ${latest?.ConfidenceScore}%.`,
    `Forecast risk classification is ${latest?.ForecastRisk}.`,
    latest?.Recommendation ||
      "No recommendation available.",
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Forecast Intelligence Briefing
      </h2>

      <div className="space-y-3">
        {insights.map((item, index) => (
          <div
            key={index}
            className="border-l-4 border-indigo-500 bg-slate-50 p-3"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}