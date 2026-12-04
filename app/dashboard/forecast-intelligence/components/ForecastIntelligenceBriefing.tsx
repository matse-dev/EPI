"use client";

import { useFilters } from "../../context/FilterContext";

export default function ForecastIntelligenceBriefing() {
  const { filters } = useFilters();

  const insights = [
    "Demand growth remains above long-term averages.",
    "Forecast confidence remains above enterprise targets.",
    "External economic conditions continue to support growth projections.",
    "Population growth remains a key contributor to future demand.",
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Forecast Intelligence Briefing
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {filters.level1}
      </p>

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