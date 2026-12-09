"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";

export default function AccountStatusIntelligenceFiltered() {
  const { filters } = useFilters();

  const [accountStatusData, setAccountStatusData] =
    useState<any[]>([]);

  useEffect(() => {
    const province =
      filters.level2 === "All Regions"
        ? ""
        : filters.level2;

    const town =
      filters.level3 === "All Zones"
        ? ""
        : filters.level3;

    const transformer =
      filters.level4 === "All Substations"
        ? ""
        : filters.level4;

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
    <div className="space-y-3">
      {accountStatusData.map((item) => (
        <div
          key={item.status}
          className="flex justify-between border-b border-slate-200 pb-2"
        >
          <span>{item.status}</span>

          <span className="font-bold">
            {item.customers}%
          </span>
        </div>
      ))}
    </div>
  );
}
