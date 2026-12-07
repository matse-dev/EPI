import { loadInflation } from "./inflationLoader";

export async function getInflationSummary() {
  const inflation: any[] = await loadInflation();

  const latest =
    inflation[inflation.length - 1];

  const averageInflation =
    inflation.reduce(
      (sum, row) =>
        sum + Number(row.InflationRate || 0),
      0
    ) / inflation.length;

  return {
    recordCount: inflation.length,
    latestMonth: latest.YearMonth,
    inflationRate: latest.InflationRate,
    repoRate: latest.RepoRate,
    averageInflation,
  };
}