"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";

export default function CustomerKPICardsFiltered() {
  const { filters } = useFilters();

  const [kpis, setKpis] = useState<any[]>([]);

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

        const residentialCustomers =
          customers.filter(
            (c: any) =>
              String(
                c.CustomerSegment
              ).toLowerCase() ===
              "residential"
          ).length;

        const commercialCustomers =
          customers.filter(
            (c: any) =>
              String(
                c.CustomerSegment
              ).toLowerCase() ===
              "commercial"
          ).length;

        const industrialCustomers =
          customers.filter(
            (c: any) =>
              String(
                c.CustomerSegment
              ).toLowerCase() ===
              "industrial"
          ).length;

        const activePercent =
          totalCustomers > 0
            ? (
                (activeCustomers /
                  totalCustomers) *
                100
              ).toFixed(1)
            : "0";

        const residentialPercent =
          totalCustomers > 0
            ? (
                (residentialCustomers /
                  totalCustomers) *
                100
              ).toFixed(1)
            : "0";

        const commercialPercent =
          totalCustomers > 0
            ? (
                (commercialCustomers /
                  totalCustomers) *
                100
              ).toFixed(1)
            : "0";

        const industrialPercent =
          totalCustomers > 0
            ? (
                (industrialCustomers /
                  totalCustomers) *
                100
              ).toFixed(1)
            : "0";

        setKpis([
          {
            label: "Total Customers",
            value:
              totalCustomers.toLocaleString(),
          },
          {
            label: "Active Customers",
            value: `${activePercent}%`,
          },
          {
            label: "Residential",
            value: `${residentialPercent}%`,
          },
          {
            label: "Commercial",
            value: `${commercialPercent}%`,
          },
          {
            label: "Industrial",
            value: `${industrialPercent}%`,
          },
        ]);
      });
  }, [filters]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="bg-white rounded-lg shadow border border-slate-200 p-4"
        >
          <p className="text-base font-semibold text-slate-800">
            {kpi.label}
          </p>

          <p className="text-3xl font-bold text-slate-900 mt-2">
            {kpi.value}
          </p>
        </div>
      ))}
    </div>
  );
}