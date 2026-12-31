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

function exactKey(
  date: string,
  province: string,
  town: string
): string {
  return [
    date,
    normalise(province),
    normalise(town),
  ].join("|");
}

function provinceKey(
  date: string,
  province: string
): string {
  return [
    date,
    normalise(province),
  ].join("|");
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

  // =====================================================
  // BUILD EXACT WEATHER LOOKUP
  // =====================================================

  for (const row of weather) {
    exactMap.set(
      exactKey(
        row.Date,
        row.Province,
        row.Town
      ),
      row
    );

    const key = provinceKey(
      row.Date,
      row.Province
    );

    const existing =
      provinceAccumulator.get(key);

    if (existing) {
      existing.count += 1;

      existing.temperature +=
        row.AverageTemperature;

      existing.humidity +=
        row.AverageHumidity;

      existing.rainfall +=
        row.TotalRainfall;

      existing.wind +=
        row.AverageWindSpeed;

      existing.solar +=
        row.AverageSolarRadiation;
    } else {
      provinceAccumulator.set(key, {
        count: 1,

        temperature:
          row.AverageTemperature,

        humidity:
          row.AverageHumidity,

        rainfall:
          row.TotalRainfall,

        wind:
          row.AverageWindSpeed,

        solar:
          row.AverageSolarRadiation,
      });
    }
  }

  // =====================================================
  // BUILD PROVINCE WEATHER AVERAGES
  // =====================================================

  const provinceMap = new Map<
    string,
    WeatherValues
  >();

  for (
    const [key, row]
    of provinceAccumulator
  ) {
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

  // =====================================================
  // MATCH WEATHER TO CONSUMPTION
  // =====================================================

  return consumption.map((record) => {
    // First attempt:
    // Exact date, province and town match.

    const exact = exactMap.get(
      exactKey(
        record.Date,
        record.Province,
        record.Town
      )
    );

    let matched:
      WeatherValues | undefined = exact;

    let matchLevel: WeatherMatchLevel =
      exact
        ? "EXACT"
        : "UNMATCHED";

    // =================================================
    // PROVINCE FALLBACK
    // =================================================

    // If exact town weather is unavailable,
    // use the daily province average.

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

    // =================================================
    // RETURN ENRICHED CONSUMPTION RECORD
    // =================================================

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

      WeatherMatched:
        Boolean(matched),

      WeatherMatchLevel:
        matchLevel,
    };
  });
}