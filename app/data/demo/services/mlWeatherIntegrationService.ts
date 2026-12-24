import {
  getMLConsumptionData,
  MLConsumptionRecord,
} from "./mlHierarchyService";

import {
  loadHistoricalWeather,
  DailyHistoricalWeather,
} from "../loaders/historicalWeatherLoader";

export type WeatherMatchLevel =
  | "EXACT"
  | "MAPPED"
  | "PROVINCE"
  | "UNMATCHED";

export interface MLWeatherConsumptionRecord
  extends MLConsumptionRecord {
  AverageTemperature: number | null;
  AverageHumidity: number | null;
  TotalRainfall: number | null;
  AverageWindSpeed: number | null;
  AverageSolarRadiation: number | null;
  WeatherMatched: boolean;
  WeatherMatchLevel: WeatherMatchLevel;
}

function normalise(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

// Only verified town-name equivalents belong here.
const TOWN_ALIASES: Record<string, string> = {
  dbn: "durban",
  pmb: "pietermaritzburg",
  jhb: "johannesburg",
  pta: "pretoria",
};

function townKey(town: string): string {
  return normalise(town);
}

function exactKey(
  date: string,
  province: string,
  town: string
): string {
  return [
    date,
    normalise(province),
    townKey(town),
  ].join("|");
}

function provinceKey(
  date: string,
  province: string
): string {
  return [date, normalise(province)].join("|");
}

interface ProvinceAccumulator {
  count: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  wind: number;
  solar: number;
}

interface WeatherValues {
  AverageTemperature: number;
  AverageHumidity: number;
  TotalRainfall: number;
  AverageWindSpeed: number;
  AverageSolarRadiation: number;
}

export async function getMLWeatherConsumptionData(): Promise<
  MLWeatherConsumptionRecord[]
> {
  const [consumption, weather] = await Promise.all([
    getMLConsumptionData(),
    loadHistoricalWeather(),
  ]);

  const exactMap = new Map<
    string,
    DailyHistoricalWeather
  >();

  const provinceAccumulator = new Map<
    string,
    ProvinceAccumulator
  >();

  // Build exact weather lookup and province summaries.
  for (const row of weather) {
    exactMap.set(
      exactKey(row.Date, row.Province, row.Town),
      row
    );

    const key = provinceKey(
      row.Date,
      row.Province
    );

    const existing = provinceAccumulator.get(key);

    if (existing) {
      existing.count += 1;
      existing.temperature += row.AverageTemperature;
      existing.humidity += row.AverageHumidity;
      existing.rainfall += row.TotalRainfall;
      existing.wind += row.AverageWindSpeed;
      existing.solar += row.AverageSolarRadiation;
    } else {
      provinceAccumulator.set(key, {
        count: 1,
        temperature: row.AverageTemperature,
        humidity: row.AverageHumidity,
        rainfall: row.TotalRainfall,
        wind: row.AverageWindSpeed,
        solar: row.AverageSolarRadiation,
      });
    }
  }

  const provinceMap = new Map<
    string,
    WeatherValues
  >();

  for (const [key, row] of provinceAccumulator) {
    provinceMap.set(key, {
      AverageTemperature:
        row.temperature / row.count,
      AverageHumidity:
        row.humidity / row.count,
      TotalRainfall:
        row.rainfall / row.count,
      AverageWindSpeed:
        row.wind / row.count,
      AverageSolarRadiation:
        row.solar / row.count,
    });
  }

  return consumption.map((record) => {
    const exact = exactMap.get(
      exactKey(
        record.Date,
        record.Province,
        record.Town
      )
    );

    let matched: WeatherValues | undefined = exact;
    let matchLevel: WeatherMatchLevel =
      exact ? "EXACT" : "UNMATCHED";

    // Try verified town aliases.
    if (!matched) {
      const alias = TOWN_ALIASES[
        normalise(record.Town)
      ];

      if (alias) {
        matched = exactMap.get(
          exactKey(
            record.Date,
            record.Province,
            alias
          )
        );

        if (matched) {
          matchLevel = "MAPPED";
        }
      }
    }

    // Use daily province weather averages as fallback.
    if (!matched) {
      matched = provinceMap.get(
        provinceKey(
          record.Date,
          record.Province
        )
      );

      if (matched) {
        matchLevel = "PROVINCE";
      }
    }

    return {
      ...record,

      AverageTemperature:
        matched?.AverageTemperature ?? null,

      AverageHumidity:
        matched?.AverageHumidity ?? null,

      TotalRainfall:
        matched?.TotalRainfall ?? null,

      AverageWindSpeed:
        matched?.AverageWindSpeed ?? null,

      AverageSolarRadiation:
        matched?.AverageSolarRadiation ?? null,

      WeatherMatched: Boolean(matched),
      WeatherMatchLevel: matchLevel,
    };
  });
}