"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import { revenueRecoveryTrendData } from "../data/revenueRecoveryTrendData";

export default function RevenueRecoveryTrendChart() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Revenue Recovery Opportunities
      </h2>

      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={revenueRecoveryTrendData}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="month" />

            <YAxis />

            <Tooltip
              formatter={(value) => [
                `R${value}M`,
                "Opportunity Value",
              ]}
            />

            <Area
              type="monotone"
              dataKey="opportunities"
              stroke="#16a34a"
              fill="#86efac"
              strokeWidth={3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}