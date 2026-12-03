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

import { revenueByGeographyData } from "../data/revenueByGeographyData";

export default function RevenueByGeographyChart() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Revenue by Geography
      </h2>

      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={revenueByGeographyData}>
            <XAxis dataKey="location" />
            <YAxis />

            <Tooltip
              formatter={(value) => [
                `R${value}M`,
                "Revenue",
              ]}
            />

            <Bar
              dataKey="revenue"
              fill="#7c3aed"
              radius={[8, 8, 0, 0]}
            >
              <LabelList
                dataKey="revenue"
                position="top"
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}