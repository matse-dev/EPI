"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";

export default function TariffIntelligenceFiltered() {
  const { filters } = useFilters();

  const [result, setResult] = useState<any>(null);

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
        const tariffCounts: Record<string, number> = {};

        customers.forEach((customer: any) => {
          const tariff =
            customer.TariffCode || "Unknown";

          tariffCounts[tariff] =
            (tariffCounts[tariff] || 0) + 1;
        });

        const totalCustomers =
          customers.length;

        const tariffDistributionData =
          Object.entries(tariffCounts)
            .map(([tariff, customerCount]) => ({
              tariff,
              customers: Number(customerCount),
              percentage:
                totalCustomers > 0
                  ? (
                      (Number(customerCount) /
                        totalCustomers) *
                      100
                    ).toFixed(1)
                  : "0",
            }))
            .sort(
              (a, b) =>
                b.customers - a.customers
            );

        setResult({
          tariffCount:
            tariffDistributionData.length,
          activeTariffs:
            tariffDistributionData.length,
          totalCustomers,
          tariffDistributionData,
        });
      });
  }, [filters]);

  if (!result) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <div className="mb-6 grid grid-cols-3 gap-4">
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
          <div className="text-base font-bold text-slate-900">
            Tariff Types
          </div>

          <div className="text-3xl font-bold text-blue-700 mt-2">
            {result.tariffCount}
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
          <div className="text-base font-bold text-slate-900">
            Tariffs In Use
          </div>

          <div className="text-3xl font-bold text-green-700 mt-2">
            {result.activeTariffs}
          </div>
        </div>

        <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg">
          <div className="text-base font-bold text-slate-900">
            Customers In Scope
          </div>

          <div className="text-3xl font-bold text-purple-700 mt-2">
            {result.totalCustomers.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <div className="grid grid-cols-3 bg-slate-100 border-b-2 border-slate-300 px-4 py-3">
          <div className="font-bold text-slate-900">
            Tariff
          </div>

          <div className="font-bold text-slate-900 text-right">
            Customers
          </div>

          <div className="font-bold text-slate-900 text-right">
            Share
          </div>
        </div>

        {result.tariffDistributionData.map(
          (item: any) => (
            <div
              key={item.tariff}
              className="grid grid-cols-3 px-4 py-3 border-b border-slate-200 hover:bg-slate-50"
            >
              <div className="font-medium text-slate-800">
                {item.tariff}
              </div>

              <div className="text-right font-semibold text-blue-700">
                {item.customers.toLocaleString()}
              </div>

              <div className="text-right font-semibold text-green-700">
                {item.percentage}%
              </div>
            </div>
          )
        )}
      </div>
    </>
  );
}