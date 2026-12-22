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
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#7c3aed",
  "#dc2626",
  "#0891b2",
  "#e11d48",
];

export default function RevenueContributionByIndustryClient({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  const formatRevenue = (value: number) =>
    `R${(value / 1000000).toLocaleString("en-ZA", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}M`;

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
              formatRevenue(Number(value ?? 0))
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
              formatRevenue(Number(value ?? 0)),
              "Recorded Revenue",
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}