"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { assetHealthChartData } from "../data/assetHealthChartData";

const COLORS = [
  "#22c55e",
  "#f59e0b",
  "#ef4444",
];

export default function AssetHealthChart() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Asset Health Distribution
      </h2>

      <div className="flex items-center justify-between h-[300px]">
        <div className="space-y-6 pl-4 min-w-[180px]">
          {assetHealthChartData.map((item, index) => (
            <div
              key={item.name}
              className="flex items-center gap-2"
            >
              <span
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: COLORS[index],
                }}
              />

              <span className="text-base font-semibold text-slate-800">
                {item.name}
              </span>

              <span className="text-base font-bold text-slate-900">
                {item.value}%
              </span>
            </div>
          ))}
        </div>

        <div className="flex-1 h-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={assetHealthChartData}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={130}
                dataKey="value"
              >
                {assetHealthChartData.map(
                  (entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index]}
                    />
                  )
                )}
              </Pie>

              <Tooltip
                formatter={(value) =>
                  `${value}%`
                }
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}