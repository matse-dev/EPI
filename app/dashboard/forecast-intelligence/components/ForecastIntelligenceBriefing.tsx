import { getForecastAnalytics } from "@/app/data/demo/services/forecastAnalyticsService";

export default async function ForecastIntelligenceBriefing() {
  const { latest } = await getForecastAnalytics();

  const insights = [
    {
      label: "Primary Forecast Driver",
      value: latest?.PrimaryDriver || "Not available",
    },
    {
      label: "Forecast Confidence",
      value:
        latest?.ConfidenceScore !== undefined &&
        latest?.ConfidenceScore !== null
          ? `${latest.ConfidenceScore}%`
          : "Not available",
    },
    {
      label: "Forecast Risk",
      value: latest?.ForecastRisk || "Not available",
    },
    {
      label: "Recommended Action",
      value:
        latest?.Recommendation ||
        "No recommendation available.",
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Forecast Intelligence Briefing
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((item) => (
          <div
            key={item.label}
            className="border-l-4 border-indigo-500 bg-slate-50 rounded-lg p-4"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 mb-2">
              {item.label}
            </p>

            <p className="text-base font-semibold text-slate-900">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}