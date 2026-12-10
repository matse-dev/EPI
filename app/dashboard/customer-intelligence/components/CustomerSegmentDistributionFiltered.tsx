"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import CustomerSegmentDistributionClient from "./CustomerSegmentDistributionClient";

export default function CustomerSegmentDistributionFiltered() {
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
            const segment =
              customer.CustomerSegment ||
              "Unknown";

            acc[segment] =
              (acc[segment] || 0) + 1;

            return acc;
          },
          {}
        );

        const chartData = Object.entries(
          grouped
        ).map(
          ([segment, customers]) => ({
            segment,
            customers,
          })
        );

        setData(chartData);
      });
  }, [filters]);

  return (
    <CustomerSegmentDistributionClient
      data={data}
    />
  );
}