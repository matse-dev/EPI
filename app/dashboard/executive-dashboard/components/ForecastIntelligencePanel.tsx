"use client";

import { useFilters } from "../../context/FilterContext";

export default function ForecastIntelligencePanel() {
  const { filters } = useFilters();

  const forecasts = [
    {
      metric: "Forecast Accuracy",
      value: "94%",
      colour: "text-green-600",
    },
    {
      metric: "Forecast Confidence",
      value: "91%",
      colour: "text-blue-600",
    },
    {
      metric: "Expected Demand Growth",
      value: "+4.8%",
      colour: "text-amber-600",
    },
    {
      metric: "Forecast Variance",
      value: "2.1%",
      colour: "text-red-600",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Forecast Intelligence
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {filters.level1} / {filters.level2}
      </p>

      <div className="space-y-4">
        {forecasts.map((item) => (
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