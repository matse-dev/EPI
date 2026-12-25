import { NextResponse } from "next/server";

import {
  getMLExternalFactorsData,
} from "@/app/data/demo/services/mlExternalFactorsService";

export const runtime = "nodejs";

export async function GET() {
  try {
    const records = await getMLExternalFactorsData();

    const total = records.length;

    type RecordType = (typeof records)[number];

    const count = (
      predicate: (record: RecordType) => boolean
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

    // Population matching diagnostics
    const populationMatched = count(
      (r) => r.PopulationMatchStatus === "MATCHED"
    );

    const populationDuplicate = count(
      (r) => r.PopulationMatchStatus === "DUPLICATE"
    );

    const populationUnmatched = count(
      (r) => r.PopulationMatchStatus === "UNMATCHED"
    );

    // Group unmatched population records by location
    const unmatchedLocationMap = new Map<
      string,
      {
        Province: string;
        Town: string;
        Records: number;
        Years: Set<string>;
      }
    >();

    for (const record of records) {
      if (record.PopulationMatchStatus !== "UNMATCHED") {
        continue;
      }

      const province = String(
        record.Province ?? ""
      ).trim();

      const town = String(
        record.Town ?? ""
      ).trim();

      const year = String(record.Date).slice(0, 4);

      const locationKey = [
        province.toLowerCase(),
        town.toLowerCase(),
      ].join("|");

      const existing = unmatchedLocationMap.get(
        locationKey
      );

      if (existing) {
        existing.Records += 1;
        existing.Years.add(year);
      } else {
        unmatchedLocationMap.set(locationKey, {
          Province: province,
          Town: town,
          Records: 1,
          Years: new Set([year]),
        });
      }
    }

    const unmatchedLocations = Array.from(
      unmatchedLocationMap.values()
    )
      .map((location) => ({
        Province: location.Province,
        Town: location.Town,
        Records: location.Records,
        Years: Array.from(location.Years).sort(),
      }))
      .sort((a, b) => b.Records - a.Records);

    // Population match status by year
    const populationYearMap = new Map<
      string,
      {
        Total: number;
        Matched: number;
        Duplicate: number;
        Unmatched: number;
      }
    >();

    for (const record of records) {
      const year = String(record.Date).slice(0, 4);

      if (!populationYearMap.has(year)) {
        populationYearMap.set(year, {
          Total: 0,
          Matched: 0,
          Duplicate: 0,
          Unmatched: 0,
        });
      }

      const summary = populationYearMap.get(year)!;

      summary.Total += 1;

      if (record.PopulationMatchStatus === "MATCHED") {
        summary.Matched += 1;
      } else if (
        record.PopulationMatchStatus === "DUPLICATE"
      ) {
        summary.Duplicate += 1;
      } else {
        summary.Unmatched += 1;
      }
    }

    const populationByYear = Array.from(
      populationYearMap.entries()
    )
      .map(([year, summary]) => ({
        Year: year,
        ...summary,
        MatchPercentage:
          summary.Total > 0
            ? Number(
                (
                  (summary.Matched / summary.Total) *
                  100
                ).toFixed(2)
              )
            : 0,
      }))
      .sort((a, b) => a.Year.localeCompare(b.Year));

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

      PopulationDiagnostics: {
        MatchedRecords: populationMatched,
        DuplicateRecords: populationDuplicate,
        UnmatchedRecords: populationUnmatched,

        UniqueUnmatchedLocations:
          unmatchedLocations.length,

        UnmatchedLocations: unmatchedLocations,

        MatchingByYear: populationByYear,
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
        PopulationMatchStatus:
          r.PopulationMatchStatus,

        UnemploymentRate: r.UnemploymentRate,

        TariffMatched: r.TariffMatched,
        TariffPriceVerified:
          r.TariffPriceVerified,
      })),
    });
  } catch (error) {
    console.error(
      "ML External Validation Error:",
      error
    );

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