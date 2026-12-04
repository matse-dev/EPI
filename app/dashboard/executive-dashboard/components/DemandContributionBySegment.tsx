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
  { name: "Industrial", value: 45 },
  { name: "Commercial", value: 28 },
  { name: "Residential", value: 22 },
  { name: "Government", value: 5 },
];

const COLORS = [
  "#dc2626",
  "#2563eb",
  "#16a34a",
  "#7c3aed",
];

export default function DemandContributionBySegment() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Demand Contribution by Segment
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