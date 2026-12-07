import { getForecastAnalytics } from "@/app/data/demo/services/forecastAnalyticsService";

export default async function ForecastIntelligencePanel() {
  const { forecasts, latest } =
    await getForecastAnalytics();

  const averageConfidence =
    forecasts.length > 0
      ? (
          forecasts.reduce(
            (sum: number, item: any) =>
              sum +
              Number(item.ConfidenceScore || 0),
            0
          ) / forecasts.length
        ).toFixed(1)
      : "0";

  const metrics = [
    {
      metric: "Forecast Accuracy",
      value: `${averageConfidence}%`,
      colour: "text-green-600",
    },
    {
      metric: "Forecast Confidence",
      value: `${latest?.ConfidenceScore ?? 0}%`,
      colour: "text-blue-600",
    },
    {
      metric: "Forecast Risk",
      value: `${latest?.ForecastRisk ?? "Unknown"}`,
      colour: "text-amber-600",
    },
    {
      metric: "Primary Driver",
      value: `${latest?.PrimaryDriver ?? "Unknown"}`,
      colour: "text-red-600",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Forecast Intelligence
      </h2>

      <div className="space-y-4">
        {metrics.map((item) => (
          <div
            key={item.metric}
            className="flex items-center justify-between border-b border-slate-200 pb-3"
          >
            <span className="text-slate-700">
              {item.metric}
            </span>

            <span className={`font-bold ${item.colour}`}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}