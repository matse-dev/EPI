import { loadPopulation } from "./populationLoader";

export async function getPopulationSummary() {
  const population: any[] = await loadPopulation();

  const latestYear = Math.max(
    ...population.map((p) => Number(p.Year))
  );

  const latestRecords = population.filter(
    (p) => Number(p.Year) === latestYear
  );

  const totalPopulation = latestRecords.reduce(
    (sum, row) => sum + Number(row.Population || 0),
    0
  );

  const averageGrowth =
    latestRecords.reduce(
      (sum, row) =>
        sum + Number(row.PopulationGrowthRate || 0),
      0
    ) / latestRecords.length;

  return {
    recordCount: population.length,
    latestYear,
    totalPopulation,
    averageGrowth,
  };
}