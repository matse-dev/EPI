"use client";

import { useFilters } from "../../context/FilterContext";

export default function EnergyBalanceIntelligenceBriefing() {
  const { filters } = useFilters();

  const insights = [
    {
      title: "Observation",
      description:
        "Current energy losses represent approximately 6.2% of delivered energy across the selected hierarchy.",
    },
    {
      title: "Business Impact",
      description:
        "The current level of energy variance is contributing to an estimated revenue exposure of approximately R1.84M.",
    },
    {
      title: "Loss Driver",
      description:
        "Non-technical losses continue to contribute the largest proportion of overall energy variance.",
    },
    {
      title: "Geographic Focus",
      description:
        "Loss hotspots remain concentrated within the highest variance geographic areas and require focused intervention.",
    },
    {
      title: "Recommended Action",
      description:
        "Prioritise revenue recovery initiatives and targeted investigations within the highest-loss feeder and substation groups.",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Energy Balance Intelligence Briefing
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {filters.level1}
      </p>

      <div className="space-y-3">
        {insights.map((item, index) => (
          <div
            key={index}
            className="border-l-4 border-amber-500 bg-slate-50 p-3"
          >
            <div className="font-semibold text-slate-900">
              {item.title}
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