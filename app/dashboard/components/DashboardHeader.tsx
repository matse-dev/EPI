"use client";

import IndustryFilter from "./IndustryFilter";
import RegionFilter from "./RegionFilter";
import ZoneFilter from "./ZoneFilter";
import SubstationFilter from "./SubstationFilter";
import MeterFilter from "./MeterFilter";
import AssetStatusFilter from "./AssetStatusFilter";

export default function DashboardHeader() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">

      <div className="mb-4">
        <h2 className="text-lg font-bold text-slate-900">
          Analysis Filters
        </h2>

        <p className="text-sm text-slate-600">
          Industry, geography, meter and asset status filters
        </p>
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