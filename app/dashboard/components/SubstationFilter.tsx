"use client";

import { useEffect, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";
import { useFilters } from "../context/FilterContext";

export default function SubstationFilter() {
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

        if (filters.zones.length > 0) {
          hierarchy = hierarchy.filter((item: any) =>
            filters.zones.includes(item.zone)
          );
        }

        const transformers = [
          ...new Set(
            hierarchy
              .map((item: any) => item.substation)
              .filter(Boolean)
          ),
        ].sort();

        console.log(
          "Selected Zones:",
          filters.zones
        );

        console.log(
          "Available Transformers:",
          transformers
        );

        setOptions(transformers as string[]);
      });
  }, [filters.regions, filters.zones]);

  return (
    <MultiSelectFilter
      title="Transformer"
      options={options}
      selected={filters.substations}
      onChange={(values) =>
        setFilters({
          ...filters,
          substations: values,
          meters: [],
        })
      }
    />
  );
}