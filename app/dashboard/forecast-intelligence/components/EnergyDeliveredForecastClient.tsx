"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface ForecastRecord {
  ForecastDate: string;
  EnergyDeliveredForecastMWh: number;
  Method: string;
  HistoricalDays: number;
}

interface Props {
  data: ForecastRecord[];
}

export default function EnergyDeliveredForecastClient({
  data,
}: Props) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Energy Delivered Forecast
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Projected daily energy delivery using the
        seven-day moving average baseline.
      </p>

      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#e2e8f0"
            />

            <XAxis
              dataKey="ForecastDate"
              tick={{ fontSize: 11 }}
            />

            <YAxis
              tick={{ fontSize: 11 }}
              tickFormatter={(value) =>
                `${Number(value).toFixed(0)}`
              }
              label={{
                value: "MWh",
                angle: -90,
                position: "insideLeft",
              }}
            />

            <Tooltip
              formatter={(value) => [
                `${Number(value ?? 0).toLocaleString("en-ZA", {
                  maximumFractionDigits: 2,
                })} MWh`,
                "Forecast Energy Delivered",
              ]}
            />

            <Line
              type="monotone"
              dataKey="EnergyDeliveredForecastMWh"
              stroke="#2563eb"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="text-xs text-slate-500 mt-3">
        Baseline statistical forecast. Not yet generated
        by a machine learning model.
      </p>
    </div>
  );
}