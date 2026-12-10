"use client";

import { useEffect, useState } from "react";
import MultiSelectFilter from "./MultiSelectFilter";
import { useFilters } from "../context/FilterContext";

export default function IndustryFilter() {
  const { filters, setFilters } = useFilters();

  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/filter-options")
      .then((response) => response.json())
      .then((data) => {
        setOptions(data.industries ?? []);
      });
  }, []);

  return (
    <MultiSelectFilter
      title="Industry"
      options={options}
      selected={filters.industries}
      onChange={(values) =>
        setFilters({
          ...filters,
          industries: values,
        })
      }
    />
  );
}
