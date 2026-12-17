import { loadWeather } from "./weatherLoader";

export interface WeatherRecord {
  dateTime: string;
  province: string;
  town: string;
  temperature: number | null;
  humidity: number | null;
  rainfall: number | null;
  windSpeed: number | null;
  solarRadiation: number | null;
  weatherCondition: string;
  season: string;
}

function parseNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const number =
    typeof value === "number"
      ? value
      : Number(
          String(value)
            .replace(/\s/g, "")
            .replace(",", ".")
        );

  return Number.isFinite(number) ? number : null;
}

function calculateAverage(
  records: WeatherRecord[],
  field: "temperature" | "humidity" | "rainfall"
): number {
  const values = records
    .map((record) => record[field])
    .filter((value): value is number => value !== null);

  if (values.length === 0) return 0;

  return (
    values.reduce((sum, value) => sum + value, 0) /
    values.length
  );
}

export async function getWeatherSummary() {
  const rawData = (await loadWeather()) as Record<
    string,
    unknown
  >[];

  const records: WeatherRecord[] = rawData
    .map((row) => ({
      dateTime: String(row.DateTime ?? ""),
      province: String(row.Province ?? "").trim(),
      town: String(row.Town ?? "").trim(),
      temperature: parseNumber(row.Temperature),
      humidity: parseNumber(row.Humidity),
      rainfall: parseNumber(row.Rainfall),
      windSpeed: parseNumber(row.WindSpeed),
      solarRadiation: parseNumber(row.SolarRadiation),
      weatherCondition: String(row.WeatherCondition ?? ""),
      season: String(row.Season ?? ""),
    }))
    .filter((row) => row.province !== "");

  return {
    recordCount: records.length,

    averageTemperature: calculateAverage(
      records,
      "temperature"
    ),

    averageHumidity: calculateAverage(
      records,
      "humidity"
    ),

    averageRainfall: calculateAverage(
      records,
      "rainfall"
    ),

    historicalData: records,
  };
}