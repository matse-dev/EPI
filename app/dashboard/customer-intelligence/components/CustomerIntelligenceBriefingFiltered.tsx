"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";

export default function CustomerIntelligenceBriefingFiltered() {
  const { filters } = useFilters();

  const [insights, setInsights] = useState<any[]>([]);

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

        const activeCustomers =
          customers.filter(
            (c: any) =>
              String(
                c.AccountStatus
              ).toLowerCase() === "active"
          ).length;

        const provinceMap =
          customers.reduce(
            (
              acc: Record<string, number>,
              customer: any
            ) => {
              const province =
                customer.Province ||
                "Unknown";

              acc[province] =
                (acc[province] || 0) + 1;

              return acc;
            },
            {}
          );

        const topProvince =
          Object.entries(
            provinceMap
          ).sort(
            (a, b) =>
              Number(b[1]) -
              Number(a[1])
          )[0];

        const tariffCount =
          new Set(
            customers.map(
              (c: any) =>
                c.TariffCode
            )
          ).size;

        const industryCount =
          new Set(
            customers.map(
              (c: any) =>
                c.Industry
            )
          ).size;

        setInsights([
          {
            category: "Customer Base",
            description: `${totalCustomers.toLocaleString()} customers are currently registered in the selected area.`,
          },
          {
            category: "Account Health",
            description: `${activeCustomers.toLocaleString()} customer accounts are currently active.`,
          },
          {
            category: "Geographic Footprint",
            description: `Highest customer concentration is in ${topProvince?.[0]}.`,
          },
          {
            category: "Tariff Coverage",
            description: `${tariffCount} tariff categories are represented across the selected customer base.`,
          },
          {
            category: "Industry Coverage",
            description: `${industryCount} industry categories are represented in the selected dataset.`,
          },
        ]);
      });
  }, [filters]);

  return (
    <div className="space-y-4">
      {insights.map((item, index) => (
        <div
          key={index}
          className="border-l-4 border-indigo-600 bg-slate-50 p-4 rounded-r-lg"
        >
          <div className="text-lg font-bold text-slate-900 mb-2">
            {item.category}
          </div>

          <div className="text-base text-slate-800">
            {item.description}
          </div>
        </div>
      ))}
    </div>
  );
}