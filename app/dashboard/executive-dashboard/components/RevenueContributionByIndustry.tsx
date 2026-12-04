"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

const data = [
  { name: "Mining", value: 35 },
  { name: "Manufacturing", value: 25 },
  { name: "Commercial", value: 18 },
  { name: "Government", value: 12 },
  { name: "Agriculture", value: 10 },
];

const COLORS = [
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#7c3aed",
  "#dc2626",
];

export default function RevenueContributionByIndustry() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Revenue Contribution by Industry
      </h2>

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
              label
            >
              {data.map((entry, index) => (
                <Cell
                  key={index}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}