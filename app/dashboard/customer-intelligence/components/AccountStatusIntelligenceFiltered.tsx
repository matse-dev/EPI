"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = [
  "#16a34a",
  "#dc2626",
  "#2563eb",
  "#7c3aed",
];

export default function AccountStatusIntelligenceFiltered() {
  const { filters } = useFilters();

  const [accountStatusData, setAccountStatusData] =
    useState<any[]>([]);

  useEffect(() => {
    const province =
      filters.regions.join(",");

    const town =
      filters.zones.join(",");

    const transformer =
      filters.substations.join(",");

    fetch(
      `/api/customer-intelligence?province=${province}&town=${town}&transformer=${transformer}`
    )
      .then((response) => response.json())
      .then((customers) => {
        const totalCustomers =
          customers.length;

        const statuses = [
          "Active",
          "Inactive",
          "Pending",
          "Suspended",
        ];

        const result = statuses.map(
          (status) => {
            const count = customers.filter(
              (c: any) =>
                String(
                  c.AccountStatus
                ).toLowerCase() ===
                status.toLowerCase()
            ).length;

            const percentage =
              totalCustomers > 0
                ? Number(
                    (
                      (count /
                        totalCustomers) *
                      100
                    ).toFixed(1)
                  )
                : 0;

            return {
              status,
              customers: percentage,
            };
          }
        );

        setAccountStatusData(result);
      });
  }, [filters]);

  return (
    <div className="h-[320px]">
      <ResponsiveContainer
        width="100%"
        height="100%"
      >
        <PieChart>
          <Pie
            data={accountStatusData}
            dataKey="customers"
            nameKey="status"
            cx="38%"
            cy="50%"
            innerRadius={70}
            outerRadius={110}
            labelLine={false}
            label={({ percent }) =>
              `${(
                (percent ?? 0) * 100
              ).toFixed(1)}%`
            }
          >
            {accountStatusData.map(
              (_, index) => (
                <Cell
                  key={index}
                  fill={
                    COLORS[
                      index % COLORS.length
                    ]
                  }
                />
              )
            )}
          </Pie>

          <Tooltip />

          <Legend
            layout="vertical"
            verticalAlign="middle"
            align="left"
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}