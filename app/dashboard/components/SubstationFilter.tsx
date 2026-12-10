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
        setOptions(
          (data.substations ?? []).filter(
            (x: string) =>
              x !== "All Substations"
          )
        );
      });
  }, []);

  return (
    <MultiSelectFilter
      title="Substation"
      options={options}
      selected={filters.substations}
      onChange={(values) =>
        setFilters({
          ...filters,
          substations: values,
        })
      }
    />
  );
}