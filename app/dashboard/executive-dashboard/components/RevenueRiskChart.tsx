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

import { revenueRiskData } from "../data/revenueRiskData";

const COLORS = [
  "#dc2626",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#eab308",
];

export default function RevenueRiskChart() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Revenue Risk
      </h2>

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
                "Risk",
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

              {revenueRiskData.map(
                (entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                )
              )}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}