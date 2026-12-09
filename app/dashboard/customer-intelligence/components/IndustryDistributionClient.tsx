"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LabelList,
} from "recharts";

export default function IndustryDistributionClient({
  data,
}: {
  data: {
    industry: string;
    customers: number;
  }[];
}) {
  return (
    <div className="h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 40,
            right: 20,
            left: 10,
            bottom: 20,
          }}
        >
          <XAxis
            dataKey="industry"
            angle={-45}
            textAnchor="end"
            height={80}
          />

          <YAxis />

          <Tooltip />

          <Bar
            dataKey="customers"
            fill="#2563eb"
            radius={[8, 8, 0, 0]}
          >
            <LabelList
              dataKey="customers"
              position="top"
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}