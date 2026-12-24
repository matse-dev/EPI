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

interface VarianceRecord {
  location: string;
  delivered: number;
  consumed: number;
}

interface Props {
  data: VarianceRecord[];
}

function formatValue(value: number): string {
  return Number(value).toLocaleString("en-ZA", {
    maximumFractionDigits: 1,
  });
}

export default function DeliveryConsumptionVarianceClient({
  data,
}: Props) {
  return (
    <div className="w-full">
      <div className="h-[360px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            barGap={3}
            barCategoryGap="12%"
            margin={{
              top: 45,
              right: 5,
              left: -35,
              bottom: 45,
            }}
          >
            <XAxis
              dataKey="location"
              angle={-90}
              textAnchor="end"
              interval={0}
              height={105}
              tick={{ fontSize: 13}}
            />

            <YAxis
              tickFormatter={formatValue}
              tick={{ fontSize: 11 }}
              width={65}
            />

            <Tooltip
              formatter={(value, name) => [
                `${formatValue(Number(value))} MWh`,
                name,
              ]}
            />

            <Legend
              verticalAlign="bottom"
              wrapperStyle={{
                fontSize: 15,
              }}
            />

            <Bar
              dataKey="delivered"
              fill="#2563eb"
              name="Delivered (MWh)"
              radius={[5, 5, 0, 0]}
              maxBarSize={32}
            >
              <LabelList
                dataKey="delivered"
                position="top"
                angle={-90}
                offset={20}
                fill="#2563eb"
                fontSize={11}
                formatter={(value) =>
                  formatValue(Number(value))
                }
              />
            </Bar>

            <Bar
              dataKey="consumed"
              fill="#16a34a"
              name="Consumed (MWh)"
              radius={[5, 5, 0, 0]}
              maxBarSize={32}
            >
              <LabelList
                dataKey="consumed"
                position="top"
                angle={-90}
                offset={20}
                fill="#16a34a"
                fontSize={11}
                formatter={(value) =>
                  formatValue(Number(value))
                }
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}