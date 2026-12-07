"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function LossTrendChartClient({
  data,
}: {
  data: {
    month: string;
    loss: number;
  }[];
}) {
  return (
    <div className="h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="month" />

          <YAxis unit=" %" />

          <Tooltip
            formatter={(value) => [
              `${value}%`,
              "Loss Rate",
            ]}
          />

          <Line
            type="monotone"
            dataKey="loss"
            stroke="#dc2626"
            strokeWidth={3}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}