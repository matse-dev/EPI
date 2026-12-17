import { getWeatherSummary } from "@/app/data/demo/loaders/weatherService";

import WeatherIntelligenceClient from "./WeatherIntelligenceClient";

export default async function WeatherIntelligence() {
  const weather = await getWeatherSummary();

  return (
    <WeatherIntelligenceClient
      data={weather.historicalData}
    />
  );
}