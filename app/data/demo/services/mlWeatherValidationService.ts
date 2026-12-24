import {
  getMLWeatherConsumptionData,
} from "./mlWeatherIntegrationService";

export interface MLWeatherValidationResult {
  TotalRecords: number;
  MatchedRecords: number;
  UnmatchedRecords: number;
  MatchPercentage: number;
  UnmatchedLocations: {
    Province: string;
    Town: string;
    Records: number;
  }[];
}

export async function getMLWeatherValidation(): Promise<
  MLWeatherValidationResult
> {
  const records = await getMLWeatherConsumptionData();

  let matched = 0;
  let unmatched = 0;

  const unmatchedMap = new Map<
    string,
    {
      Province: string;
      Town: string;
      Records: number;
    }
  >();

  for (const record of records) {
    if (record.WeatherMatched) {
      matched++;
      continue;
    }

    unmatched++;

    const key = [
      record.Province,
      record.Town,
    ].join("|");

    const existing = unmatchedMap.get(key);

    if (existing) {
      existing.Records++;
    } else {
      unmatchedMap.set(key, {
        Province: record.Province,
        Town: record.Town,
        Records: 1,
      });
    }
  }

  const total = matched + unmatched;

  return {
    TotalRecords: total,
    MatchedRecords: matched,
    UnmatchedRecords: unmatched,
    MatchPercentage:
      total > 0
        ? Number(((matched / total) * 100).toFixed(2))
        : 0,
    UnmatchedLocations: Array.from(
      unmatchedMap.values()
    ).sort((a, b) => b.Records - a.Records),
  };
}