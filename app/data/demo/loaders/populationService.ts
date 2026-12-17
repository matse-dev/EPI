import { loadPopulation } from "./populationLoader";

export interface PopulationRecord {
  province: string;
  town: string;
  year: number;
  population: number;
  populationGrowthRate: number;
  households: number;
  urbanisationRate: number;
}

function parseNumber(value: unknown): number {
  if (value === null || value === undefined || value === "") {
    return NaN;
  }

  if (typeof value === "number") {
    return value;
  }

  return Number(
    String(value)
      .replace(/\s/g, "")
      .replace(",", ".")
  );
}

export async function getPopulationSummary() {
  const rawData = (await loadPopulation()) as Record<
    string,
    unknown
  >[];

  const records: PopulationRecord[] = rawData
    .map((row) => ({
      province: String(row.Province ?? "").trim(),
      town: String(row.Town ?? "").trim(),
      year: parseNumber(row.Year),
      population: parseNumber(row.Population),
      populationGrowthRate: parseNumber(
        row.PopulationGrowthRate
      ),
      households: parseNumber(row.Households),
      urbanisationRate: parseNumber(
        row.UrbanisationRate
      ),
    }))
    .filter(
      (row) =>
        row.province !== "" &&
        Number.isFinite(row.year) &&
        Number.isFinite(row.population) &&
        Number.isFinite(row.populationGrowthRate)
    );

  const latestYear = records.length
    ? Math.max(...records.map((row) => row.year))
    : null;

  const latestRecords = records.filter(
    (row) => row.year === latestYear
  );

  const totalPopulation = latestRecords.reduce(
    (sum, row) => sum + row.population,
    0
  );

  const averageGrowth = latestRecords.length
    ? latestRecords.reduce(
        (sum, row) => sum + row.populationGrowthRate,
        0
      ) / latestRecords.length
    : 0;

  return {
    recordCount: records.length,
    latestYear,
    totalPopulation,
    averageGrowth,
    historicalData: records,
  };
}