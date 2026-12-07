"use client";

import { useFilters } from "../context/FilterContext";

export default function GlobalFilterBar() {
  const { filters, setFilters } = useFilters();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">

        <select
          className="border rounded-lg p-2"
          value={filters.level1}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              level1: e.target.value,
            }))
          }
        >
          <option>All Clusters</option>
          <option>Cluster A</option>
          <option>Cluster B</option>
          <option>Cluster C</option>
        </select>

        <select
          className="border rounded-lg p-2"
          value={filters.level2}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              level2: e.target.value,
            }))
          }
        >
          <option>All Regions</option>
          <option>Gauteng</option>
          <option>Limpopo</option>
          <option>Mpumalanga</option>
          <option>North West</option>
        </select>

        <select
          className="border rounded-lg p-2"
          value={filters.level3}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              level3: e.target.value,
            }))
          }
        >
          <option>All Zones</option>
          <option>Zone 1</option>
          <option>Zone 2</option>
          <option>Zone 3</option>
        </select>

        <select
          className="border rounded-lg p-2"
          value={filters.level4}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              level4: e.target.value,
            }))
          }
        >
          <option>All Substations</option>
          <option>SUB-0001</option>
          <option>SUB-0002</option>
          <option>SUB-0003</option>
        </select>

        <select
          className="border rounded-lg p-2"
          value={filters.period}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              period: e.target.value,
            }))
          }
        >
          <option>Last 30 Days</option>
          <option>Last 90 Days</option>
          <option>Last 6 Months</option>
          <option>Last 12 Months</option>
        </select>

      </div>
    </div>
  );
}