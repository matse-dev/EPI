"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

import { useFilters } from "../../context/FilterContext";
import { provincialConsumptionData } from "../data/provincialConsumptionData";

const COLORS = [
  "#2563eb",
  "#16a34a",
  "#7c3aed",
  "#ea580c",
  "#0891b2",
];

export default function ProvincialConsumptionChart() {
  const { filters } = useFilters();

  const title =
    filters.level1 === "All Clusters"
      ? "Consumption Distribution"
      : `Consumption Distribution - ${filters.level1}`;

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        {title}
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Percentage contribution to total energy consumption.
      </p>

      <div className="h-[380px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={provincialConsumptionData}
              dataKey="consumption"
              nameKey="province"
              cx="50%"
              cy="50%"
              outerRadius={130}
              label
            >
              {provincialConsumptionData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip />

            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}