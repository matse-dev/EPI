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
        setOptions(
          (data.zones ?? []).filter(
            (x: string) => x !== "All Zones"
          )
        );
      });
  }, []);

  return (
    <MultiSelectFilter
      title="Zone"
      options={options}
      selected={filters.zones}
      onChange={(values) =>
        setFilters({
          ...filters,
          zones: values,
        })
      }
    />
  );
}
