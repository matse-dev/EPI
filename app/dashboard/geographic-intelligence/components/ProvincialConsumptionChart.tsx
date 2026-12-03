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

import { provincialConsumptionData } from "../data/provincialConsumptionData";

export default function ProvincialConsumptionChart() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Consumption by Geography
      </h2>

      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={provincialConsumptionData}>
            <XAxis dataKey="province" />
            <YAxis />

            <Tooltip
              formatter={(value) => [
                `${value} GWh`,
                "Consumption",
              ]}
            />

            <Bar
              dataKey="consumption"
              fill="#2563eb"
              radius={[8, 8, 0, 0]}
            >
              <LabelList
                dataKey="consumption"
                position="top"
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}