"use client";

import { useEffect, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import DeliveryConsumptionVarianceClient from "./DeliveryConsumptionVarianceClient";

export default function DeliveryConsumptionVariance() {
  const { filters } = useFilters();

  const [title, setTitle] = useState(
    "Delivery vs Consumption Variance by Province"
  );

  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/hierarchy")
      .then((response) => response.json())
      .then((result) => {
        let hierarchy = result.hierarchy ?? [];

        if (filters.regions.length > 0) {
          hierarchy = hierarchy.filter((item: any) =>
            filters.regions.includes(item.region)
          );
        }

        if (filters.zones.length > 0) {
          hierarchy = hierarchy.filter((item: any) =>
            filters.zones.includes(item.zone)
          );
        }

        if (filters.substations.length > 0) {
          hierarchy = hierarchy.filter((item: any) =>
            filters.substations.includes(
              item.substation
            )
          );
        }

        if (filters.meters.length > 0) {
          hierarchy = hierarchy.filter((item: any) =>
            filters.meters.includes(item.meter)
          );
        }

        let groupField = "region";
        let chartTitle =
          "Delivery vs Consumption Variance by Province";

        if (filters.regions.length > 0) {
          groupField = "zone";
          chartTitle =
            "Delivery vs Consumption Variance by Zone";
        }

        const grouped = hierarchy.reduce(
          (acc: Record<string, any>, item: any) => {
            const key =
              item[groupField] ?? "Unknown";

            if (!acc[key]) {
              acc[key] = {
                location: key,
                delivered: 0,
                consumed: 0,
              };
            }

            acc[key].delivered += 100;
            acc[key].consumed += 95;

            return acc;
          },
          {}
        );

        setTitle(chartTitle);
        setData(Object.values(grouped));
      });
  }, [
    filters.regions,
    filters.zones,
    filters.substations,
    filters.meters,
  ]);

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        {title}
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Compare delivered and consumed energy across the network.
      </p>

      <DeliveryConsumptionVarianceClient
        data={data}
      />
    </div>
  );
}