import * as XLSX from "xlsx";
import fs from "fs";

export interface HistoricalWeatherRecord {
  DateTime: string;
  Province: string;
  Town: string;
  Temperature: number;
  Humidity: number;
  Rainfall: number;
  WindSpeed: number;
  SolarRadiation: number;
}

export interface DailyHistoricalWeather {
  Date: string;
  Province: string;
  Town: string;
  AverageTemperature: number;
  AverageHumidity: number;
  TotalRainfall: number;
  AverageWindSpeed: number;
  AverageSolarRadiation: number;
  ReadingCount: number;
}

let cachedDailyWeather: DailyHistoricalWeather[] | null = null;
let cacheTimestamp = 0;

const CACHE_MS = 30000;

export async function loadHistoricalWeather(): Promise<
  DailyHistoricalWeather[]
> {
  const now = Date.now();

  if (
    cachedDailyWeather &&
    now - cacheTimestamp < CACHE_MS
  ) {
    return cachedDailyWeather;
  }

  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLTrainingData\\historical_weather.xlsx";

  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Historical weather file not found: ${filePath}`
    );
  }

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const worksheet =
    workbook.Sheets[workbook.SheetNames[0]];

  if (!worksheet) {
    throw new Error(
      "Historical weather worksheet not found"
    );
  }

  const records =
    XLSX.utils.sheet_to_json<HistoricalWeatherRecord>(
      worksheet,
      { defval: null }
    );

  const dailyMap = new Map<
    string,
    DailyHistoricalWeather
  >();

  for (const record of records) {
    if (
      !record.DateTime ||
      !record.Province ||
      !record.Town
    ) {
      continue;
    }

    const date = String(record.DateTime).slice(0, 10);

    const key = [
      date,
      record.Province.trim(),
      record.Town.trim(),
    ].join("|");

    const existing = dailyMap.get(key);

    if (existing) {
      existing.AverageTemperature +=
        Number(record.Temperature) || 0;

      existing.AverageHumidity +=
        Number(record.Humidity) || 0;

      existing.TotalRainfall +=
        Number(record.Rainfall) || 0;

      existing.AverageWindSpeed +=
        Number(record.WindSpeed) || 0;

      existing.AverageSolarRadiation +=
        Number(record.SolarRadiation) || 0;

      existing.ReadingCount += 1;
    } else {
      dailyMap.set(key, {
        Date: date,
        Province: record.Province.trim(),
        Town: record.Town.trim(),

        AverageTemperature:
          Number(record.Temperature) || 0,

        AverageHumidity:
          Number(record.Humidity) || 0,

        TotalRainfall:
          Number(record.Rainfall) || 0,

        AverageWindSpeed:
          Number(record.WindSpeed) || 0,

        AverageSolarRadiation:
          Number(record.SolarRadiation) || 0,

        ReadingCount: 1,
      });
    }
  }

  cachedDailyWeather = Array.from(
    dailyMap.values()
  ).map((row) => ({
    ...row,

    AverageTemperature:
      row.AverageTemperature / row.ReadingCount,

    AverageHumidity:
      row.AverageHumidity / row.ReadingCount,

    AverageWindSpeed:
      row.AverageWindSpeed / row.ReadingCount,

    AverageSolarRadiation:
      row.AverageSolarRadiation / row.ReadingCount,
  }));

  cacheTimestamp = now;

  return cachedDailyWeather;
}