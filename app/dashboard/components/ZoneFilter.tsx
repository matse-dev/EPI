"use client";

import { useEffect, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";
import { useFilters } from "../context/FilterContext";

export default function ZoneFilter() {
  const { filters, setFilters } = useFilters();

  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/hierarchy")
      .then((response) => response.json())
      .then((data) => {
        let hierarchy = data.hierarchy ?? [];

        if (filters.regions.length > 0) {
          hierarchy = hierarchy.filter((item: any) =>
            filters.regions.includes(item.region)
          );
        }

        const zones = [
          ...new Set(
            hierarchy
              .map((item: any) => item.zone)
              .filter(Boolean)
          ),
        ].sort() as string[];

        setOptions(zones);
      })
      .catch((error) => {
        console.error("Failed to load zones:", error);
      });
  }, [filters.regions]);

  return (
    <MultiSelectFilter
      title="Zone"
      options={options}
      selected={filters.zones}
      onChange={(values) =>
        setFilters((previous) => ({
          ...previous,
          zones: values,
          substations: [],
          meters: [],
          executiveFeeders: [],
          deliveryFeeders: [],
          deliverySubstations: [],
          deliveryMeters: [],
        }))
      }
    />
  );
}