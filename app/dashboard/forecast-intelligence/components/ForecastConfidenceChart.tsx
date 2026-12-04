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

import { forecastConfidenceData } from "../data/forecastConfidenceData";

export default function ForecastConfidenceChart() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Forecast Confidence
      </h2>

      <div className="h-[380px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={forecastConfidenceData}>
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
    </div>
  );
}