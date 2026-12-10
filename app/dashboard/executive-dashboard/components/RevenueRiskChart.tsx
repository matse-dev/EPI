"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
  LabelList,
} from "recharts";

import { useFilters } from "../../context/FilterContext";
import { revenueRiskData } from "../data/revenueRiskData";

const COLORS = [
  "#dc2626",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#eab308",
];

export default function RevenueRiskChart() {
  const { filters } = useFilters();

  const contextLabel =
    filters.regions.length > 0
      ? filters.regions.join(", ")
      : "All Regions";

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-1">
        Revenue Exposure
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {contextLabel}
      </p>

      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={revenueRiskData}
            layout="vertical"
          >
            <XAxis
              type="number"
              tickFormatter={(value) => `R${value}M`}
            />

            <YAxis
              type="category"
              dataKey="name"
              width={140}
            />

            <Tooltip
              formatter={(value) => [
                `R${value}M`,
                "Exposure",
              ]}
            />

            <Bar
              dataKey="value"
              radius={[0, 8, 8, 0]}
            >
              <LabelList
                dataKey="value"
                position="right"
                formatter={(value: unknown) =>
                  `R${value}M`
                }
              />

              {revenueRiskData.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}