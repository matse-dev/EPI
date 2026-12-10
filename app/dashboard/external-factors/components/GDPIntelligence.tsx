"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import { useFilters } from "../../context/FilterContext";
import { gdpData } from "../data/gdpData";

export default function GDPIntelligence() {
  const { filters } = useFilters();

  const contextLabel =
    filters.regions.length > 0
      ? filters.regions.join(", ")
      : "All Regions";

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        GDP Intelligence
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {contextLabel}
      </p>

      <div className="h-[380px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={gdpData}>
            <XAxis dataKey="year" />

            <YAxis />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="value"
              stroke="#16a34a"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}