"use client";

import { useFilters } from "../../context/FilterContext";

interface GDPRecord {
  Year: number;
  Province: string;
  GDPGrowthPct: number;
}

interface PopulationRecord {
  province: string;
  year: number;
  population: number;
  populationGrowthRate: number;
}

interface WeatherRecord {
  province: string;
  temperature: number | null;
  humidity: number | null;
  rainfall: number | null;
}

interface TariffRecord {
  CustomerSegment?: string;
  EnergyChargePerKWh?: number | string;
  Status?: string;
}

interface Props {
  inflationRate: number | null;
  gdpData: GDPRecord[];
  populationData: PopulationRecord[];
  weatherData: WeatherRecord[];
  tariffData: TariffRecord[];
}

function parseNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed =
    typeof value === "number"
      ? value
      : Number(
          String(value).replace(/\s/g, "").replace(",", ".")
        );

  return Number.isFinite(parsed) ? parsed : null;
}

export default function ExternalFactorsBriefingClient({
  inflationRate,
  gdpData,
  populationData,
  weatherData,
  tariffData,
}: Props) {
  const { filters } = useFilters();

  const selectedProvinces = filters.regions;

  const contextLabel =
    selectedProvinces.length > 0
      ? selectedProvinces.join(", ")
      : "All Provinces";

  // GDP: selected provinces or national record
  const filteredGDP = gdpData.filter(
    (row) =>
      Number.isFinite(row.Year) &&
      Number.isFinite(row.GDPGrowthPct) &&
      (selectedProvinces.length > 0
        ? selectedProvinces.includes(row.Province)
        : row.Province === "South Africa")
  );

  const latestGDPYear = filteredGDP.length
    ? Math.max(...filteredGDP.map((row) => row.Year))
    : null;

  const latestGDP = filteredGDP.filter(
    (row) => row.Year === latestGDPYear
  );

  const gdpGrowth = latestGDP.length
    ? latestGDP.reduce(
        (sum, row) => sum + row.GDPGrowthPct,
        0
      ) / latestGDP.length
    : null;

  // Population: latest available year and selected geography
  const filteredPopulation = populationData.filter(
    (row) =>
      Number.isFinite(row.year) &&
      Number.isFinite(row.population) &&
      (selectedProvinces.length === 0 ||
        selectedProvinces.includes(row.province))
  );

  const latestPopulationYear = filteredPopulation.length
    ? Math.max(...filteredPopulation.map((row) => row.year))
    : null;

  const latestPopulation = filteredPopulation.filter(
    (row) => row.year === latestPopulationYear
  );

  const validGrowth = latestPopulation.filter(
    (row) =>
      Number.isFinite(row.populationGrowthRate) &&
      row.population > 0
  );

  const populationWeight = validGrowth.reduce(
    (sum, row) => sum + row.population,
    0
  );

  const populationGrowth =
    populationWeight > 0
      ? validGrowth.reduce(
          (sum, row) =>
            sum +
            row.populationGrowthRate * row.population,
          0
        ) / populationWeight
      : null;

  // Weather: selected provinces
  const filteredWeather = weatherData.filter(
    (row) =>
      selectedProvinces.length === 0 ||
      selectedProvinces.includes(row.province)
  );

  function weatherAverage(
    field: "temperature" | "humidity" | "rainfall"
  ): number | null {
    const values = filteredWeather
      .map((row) => row[field])
      .filter(
        (value): value is number =>
          value !== null && Number.isFinite(value)
      );

    return values.length
      ? values.reduce((sum, value) => sum + value, 0) /
          values.length
      : null;
  }

  const temperature = weatherAverage("temperature");
  const humidity = weatherAverage("humidity");
  const rainfall = weatherAverage("rainfall");

  // Tariffs: actual active rates, not geographic impact
  const activeRates = tariffData
    .filter(
      (row) =>
        String(row.Status ?? "").toLowerCase() === "active"
    )
    .map((row) => parseNumber(row.EnergyChargePerKWh))
    .filter(
      (value): value is number =>
        value !== null && value >= 0
    );

  const minRate = activeRates.length
    ? Math.min(...activeRates)
    : null;

  const maxRate = activeRates.length
    ? Math.max(...activeRates)
    : null;

  const insights = [
    {
      title: "Inflation Intelligence",
      text:
        inflationRate !== null
          ? `Latest available national inflation rate: ${inflationRate.toFixed(2)}%. Inflation may influence electricity affordability and operating costs.`
          : "National inflation data is unavailable.",
    },
    {
      title: "GDP Intelligence",
      text:
        gdpGrowth !== null
          ? `GDP growth for ${contextLabel}: ${gdpGrowth.toFixed(2)}% (${latestGDPYear}). ${
              selectedProvinces.length > 1
                ? "This is an unweighted average of the selected provinces."
                : "Economic activity is a potential driver of electricity demand."
            }`
          : `GDP growth data is unavailable for ${contextLabel}.`,
    },
    {
      title: "Population Intelligence",
      text:
        populationGrowth !== null
          ? `Population-weighted average growth for ${contextLabel}: ${populationGrowth.toFixed(2)}% (${latestPopulationYear}). Population changes may influence future electricity demand.`
          : `Population growth data is unavailable for ${contextLabel}.`,
    },
    {
      title: "Weather Intelligence",
      text:
        temperature !== null &&
        humidity !== null &&
        rainfall !== null
          ? `${contextLabel}: Average temperature ${temperature.toFixed(1)}°C, humidity ${humidity.toFixed(1)}%, and rainfall ${rainfall.toFixed(1)} per record. Weather conditions may influence electricity consumption patterns.`
          : `Insufficient weather observations for ${contextLabel}.`,
    },
    {
      title: "Tariff Intelligence",
      text:
        minRate !== null && maxRate !== null
          ? `Available active energy charges range from R${minRate.toFixed(2)} to R${maxRate.toFixed(2)}/kWh across tariff categories. Regional tariff impact cannot yet be determined from the tariff dataset.`
          : "Active tariff rates are unavailable.",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        External Factors Intelligence
      </h2>

      <p className="text-sm text-slate-600 mb-4">
        Analytical briefing | {contextLabel}
      </p>

      <div className="space-y-3">
        {insights.map((insight) => (
          <div
            key={insight.title}
            className="border-l-4 border-blue-500 bg-slate-50 p-3 rounded-r"
          >
            <h3 className="font-semibold text-slate-900 mb-1">
              {insight.title}
            </h3>

            <p className="text-sm text-slate-700">
              {insight.text}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Insights describe available data and potential energy
        relationships. They are not predictive model outputs.
      </p>
    </div>
  );
}