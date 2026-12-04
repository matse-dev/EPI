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
import { accountStatusData } from "../data/accountStatusData";

const COLORS = [
  "#16a34a",
  "#f59e0b",
  "#3b82f6",
  "#dc2626",
];

export default function AccountStatusIntelligence() {
  const { filters } = useFilters();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Account Status Intelligence
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {filters.level1}
      </p>

      <div className="h-[380px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={accountStatusData}
              dataKey="customers"
              nameKey="status"
              cx="50%"
              cy="50%"
              outerRadius={130}
              label
            >
              {accountStatusData.map((entry, index) => (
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