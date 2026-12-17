"use client";

import { useFilters } from "../../context/FilterContext";

interface GDPRecord {
  Year: number;
  Province: string;
  GDPGrowthPct: number;
}

interface Props {
  gdpData: GDPRecord[];
  inflationRate: number | null;
  populationGrowthRate: number | null;
  weatherRisk: string | null;
  tariffImpact: number | null;
}

export default function ExternalFactorKPICardsClient({
  gdpData,
  inflationRate,
  populationGrowthRate,
  weatherRisk,
  tariffImpact,
}: Props) {
  const { filters } = useFilters();

  const selectedProvinces = filters.regions;

  const matchingGDP = gdpData.filter(
    (row) =>
      Number.isFinite(row.Year) &&
      Number.isFinite(row.GDPGrowthPct) &&
      (
        selectedProvinces.length === 0
          ? row.Province === "South Africa"
          : selectedProvinces.includes(row.Province)
      )
  );

  const latestYear = matchingGDP.length
    ? Math.max(...matchingGDP.map((row) => row.Year))
    : null;

  const latestGDP = matchingGDP.filter(
    (row) => row.Year === latestYear
  );

  const gdpGrowth = latestGDP.length
    ? latestGDP.reduce(
        (sum, row) => sum + row.GDPGrowthPct,
        0
      ) / latestGDP.length
    : null;

  const gdpLabel =
    selectedProvinces.length === 0
      ? "GDP Growth (National)"
      : selectedProvinces.length === 1
        ? "GDP Growth (Province)"
        : "GDP Growth (Selected Provinces Average)";

  const kpis = [
    {
      label: "Inflation (National)",
      value:
        inflationRate !== null
          ? `${inflationRate.toFixed(2)}%`
          : "N/A",
    },
    {
      label: gdpLabel,
      value:
        gdpGrowth !== null
          ? `${gdpGrowth.toFixed(2)}%`
          : "N/A",
    },
    {
      label: "Population Growth",
      value:
        populationGrowthRate !== null
          ? `${populationGrowthRate.toFixed(2)}%`
          : "N/A",
    },
    {
      label: "Weather Risk",
      value: weatherRisk ?? "N/A",
    },
    {
      label: "Tariff Impact",
      value:
        tariffImpact !== null
          ? `${tariffImpact.toFixed(2)}%`
          : "N/A",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="bg-white rounded-lg shadow border border-slate-200 p-4"
        >
          <p className="text-sm text-slate-600">
            {kpi.label}
          </p>

          <p className="text-2xl font-bold text-slate-900 mt-2">
            {kpi.value}
          </p>
        </div>
      ))}
    </div>
  );
}