"use client";

import { useFilters } from "../../context/FilterContext";

export default function ExecutiveKPICards() {
  const { filters } = useFilters();

  const kpis = [
    {
      label: "Energy Delivered",
      value: "125 GWh",
    },
    {
      label: "Energy Consumed",
      value: "119 GWh",
    },
    {
      label: "Revenue",
      value: "R186.4M",
    },
    {
      label: "Revenue At Risk",
      value: "R14.6M",
    },
    {
      label: "Forecast Accuracy",
      value: "94%",
    },
    {
      label: "Data Confidence",
      value: "91%",
    },
  ];

  return (
    <div>
      <div className="mb-4">
        <p className="text-sm text-slate-500">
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

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4">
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
    </div>
  );
}