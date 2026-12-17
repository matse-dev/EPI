import { loadGDP } from "../loaders/gdpLoader";

interface GDPRecord {
  Year: number;
  Province: string;
  GDPGrowthPct: number;
}

export async function getGDPIntelligence() {
  const rawData = await loadGDP();

  const gdp: GDPRecord[] = rawData
    .map((row: any) => ({
      Year: Number(row.Year),
      Province: String(row.Province || ""),
      GDPGrowthPct: Number(row.GDPGrowthPct),
    }))
    .filter(
      (row) =>
        Number.isFinite(row.Year) &&
        row.Province !== "" &&
        Number.isFinite(row.GDPGrowthPct)
    );

  const latestYear = Math.max(
    ...gdp.map((row) => row.Year)
  );

  const latestData = gdp.filter(
    (row) => row.Year === latestYear
  );

  const averageGrowth = latestData.length
    ? latestData.reduce(
        (sum, row) => sum + row.GDPGrowthPct,
        0
      ) / latestData.length
    : 0;

  return {
    latestYear: Number.isFinite(latestYear)
      ? latestYear
      : null,
    averageGrowth,
    provincialGrowth: latestData.map((row) => ({
      province: row.Province,
      growth: row.GDPGrowthPct,
    })),
    historicalData: gdp,
  };
}