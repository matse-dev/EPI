"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";

export default function CustomerIntelligenceBriefingFiltered() {
  const { filters } = useFilters();

  const [insights, setInsights] = useState<any[]>([]);

  useEffect(() => {
    const province = filters.regions.join(",");
    const town = filters.zones.join(",");
    const transformer =
      filters.substations.join(",");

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

        const industries =
          new Set(
            customers.map(
              (c: any) => c.Industry
            )
          ).size;

        const tariffs =
          new Set(
            customers.map(
              (c: any) => c.TariffCode
            )
          ).size;

        const provinces =
          new Set(
            customers.map(
              (c: any) => c.Province
            )
          ).size;

        setInsights([
          {
            title: "Customer Base",
            value: `${totalCustomers.toLocaleString()} customers are currently within the selected footprint.`,
          },
          {
            title: "Account Health",
            value: `${activeCustomers.toLocaleString()} accounts are currently active.`,
          },
          {
            title: "Industry Coverage",
            value: `${industries} industry categories are represented.`,
          },
          {
            title: "Tariff Coverage",
            value: `${tariffs} tariff categories are represented.`,
          },
          {
            title: "Geographic Coverage",
            value: `${provinces} provinces are represented in the selected data.`,
          },
        ]);
      });
  }, [filters]);

  return (
    <div className="space-y-4">
      {insights.map((item) => (
        <div
          key={item.title}
          className="border-l-4 border-indigo-600 bg-slate-50 p-4 rounded-r-lg"
        >
          <div className="font-bold text-slate-900">
            {item.title}
          </div>

          <div className="text-slate-700 mt-1">
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
}