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
        Geographic footprint summary driven by selected hierarchy and network assets.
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

      <div className="border border-slate-200 rounded-lg p-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
          <div className="bg-slate-50 rounded-lg p-3 text-center">
            <div className="text-xs text-slate-500">
              Provinces Covered
            </div>
            <div className="text-2xl font-bold text-slate-900">
              9
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-3 text-center">
            <div className="text-xs text-slate-500">
              Towns Covered
            </div>
            <div className="text-2xl font-bold text-slate-900">
              253
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-3 text-center">
            <div className="text-xs text-slate-500">
              Substations
            </div>
            <div className="text-2xl font-bold text-slate-900">
              5 000
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-3 text-center">
            <div className="text-xs text-slate-500">
              Mapped Meters
            </div>
            <div className="text-2xl font-bold text-slate-900">
              50 000
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-semibold text-green-800 mb-2">
              Highest Coverage Regions
            </h3>

            <ul className="space-y-1 text-sm">
              <li>• Gauteng</li>
              <li>• KwaZulu-Natal</li>
              <li>• Western Cape</li>
            </ul>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-800 mb-2">
              Coverage Index
            </h3>

            <div className="text-4xl font-bold text-blue-700">
              98%
            </div>

            <p className="text-sm text-slate-600 mt-2">
              Geographic network coverage across mapped assets.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}