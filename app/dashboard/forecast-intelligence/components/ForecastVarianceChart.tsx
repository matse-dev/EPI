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

import { forecastVarianceData } from "../data/forecastVarianceData";

export default function ForecastVarianceChart() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Forecast Variance
      </h2>

      <div className="h-[380px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={forecastVarianceData}>
            <XAxis dataKey="area" />
            <YAxis />
            <Tooltip />

            <Bar
              dataKey="variance"
              fill="#dc2626"
              radius={[8, 8, 0, 0]}
            >
              <LabelList
                dataKey="variance"
                position="top"
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}