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

const varianceData = [
  {
    location: "Gauteng",
    delivered: 42.1,
    consumed: 39.6,
  },
  {
    location: "KZN",
    delivered: 31.4,
    consumed: 29.1,
  },
  {
    location: "Western Cape",
    delivered: 28.2,
    consumed: 26.7,
  },
  {
    location: "Eastern Cape",
    delivered: 22.6,
    consumed: 20.8,
  },
  {
    location: "Mpumalanga",
    delivered: 18.3,
    consumed: 17.1,
  },
];

export default function DeliveryConsumptionVariance() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Delivery vs Consumption Variance
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Compare delivered and consumed energy across
        the selected hierarchy.
      </p>

      <div className="h-[380px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={varianceData}
            margin={{
              top: 10,
              right: 40,
              left: 40,
              bottom: 10,
            }}
          >
            <XAxis type="number" />

            <YAxis
              type="category"
              dataKey="location"
            />

            <Tooltip />

            <Legend />

            <Bar
              dataKey="delivered"
              fill="#2563eb"
              name="Delivered (GWh)"
            >
              <LabelList
                dataKey="delivered"
                position="right"
              />
            </Bar>

            <Bar
              dataKey="consumed"
              fill="#16a34a"
              name="Consumed (GWh)"
            >
              <LabelList
                dataKey="consumed"
                position="right"
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}