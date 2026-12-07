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

export default function ForecastConfidenceChartClient({
  data,
}: {
  data: {
    model: string;
    confidence: number;
  }[];
}) {
  return (
    <div className="h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="model" />

          <YAxis />

          <Tooltip />

          <Bar
            dataKey="confidence"
            fill="#16a34a"
            radius={[8, 8, 0, 0]}
          >
            <LabelList
              dataKey="confidence"
              position="top"
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}