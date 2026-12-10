"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import IndustryDistributionClient from "./IndustryDistributionClient";

export default function IndustryDistributionFiltered() {
  const { filters } = useFilters();

  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    const province =
      filters.regions[0] ?? "";

    const town =
      filters.zones[0] ?? "";

    const transformer =
      filters.substations[0] ?? "";

    fetch(
      `/api/customer-intelligence?province=${province}&town=${town}&transformer=${transformer}`
    )
      .then((response) => response.json())
      .then((customers) => {
        const grouped = customers.reduce(
          (
            acc: Record<string, number>,
            customer: any
          ) => {
            const industry =
              customer.Industry || "Unknown";

            acc[industry] =
              (acc[industry] || 0) + 1;

            return acc;
          },
          {}
        );

        const chartData = Object.entries(
          grouped
        ).map(
          ([industry, customers]) => ({
            industry,
            customers,
          })
        );

        setData(chartData);
      });
  }, [filters]);

  return (
    <IndustryDistributionClient
      data={data}
    />
  );
}