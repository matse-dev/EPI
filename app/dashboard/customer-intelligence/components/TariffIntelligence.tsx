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
import { tariffDistributionData } from "../data/tariffDistributionData";

export default function TariffIntelligence() {
  const { filters } = useFilters();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Tariff Intelligence
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {filters.level1}
      </p>

      <div className="h-[380px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={tariffDistributionData}
          >
            <XAxis type="number" />

            <YAxis
              type="category"
              dataKey="tariff"
              width={120}
            />

            <Tooltip />

            <Bar
              dataKey="customers"
              fill="#7c3aed"
              radius={[0, 8, 8, 0]}
            >
              <LabelList
                dataKey="customers"
                position="right"
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}