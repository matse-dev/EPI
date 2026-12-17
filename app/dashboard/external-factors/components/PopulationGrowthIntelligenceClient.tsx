"use client";

import { useFilters } from "../../context/FilterContext";

interface PopulationRecord {
  province: string;
  town: string;
  year: number;
  population: number;
  populationGrowthRate: number;
  households: number;
  urbanisationRate: number;
}

interface Props {
  data: PopulationRecord[];
}

export default function PopulationGrowthIntelligenceClient({
  data,
}: Props) {
  const { filters } = useFilters();

  const selectedProvinces = filters.regions;

  const filteredData = data.filter(
    (row) =>
      Number.isFinite(row.year) &&
      Number.isFinite(row.population) &&
      (
        selectedProvinces.length === 0 ||
        selectedProvinces.includes(row.province)
      )
  );

  const latestYear = filteredData.length
    ? Math.max(...filteredData.map((row) => row.year))
    : null;

  const latestRecords = filteredData.filter(
    (row) => row.year === latestYear
  );

  const totalPopulation = latestRecords.reduce(
    (sum, row) => sum + row.population,
    0
  );

  const validGrowthRecords = latestRecords.filter(
    (row) => Number.isFinite(row.populationGrowthRate)
  );

  const growthPopulation = validGrowthRecords.reduce(
    (sum, row) => sum + row.population,
    0
  );

  const averageGrowth =
    growthPopulation > 0
      ? validGrowthRecords.reduce(
          (sum, row) =>
            sum +
            row.populationGrowthRate * row.population,
          0
        ) / growthPopulation
      : null;

  const contextLabel =
    selectedProvinces.length > 0
      ? selectedProvinces.join(", ")
      : "All Provinces";

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Population Growth Intelligence
      </h2>

      <p className="text-sm text-slate-600 mb-4">
        Region: {contextLabel}
      </p>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Records
          </div>

          <div className="text-xl font-bold text-slate-900">
            {filteredData.length.toLocaleString()}
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Latest Year
          </div>

          <div className="text-xl font-bold text-slate-900">
            {latestYear ?? "N/A"}
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Weighted Growth
          </div>

          <div className="text-xl font-bold text-slate-900">
            {averageGrowth !== null
              ? `${averageGrowth.toFixed(2)}%`
              : "N/A"}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between border-b pb-2">
          <span className="text-slate-700">
            Population
          </span>

          <span className="font-semibold text-slate-900">
            {latestRecords.length > 0
              ? Math.round(totalPopulation).toLocaleString()
              : "N/A"}
          </span>
        </div>

        <div className="flex justify-between border-b pb-2">
          <span className="text-slate-700">
            Growth %
          </span>

          <span className="font-semibold text-slate-900">
            {averageGrowth !== null
              ? `${averageGrowth.toFixed(2)}%`
              : "N/A"}
          </span>
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Figures represent available geographic records
        for the latest reporting year.
      </p>
    </div>
  );
}