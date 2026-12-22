"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = [
  "#dc2626",
  "#2563eb",
  "#16a34a",
  "#7c3aed",
  "#0891b2",
];

export default function DemandContributionBySegmentClient({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  const formatDemand = (value: number) =>
    `${value.toLocaleString("en-ZA", {
      maximumFractionDigits: 2,
    })} kW`;

  return (
    <div className="h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Legend
            layout="vertical"
            verticalAlign="middle"
            align="left"
          />

          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="65%"
            outerRadius={95}
            label={({ value }) =>
              formatDemand(Number(value ?? 0))
            }
          >
            {data.map((entry, index) => (
              <Cell
                key={entry.name}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>

          <Tooltip
            formatter={(value) => [
              formatDemand(Number(value ?? 0)),
              "Peak Demand",
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}