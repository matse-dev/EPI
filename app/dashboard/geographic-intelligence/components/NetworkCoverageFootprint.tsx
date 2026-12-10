"use client";

import { useFilters } from "../../context/FilterContext";

export default function NetworkCoverageFootprint() {
  const { filters } = useFilters();

  const industries =
    filters.industries.length > 0
      ? filters.industries.join(", ")
      : "All Industries";

  const regions =
    filters.regions.length > 0
      ? filters.regions.join(", ")
      : "All Regions";

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Network Coverage & Geographic Footprint
      </h2>

      <p className="text-sm text-slate-500 mb-6">
        Future geographic coverage visual driven by
        asset coordinates and hierarchy selections.
      </p>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Selected Industries
          </p>

          <p className="text-xl font-bold text-blue-700">
            {industries}
          </p>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Selected Regions
          </p>

          <p className="text-xl font-bold text-green-700">
            {regions}
          </p>
        </div>
      </div>

      <div className="border-2 border-dashed border-slate-300 rounded-lg h-[260px] flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl font-semibold text-slate-700">
            Geographic Coverage Map
          </p>

          <p className="text-sm text-slate-500 mt-2">
            Region → Zone → Substation → Meter
          </p>

          <p className="text-sm text-slate-500">
            Latitude / Longitude Driven
          </p>
        </div>
      </div>
    </div>
  );
}