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
          (data.regions ?? []).filter(
            (x: string) =>
              x !== "All Regions"
          )
        );
      });
  }, []);

  return (
    <MultiSelectFilter
      title="Region"
      options={options}
      selected={filters.regions}
      onChange={(values) =>
        setFilters({
          ...filters,
          regions: values,
          zones: [],
          substations: [],
          meters: [],
        })
      }
    />
  );
}