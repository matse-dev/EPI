"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LabelList,
  Legend,
} from "recharts";

export default function DeliveryConsumptionVarianceClient({
  data,
}: {
  data: {
    location: string;
    delivered: number;
    consumed: number;
  }[];
}) {
  return (
    <div className="h-[450px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 20,
            right: 20,
            left: 20,
            bottom: 80,
          }}
        >
          <XAxis
            dataKey="location"
            angle={-90}
            textAnchor="end"
            interval={0}
            height={140}
          />

          <YAxis
            tickFormatter={(value) =>
              Number(value).toLocaleString()
            }
          />

          <Tooltip
            formatter={(value) => [
              Number(value).toLocaleString(),
              "",
            ]}
          />

          <Legend />

          <Bar
            dataKey="delivered"
            fill="#2563eb"
            name="Delivered (MWh)"
            radius={[8, 8, 0, 0]}
          >
            <LabelList
              dataKey="delivered"
              position="center"
              angle={-90}
              fill="#ffffff"
              formatter={(value) =>
                Number(value).toFixed(1)
              }
            />
          </Bar>

          <Bar
            dataKey="consumed"
            fill="#16a34a"
            name="Consumed (MWh)"
            radius={[8, 8, 0, 0]}
          >
            <LabelList
              dataKey="consumed"
              position="center"
              angle={-90}
              fill="#ffffff"
              formatter={(value) =>
                Number(value).toFixed(1)
              }
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
        {data.map((item) => {
          const variance =
            item.delivered > 0
              ? (
                  ((item.delivered -
                    item.consumed) /
                    item.delivered) *
                  100
                ).toFixed(1)
              : "0.0";

          return (
            <div
              key={item.location}
              className="rounded-lg border border-slate-200 p-2"
            >
              <div className="font-medium">
                {item.location}
              </div>

              <div>
                Delivered:{" "}
                {item.delivered.toFixed(1)}
              </div>

              <div>
                Consumed:{" "}
                {item.consumed.toFixed(1)}
              </div>

              <div
                className={
                  Number(variance) > 10
                    ? "text-red-600 font-semibold"
                    : Number(variance) > 5
                    ? "text-amber-600 font-semibold"
                    : "text-green-600 font-semibold"
                }
              >
                Variance: {variance}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}