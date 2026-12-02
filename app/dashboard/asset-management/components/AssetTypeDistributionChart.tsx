"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { assetTypeDistributionData } from "../data/assetTypeDistributionData";

const COLORS = [
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#dc2626",
  "#7c3aed",
];

export default function AssetTypeDistributionChart() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Asset Type Distribution
      </h2>

      <div className="flex items-center justify-between h-[300px]">
        <div className="space-y-4 pl-4 min-w-[180px]">
          {assetTypeDistributionData.map((item, index) => (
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

              <span className="font-medium text-slate-700">
                {item.name}
              </span>

              <span className="font-bold text-slate-900">
                {item.value.toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        <div className="flex-1 h-full">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <PieChart>
              <Pie
                data={assetTypeDistributionData}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={130}
                dataKey="value"
              >
                {assetTypeDistributionData.map(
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
                  Number(value).toLocaleString()
                }
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}