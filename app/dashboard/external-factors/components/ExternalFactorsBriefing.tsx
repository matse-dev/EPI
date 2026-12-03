"use client";

import { useFilters } from "../../context/FilterContext";

export default function ExternalFactorsBriefing() {
  const { filters } = useFilters();

  const factors = [
    "Inflation continues to place pressure on customer affordability.",
    "Population growth remains a positive long-term demand driver.",
    "Tariff increases are expected to influence future revenue patterns.",
    "Weather conditions may contribute to seasonal demand volatility.",
    "Economic activity remains a key contributor to regional consumption growth."
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        External Factors Intelligence
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {filters.level1}
      </p>

      <div className="space-y-3">
        {factors.map((factor, index) => (
          <div
            key={index}
            className="border-l-4 border-blue-500 bg-slate-50 p-3"
          >
            {factor}
          </div>
        ))}
      </div>
    </div>
  );
}