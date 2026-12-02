"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from "recharts";

import { anomalyTrendData } from "../data/anomalyTrendData";

export default function AnomalyTrendChart() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Anomaly Trend
      </h2>

      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={anomalyTrendData}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="month" />

            <YAxis />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="anomalies"
              stroke="#2563eb"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}