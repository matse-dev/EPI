import { loadWeather } from "./weatherLoader";

export async function getWeatherSummary() {
  const weather: any[] = await loadWeather();

  const averageTemperature =
    weather.reduce(
      (sum, row) =>
        sum + Number(row.Temperature || 0),
      0
    ) / weather.length;

  const averageHumidity =
    weather.reduce(
      (sum, row) =>
        sum + Number(row.Humidity || 0),
      0
    ) / weather.length;

  const averageRainfall =
    weather.reduce(
      (sum, row) =>
        sum + Number(row.Rainfall || 0),
      0
    ) / weather.length;

  return {
    recordCount: weather.length,
    averageTemperature,
    averageHumidity,
    averageRainfall,
  };
}