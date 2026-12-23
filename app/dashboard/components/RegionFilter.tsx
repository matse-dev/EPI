"use client";

import { useEffect, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";
import { useFilters } from "../context/FilterContext";

export default function RegionFilter() {
  const { filters, setFilters } = useFilters();

  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/hierarchy")
      .then((response) => response.json())
      .then((data) => {
        setOptions(
          (data.regions ?? [])
            .filter(
              (value: string) =>
                value &&
                value !== "All Regions"
            )
            .sort()
        );
      })
      .catch((error) => {
        console.error(
          "Failed to load regions:",
          error
        );
      });
  }, []);

  return (
    <MultiSelectFilter
      title="Region"
      options={options}
      selected={filters.regions}
      onChange={(values) =>
        setFilters((previous) => ({
          ...previous,

          // Selected regions
          regions: values,

          // Reset downstream customer geography
          zones: [],
          substations: [],
          meters: [],

          // Reset downstream network geography
          executiveFeeders: [],
          deliveryFeeders: [],
          deliverySubstations: [],
          deliveryMeters: [],
          deliveryCNCs: [],
          deliveryOUs: [],
          deliveryClusters: [],
        }))
      }
    />
  );
}