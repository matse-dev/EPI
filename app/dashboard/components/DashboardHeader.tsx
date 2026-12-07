"use client";

import { useFilters } from "../context/FilterContext";
import { hierarchyConfiguration } from "../data/hierarchyConfiguration";

export default function DashboardHeader() {
  const { filters, setFilters } = useFilters();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">

        <select
          className="border border-slate-300 rounded-lg p-2"
          value={filters.level1}
          onChange={(e) =>
            setFilters({
              ...filters,
              level1: e.target.value,
            })
          }
        >
          {hierarchyConfiguration.level1Values.map((item) => (
            <option
              key={item}
              value={item}
            >
              {item}
            </option>
          ))}
        </select>

        <select
          className="border border-slate-300 rounded-lg p-2"
          value={filters.level2}
          onChange={(e) =>
            setFilters({
              ...filters,
              level2: e.target.value,
            })
          }
        >
          {hierarchyConfiguration.level2Values.map((item) => (
            <option
              key={item}
              value={item}
            >
              {item}
            </option>
          ))}
        </select>

        <select
          className="border border-slate-300 rounded-lg p-2"
          value={filters.level3}
          onChange={(e) =>
            setFilters({
              ...filters,
              level3: e.target.value,
            })
          }
        >
          {hierarchyConfiguration.level3Values.map((item) => (
            <option
              key={item}
              value={item}
            >
              {item}
            </option>
          ))}
        </select>

        <select
          className="border border-slate-300 rounded-lg p-2"
          value={filters.level4}
          onChange={(e) =>
            setFilters({
              ...filters,
              level4: e.target.value,
            })
          }
        >
          {hierarchyConfiguration.level4Values.map((item) => (
            <option
              key={item}
              value={item}
            >
              {item}
            </option>
          ))}
        </select>

        <select
          className="border border-slate-300 rounded-lg p-2"
          value={filters.period}
          onChange={(e) =>
            setFilters({
              ...filters,
              period: e.target.value,
            })
          }
        >
          <option value="Last 30 Days">
            Last 30 Days
          </option>

          <option value="Last 90 Days">
            Last 90 Days
          </option>

          <option value="YTD">
            YTD
          </option>
        </select>

      </div>

      <div className="mt-4 text-sm text-slate-600">
        Cluster: {filters.level1} |
        Region: {filters.level2} |
        Zone: {filters.level3} |
        Substation: {filters.level4} |
        Period: {filters.period}
      </div>
    </div>
  );
}