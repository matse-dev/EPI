"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";

import { lossHotspotsData } from "../data/lossHotspotsData";

const COLORS = [
  "#dc2626",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#22c55e",
];

export default function LossHotspotsChart() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Loss Hotspots
      </h2>

      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={lossHotspotsData}
            layout="vertical"
          >
            <XAxis
              type="number"
              unit="%"
            />

            <YAxis
              type="category"
              dataKey="region"
              width={80}
            />

            <Tooltip
              formatter={(value) => [`${value}%`, "Loss Rate"]}
            />

            <Bar
              dataKey="loss"
              radius={[0, 8, 8, 0]}
              label={{
                position: "right",
                fill: "#0f172a",
                fontSize: 12,
              }}
            >
              {lossHotspotsData.map(
                (entry, index) => (
                  <Cell
                    key={entry.region}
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