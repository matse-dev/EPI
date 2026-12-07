"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export default function DemandForecastChartClient({
  data,
}: {
  data: {
    month: string;
    demand: number;
  }[];
}) {
  return (
    <div className="h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{
            top: 20,
            right: 40,
            left: 10,
            bottom: 80,
          }}
        >
          <XAxis
            dataKey="month"
            angle={-90}
            textAnchor="end"
            interval={0}
            height={80}
          />

          <YAxis unit=" MW" />

          <Tooltip
            formatter={(value) => [
              `${value} MW`,
              "Forecast Demand",
            ]}
          />

          <Line
            type="monotone"
            dataKey="demand"
            stroke="#2563eb"
            strokeWidth={3}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
