"use client";

import { useFilters } from "../../context/FilterContext";

export default function CustomerKPICardsClient() {
  const { filters } = useFilters();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-4">
      <h3 className="text-lg font-bold mb-2">
        Active Dashboard Filters
      </h3>

      <div>Cluster: {filters.level1}</div>
      <div>Region: {filters.level2}</div>
      <div>Zone: {filters.level3}</div>
      <div>Substation: {filters.level4}</div>
      <div>Period: {filters.period}</div>
    </div>
  );
}