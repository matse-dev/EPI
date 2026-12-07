import { getForecastAnalytics } from "@/app/data/demo/services/forecastAnalyticsService";

export default async function ForecastKPICards() {
  const { forecasts, latest } =
    await getForecastAnalytics();

  const averageConfidence =
    forecasts.length > 0
      ? (
          forecasts.reduce(
            (sum, item: any) =>
              sum + Number(item.ConfidenceScore || 0),
            0
          ) / forecasts.length
        ).toFixed(1)
      : "0";

  const kpis = [
    {
      label: "Forecast Accuracy",
      value: `${averageConfidence}%`,
    },
    {
      label: "Forecast Confidence",
      value: `${Number(
        latest?.ConfidenceScore || 0
      ).toFixed(0)}%`,
    },
    {
      label: "Demand Forecast",
      value: `${Number(
        latest?.DemandForecastMW || 0
      ).toLocaleString()} MW`,
    },
    {
      label: "Revenue Projection",
      value: `R${(
        Number(latest?.RevenueForecast || 0) /
        1000000
      ).toFixed(1)}M`,
    },
    {
      label: "Customer Growth",
      value: `${Number(
        latest?.CustomerGrowthForecast || 0
      ).toFixed(1)}%`,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="bg-white rounded-lg shadow border border-slate-200 p-4"
        >
          <p className="text-sm text-slate-600">
            {kpi.label}
          </p>

          <p className="text-2xl font-bold text-slate-900 mt-2">
            {kpi.value}
          </p>
        </div>
      ))}
    </div>
  );
}