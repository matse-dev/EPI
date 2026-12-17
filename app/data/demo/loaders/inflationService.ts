import { loadInflation } from "./inflationLoader";

interface InflationRecord {
  YearMonth: string;
  InflationRate: number;
  RepoRate: number;
}

export async function getInflationSummary() {
  const rawData = (await loadInflation()) as Record<
    string,
    unknown
  >[];

  const inflation: InflationRecord[] = rawData
    .map((row) => ({
      YearMonth: String(row.YearMonth ?? "").trim(),
      InflationRate: Number(row.InflationRate),
      RepoRate: Number(row.RepoRate),
    }))
    .filter(
      (row) =>
        /^\d{4}-\d{2}$/.test(row.YearMonth) &&
        Number.isFinite(row.InflationRate)
    )
    .sort((a, b) =>
      a.YearMonth.localeCompare(b.YearMonth)
    );

  const latest = inflation.at(-1);

  const averageInflation = inflation.length
    ? inflation.reduce(
        (sum, row) => sum + row.InflationRate,
        0
      ) / inflation.length
    : null;

  return {
    recordCount: inflation.length,
    latestMonth: latest?.YearMonth ?? null,
    inflationRate: latest?.InflationRate ?? null,
    repoRate:
      latest && Number.isFinite(latest.RepoRate)
        ? latest.RepoRate
        : null,
    averageInflation,
  };
}