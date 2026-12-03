"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import { topConsumingTownsData } from "../data/topConsumingTownsData";

export default function TopConsumingTowns() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Top Consuming Towns
      </h2>

      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={topConsumingTownsData}>
            <XAxis dataKey="town" />

            <YAxis />

            <Tooltip
              formatter={(value) => [
                `${value} GWh`,
                "Consumption",
              ]}
            />

            <Bar
              dataKey="consumption"
              fill="#16a34a"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}