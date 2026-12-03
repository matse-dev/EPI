"use client";

import { useFilters } from "../../context/FilterContext";
import { geographicInsightsData } from "../data/geographicInsightsData";

export default function GeographicInsightsPanel() {
  const { filters } = useFilters();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">
          AI Geographic Intelligence
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Current Context:
          {" "}
          {filters.level1}
          {" / "}
          {filters.level2}
          {" / "}
          {filters.level3}
          {" / "}
          {filters.level4}
        </p>
      </div>

      <div className="space-y-4">
        {geographicInsightsData.map((item, index) => (
          <div
            key={index}
            className="border-l-4 border-blue-500 bg-slate-50 p-4 rounded-r-lg"
          >
            <h3 className="font-semibold text-slate-900">
              {item.title}
            </h3>

            <p className="text-slate-700 mt-1">
              {item.insight}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}