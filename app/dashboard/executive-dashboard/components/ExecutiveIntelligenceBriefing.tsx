"use client";

import { useFilters } from "../../context/FilterContext";

export default function ExecutiveIntelligenceBriefing() {
  const { filters } = useFilters();

  const briefings = [
    {
      category: "Revenue Intelligence",
      colour: "bg-red-100 border-red-300 text-red-700",
      description:
        "Revenue exposure remains elevated within the selected hierarchy.",
    },
    {
      category: "Consumption Intelligence",
      colour: "bg-blue-100 border-blue-300 text-blue-700",
      description:
        "Consumption growth exceeds expected trends in the selected geography.",
    },
    {
      category: "Forecast Intelligence",
      colour: "bg-amber-100 border-amber-300 text-amber-700",
      description:
        "Forecast confidence remains above enterprise targets.",
    },
    {
      category: "Geographic Intelligence",
      colour: "bg-green-100 border-green-300 text-green-700",
      description:
        "Energy delivery remains concentrated within key operational areas.",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Executive Intelligence Briefing
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {filters.level1} / {filters.level2} /{" "}
        {filters.level3} / {filters.level4}
      </p>

      <div className="space-y-3">
        {briefings.map((item, index) => (
          <div
            key={index}
            className={`border rounded-lg p-3 ${item.colour}`}
          >
            <div className="font-semibold mb-1">
              {item.category}
            </div>

            <div className="text-sm">
              {item.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}