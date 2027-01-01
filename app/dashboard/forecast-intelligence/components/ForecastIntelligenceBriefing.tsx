import {
  getForecastAnalytics,
} from "@/app/data/demo/services/forecastAnalyticsService";

export default async function ForecastIntelligenceBriefing() {
  const { latest, recommendations } =
    await getForecastAnalytics();

  const insights = [
    {
      label: "Primary Forecast Driver",
      value:
        latest?.PrimaryDriver || "Not available",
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
      value:
        latest?.ForecastRisk || "Not available",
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

      {/* FORECAST INSIGHTS */}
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

      {/* ML MODEL RECOMMENDATIONS */}
      <div className="mt-8">
        <h3 className="text-lg font-bold text-slate-900 mb-2">
          ML Model Recommendations
        </h3>

        <p className="text-sm text-slate-600 mb-4">
          Models are recommended using validation WAPE.
          Administrator approval is required before
          changing the production forecasting model.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {recommendations.map((item) => (
            <div
              key={item.EnergyType}
              className="rounded-xl border border-slate-200 bg-slate-50 p-5"
            >
              <h4 className="text-base font-bold text-slate-900 mb-4">
                {item.EnergyType === "DELIVERY"
                  ? "Energy Delivered"
                  : "Energy Consumption"}
              </h4>

              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-slate-500">
                    Recommended Model
                  </p>

                  <p className="font-semibold text-slate-900">
                    {item.RecommendedModel}
                  </p>
                </div>

                <div>
                  <p className="text-slate-500">
                    Validation WAPE
                  </p>

                  <p className="font-semibold text-slate-900">
                    {item.ValidationWAPE.toFixed(2)}%
                  </p>
                </div>

                <div>
                  <p className="text-slate-500">
                    Currently Approved Model
                  </p>

                  <p className="font-semibold text-slate-900">
                    {item.ApprovedModel}
                  </p>
                </div>

                <div>
                  <p className="text-slate-500">
                    Approval Status
                  </p>

                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                      item.ApprovalStatus === "APPROVED"
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {item.ApprovalStatus === "APPROVED"
                      ? "Approved"
                      : "Administrator Review Required"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {recommendations.length === 0 && (
          <p className="text-sm text-slate-500">
            No eligible ML model recommendations available.
          </p>
        )}
      </div>
    </div>
  );
}