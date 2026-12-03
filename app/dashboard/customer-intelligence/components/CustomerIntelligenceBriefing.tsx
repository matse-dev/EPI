"use client";

import { useFilters } from "../../context/FilterContext";

export default function CustomerIntelligenceBriefing() {
  const { filters } = useFilters();

  const insights = [
    {
      category: "Customer Growth",
      description:
        "Customer growth remains strongest in urban and high-density areas.",
    },
    {
      category: "Revenue Contribution",
      description:
        "Commercial and industrial customers continue to contribute the largest share of revenue.",
    },
    {
      category: "Consumption Behaviour",
      description:
        "Residential demand remains highly seasonal and weather-sensitive.",
    },
    {
      category: "Customer Risk",
      description:
        "Selected regions show increased revenue collection pressure.",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Customer Intelligence Briefing
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {filters.level1} / {filters.level2}
      </p>

      <div className="space-y-3">
        {insights.map((item, index) => (
          <div
            key={index}
            className="border-l-4 border-indigo-500 bg-slate-50 p-3"
          >
            <div className="font-semibold mb-1">
              {item.category}
            </div>

            <div className="text-sm text-slate-700">
              {item.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}