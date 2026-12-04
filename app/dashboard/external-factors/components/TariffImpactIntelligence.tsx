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
import { tariffImpactData } from "../data/tariffImpactData";

export default function TariffImpactIntelligence() {
  const { filters } = useFilters();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Tariff Impact Intelligence
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Context: {filters.level1}
      </p>

      <div className="h-[380px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={tariffImpactData}>
            <XAxis dataKey="category" />
            <YAxis />

            <Tooltip />

            <Bar
              dataKey="impact"
              fill="#7c3aed"
              radius={[8, 8, 0, 0]}
            >
              <LabelList
                dataKey="impact"
                position="top"
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}