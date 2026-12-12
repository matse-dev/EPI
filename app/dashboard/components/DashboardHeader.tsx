"use client";

import IndustryFilter from "./IndustryFilter";
import RegionFilter from "./RegionFilter";
import ZoneFilter from "./ZoneFilter";
import SubstationFilter from "./SubstationFilter";
import MeterFilter from "./MeterFilter";
import AssetStatusFilter from "./AssetStatusFilter";

import { useFilters } from "../context/FilterContext";
import { defaultFilterContext } from "../data/defaultFilterContext";

export default function DashboardHeader() {
  const { setFilters } = useFilters();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Analysis Filters
          </h2>

          <p className="text-sm text-slate-600">
            Industry, geography, meter and asset status filters
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setFilters(defaultFilterContext)
          }
          className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition"
        >
          Reset Filters
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <IndustryFilter />
        <RegionFilter />
        <ZoneFilter />
        <SubstationFilter />
        <MeterFilter />
        <AssetStatusFilter />
      </div>
    </div>
  );
}