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

const COLORS = [
  "#dc2626",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#22c55e",
];

export default function LossHotspotsChartClient({
  data,
}: {
  data: {
    region: string;
    loss: number;
  }[];
}) {
  return (
    <div className="h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
        >
          <XAxis
            type="number"
            unit="%"
          />

          <YAxis
            type="category"
            dataKey="region"
            width={120}
          />

          <Tooltip
            formatter={(value) => [
              `${value}%`,
              "Loss Rate",
            ]}
          />

          <Bar
            dataKey="loss"
            radius={[0, 8, 8, 0]}
          >
            {data.map((entry, index) => (
              <Cell
                key={entry.region}
                fill={
                  COLORS[index % COLORS.length]
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}