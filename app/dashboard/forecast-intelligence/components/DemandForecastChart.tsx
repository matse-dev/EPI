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
import { demandForecastData } from "../data/demandForecastData";

export default function DemandForecastChart() {
  const { filters } = useFilters();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Demand Forecast
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {filters.level1}
      </p>

      <div className="h-[380px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={demandForecastData}>
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />

            <Line
              type="monotone"
              dataKey="demand"
              stroke="#2563eb"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}