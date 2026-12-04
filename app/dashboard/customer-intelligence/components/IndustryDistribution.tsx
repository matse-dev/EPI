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

import { useFilters } from "../../context/FilterContext";
import { industryDistributionData } from "../data/industryDistributionData";

export default function IndustryDistribution() {
  const { filters } = useFilters();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Industry Distribution
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {filters.level1}
      </p>

      <div className="h-[380px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={industryDistributionData}>
            <XAxis dataKey="industry" />
            <YAxis />

            <Tooltip />

            <Bar
              dataKey="customers"
              fill="#2563eb"
              radius={[8, 8, 0, 0]}
            >
              <LabelList
                dataKey="customers"
                position="top"
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}