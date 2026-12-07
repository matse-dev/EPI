"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LabelList,
  Legend,
} from "recharts";

export default function DeliveryConsumptionVarianceClient({
  data,
}: {
  data: {
    location: string;
    delivered: number;
    consumed: number;
  }[];
}) {
  return (
    <div className="h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={data}
        >
          <XAxis
            type="number"
            unit=" MWh"
          />

          <YAxis
            type="category"
            dataKey="location"
            width={120}
          />

          <Tooltip />

          <Legend />

          <Bar
            dataKey="delivered"
            fill="#2563eb"
            name="Delivered"
          >
            <LabelList
              dataKey="delivered"
              position="right"
            />
          </Bar>

          <Bar
            dataKey="consumed"
            fill="#16a34a"
            name="Consumed"
          >
            <LabelList
              dataKey="consumed"
              position="right"
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}