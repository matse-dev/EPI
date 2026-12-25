import {
  getMLExternalFactorsData,
  MLExternalFactorsRecord,
} from "./mlExternalFactorsService";

import {
  loadHistoricalConsumption,
} from "../loaders/historicalConsumptionLoader";

type GeographicMatchStatus =
  | "MATCHED"
  | "MISMATCHED"
  | "NOT_FOUND";

export interface MLTrainingRecord
  extends MLExternalFactorsRecord {
  OriginalConsumptionProvince: string | null;
  OriginalConsumptionTown: string | null;

  GeographicMatchStatus: GeographicMatchStatus;

  TrainingEligible: boolean;

  TrainingExclusionReasons: string[];
}

function normalise(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function consumptionKey(
  date: string,
  transformerID: string,
  tariffCode: string
): string {
  return [
    date,
    normalise(transformerID),
    normalise(tariffCode),
  ].join("|");
}

export async function getMLTrainingData(): Promise<
  MLTrainingRecord[]
> {
  const [records, originalConsumption] =
    await Promise.all([
      getMLExternalFactorsData(),
      loadHistoricalConsumption(),
    ]);

  // Preserve the original consumption geography.
  const originalMap = new Map<
    string,
    {
      Province: string;
      Town: string;
    }
  >();

  for (const row of originalConsumption) {
    const key = consumptionKey(
      row.Date,
      row.TransformerID,
      row.TariffCode
    );

    originalMap.set(key, {
      Province: row.Province,
      Town: row.Town,
    });
  }

  return records.map((record) => {
    const key = consumptionKey(
      record.Date,
      record.TransformerID,
      record.TariffCode
    );

    const original = originalMap.get(key);

    let geographicMatchStatus:
      GeographicMatchStatus = "NOT_FOUND";

    if (original) {
      const provinceMatches =
        normalise(original.Province) ===
        normalise(record.Province);

      const townMatches =
        normalise(original.Town) ===
        normalise(record.Town);

      geographicMatchStatus =
        provinceMatches && townMatches
          ? "MATCHED"
          : "MISMATCHED";
    }

    const exclusionReasons: string[] = [];

    if (geographicMatchStatus !== "MATCHED") {
      exclusionReasons.push(
        "GEOGRAPHIC_MISMATCH"
      );
    }

    if (!record.WeatherMatched) {
      exclusionReasons.push(
        "WEATHER_UNMATCHED"
      );
    }

    if (!record.GDPMatched) {
      exclusionReasons.push(
        "GDP_UNMATCHED"
      );
    }

    if (!record.InflationMatched) {
      exclusionReasons.push(
        "INFLATION_UNMATCHED"
      );
    }

    if (!record.PopulationMatched) {
      exclusionReasons.push(
        "POPULATION_UNMATCHED"
      );
    }

    if (!record.SocioeconomicMatched) {
      exclusionReasons.push(
        "SOCIOECONOMIC_UNMATCHED"
      );
    }

    if (!record.TariffMatched) {
      exclusionReasons.push(
        "TARIFF_UNMATCHED"
      );
    }

    if (!record.ExternalFactorsTimingVerified) {
      exclusionReasons.push(
        "EXTERNAL_FACTORS_TIMING_UNVERIFIED"
      );
    }

    return {
      ...record,

      OriginalConsumptionProvince:
        original?.Province ?? null,

      OriginalConsumptionTown:
        original?.Town ?? null,

      GeographicMatchStatus:
        geographicMatchStatus,

      TrainingEligible:
        exclusionReasons.length === 0,

      TrainingExclusionReasons:
        exclusionReasons,
    };
  });
}