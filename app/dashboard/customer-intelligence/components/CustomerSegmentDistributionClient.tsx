"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = [
  "#2563eb", // Residential - Blue
  "#16a34a", // Commercial - Green
  "#7c3aed", // Industrial - Purple
  "#f59e0b", // Government - Amber
  "#dc2626", // Other - Red
];

export default function CustomerSegmentDistributionClient({
  data,
}: {
  data: {
    segment: string;
    customers: number;
  }[];
}) {
  return (
    <div className="h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="customers"
            nameKey="segment"
            cx="62%"
            cy="50%"
            outerRadius={130}
            labelLine={false}
            label={({ percent }) =>
              `${(
                (percent ?? 0) * 100
              ).toFixed(1)}%`
            }
          >
            {data.map((_, index) => (
              <Cell
                key={index}
                fill={
                  COLORS[index % COLORS.length]
                }
              />
            ))}
          </Pie>

          <Tooltip />

          <Legend
            layout="vertical"
            verticalAlign="middle"
            align="left"
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}