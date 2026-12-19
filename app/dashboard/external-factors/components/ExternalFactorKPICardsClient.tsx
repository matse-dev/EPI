"use client";

import { useFilters } from "../../context/FilterContext";

interface GDPRecord {
  Year: number;
  Province: string;
  GDPGrowthPct: number;
}

interface PopulationRecord {
  province: string;
  town: string;
  year: number;
  population: number;
  populationGrowthRate: number;
  households: number;
  urbanisationRate: number;
}

interface WeatherRecord {
  dateTime: string;
  province: string;
  town: string;
  temperature: number | null;
  humidity: number | null;
  rainfall: number | null;
  windSpeed: number | null;
  solarRadiation: number | null;
  weatherCondition: string;
  season: string;
}

interface Props {
  gdpData: GDPRecord[];
  populationData?: PopulationRecord[];
  weatherData?: WeatherRecord[];
  inflationRate: number | null;
  populationGrowthRate: number | null;
  weatherRisk: string | null;
  tariffImpact: number | null;
}

export default function ExternalFactorKPICardsClient({
  gdpData,
  populationData = [],
  weatherData = [],
  inflationRate,
  tariffImpact,
}: Props) {
  const { filters } = useFilters();

  const selectedProvinces = filters.regions;

  // GDP Intelligence
  const matchingGDP = gdpData.filter(
    (row) =>
      Number.isFinite(row.Year) &&
      Number.isFinite(row.GDPGrowthPct) &&
      (selectedProvinces.length === 0
        ? row.Province === "South Africa"
        : selectedProvinces.includes(row.Province))
  );

  const latestGDPYear = matchingGDP.length
    ? Math.max(...matchingGDP.map((row) => row.Year))
    : null;

  const latestGDP = matchingGDP.filter(
    (row) => row.Year === latestGDPYear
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

  // Population Intelligence
  const filteredPopulation = populationData.filter(
    (row) =>
      Number.isFinite(row.year) &&
      Number.isFinite(row.population) &&
      row.population > 0 &&
      Number.isFinite(row.populationGrowthRate) &&
      (selectedProvinces.length === 0 ||
        selectedProvinces.includes(row.province))
  );

  const latestPopulationYear = filteredPopulation.length
    ? Math.max(...filteredPopulation.map((row) => row.year))
    : null;

  const latestPopulation = filteredPopulation.filter(
    (row) => row.year === latestPopulationYear
  );

  const populationWeight = latestPopulation.reduce(
    (sum, row) => sum + row.population,
    0
  );

  const calculatedPopulationGrowth =
    populationWeight > 0
      ? latestPopulation.reduce(
          (sum, row) =>
            sum +
            row.populationGrowthRate * row.population,
          0
        ) / populationWeight
      : null;

  const populationLabel =
    selectedProvinces.length === 0
      ? "Population Growth (Available Areas)"
      : selectedProvinces.length === 1
        ? "Population Growth (Province)"
        : "Population Growth (Selected Provinces)";

  // Weather Intelligence: observed precipitation conditions
  const filteredWeather = weatherData.filter(
    (row) =>
      selectedProvinces.length === 0 ||
      selectedProvinces.includes(row.province)
  );

  const validWeather = filteredWeather.filter(
    (row) =>
      Number.isFinite(row.rainfall) ||
      row.weatherCondition.trim() !== ""
  );

  const wetObservations = validWeather.filter(
    (row) => {
      const condition = row.weatherCondition.toLowerCase();

      return (
        (row.rainfall !== null &&
          Number.isFinite(row.rainfall) &&
          row.rainfall > 0) ||
        condition.includes("rain") ||
        condition.includes("storm")
      );
    }
  );

  const rainExposure =
    validWeather.length > 0
      ? (wetObservations.length / validWeather.length) * 100
      : null;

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
      label: populationLabel,
      value:
        calculatedPopulationGrowth !== null
          ? `${calculatedPopulationGrowth.toFixed(2)}%`
          : "N/A",
    },
    {
      label: "Rain Exposure (Observed)",
      value:
        rainExposure !== null
          ? `${rainExposure.toFixed(1)}%`
          : "N/A",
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