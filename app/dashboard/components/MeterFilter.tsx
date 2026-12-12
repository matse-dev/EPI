"use client";

import { useEffect, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";
import { useFilters } from "../context/FilterContext";

export default function MeterFilter() {
  const { filters, setFilters } = useFilters();

  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    console.time("MeterFilter");

    fetch("/api/filter-options")
      .then((response) => response.json())
      .then((data) => {
        setOptions(data.meters ?? []);
        console.timeEnd("MeterFilter");
      })
      .catch((error) => {
        console.error(
          "MeterFilter failed:",
          error
        );
        console.timeEnd("MeterFilter");
      });
  }, []);

  return (
    <MultiSelectFilter
      title="Meter"
      options={options}
      selected={filters.meters}
      onChange={(values) =>
        setFilters({
          ...filters,
          meters: values,
        })
      }
    />
  );
}