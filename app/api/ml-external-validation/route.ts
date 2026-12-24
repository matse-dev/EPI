import { NextResponse } from "next/server";

import {
  getMLExternalFactorsData,
} from "@/app/data/demo/services/mlExternalFactorsService";

export const runtime = "nodejs";

export async function GET() {
  try {
    const records = await getMLExternalFactorsData();

    const total = records.length;

    const count = (
      predicate: (record: (typeof records)[number]) => boolean
    ) => records.filter(predicate).length;

    const percentage = (value: number) =>
      total > 0
        ? Number(((value / total) * 100).toFixed(2))
        : 0;

    const weather = count((r) => r.WeatherMatched);
    const gdp = count((r) => r.GDPMatched);
    const inflation = count((r) => r.InflationMatched);
    const population = count((r) => r.PopulationMatched);
    const socioeconomic = count(
      (r) => r.SocioeconomicMatched
    );
    const tariffs = count((r) => r.TariffMatched);
    const verifiedTariffs = count(
      (r) => r.TariffPriceVerified
    );

    return NextResponse.json({
      success: true,
      TotalRecords: total,

      MatchingSummary: {
        Weather: {
          Matched: weather,
          Percentage: percentage(weather),
        },
        GDP: {
          Matched: gdp,
          Percentage: percentage(gdp),
        },
        Inflation: {
          Matched: inflation,
          Percentage: percentage(inflation),
        },
        Population: {
          Matched: population,
          Percentage: percentage(population),
        },
        Socioeconomic: {
          Matched: socioeconomic,
          Percentage: percentage(socioeconomic),
        },
        Tariffs: {
          Matched: tariffs,
          Percentage: percentage(tariffs),
        },
        VerifiedTariffPrices: {
          Matched: verifiedTariffs,
          Percentage: percentage(verifiedTariffs),
        },
      },

      SampleRecords: records.slice(0, 3).map((r) => ({
        Date: r.Date,
        Province: r.Province,
        Town: r.Town,
        TransformerID: r.TransformerID,
        FeederID: r.FeederID,
        TariffCode: r.TariffCode,

        TotalKWh: r.TotalKWh,
        AverageDemandKW: r.AverageDemandKW,

        WeatherMatchLevel: r.WeatherMatchLevel,
        AverageTemperature: r.AverageTemperature,

        GDPGrowthPct: r.GDPGrowthPct,
        InflationRate: r.InflationRate,
        Population: r.Population,
        UnemploymentRate: r.UnemploymentRate,

        TariffMatched: r.TariffMatched,
        TariffPriceVerified: r.TariffPriceVerified,
      })),
    });
  } catch (error) {
    console.error("ML External Validation Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "ML external validation failed",
      },
      { status: 500 }
    );
  }
}