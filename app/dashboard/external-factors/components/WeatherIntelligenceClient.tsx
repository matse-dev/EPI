"use client";

import { useFilters } from "../../context/FilterContext";

interface WeatherRecord {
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

interface Props {
  data: WeatherRecord[];
}

export default function WeatherIntelligenceClient({
  data,
}: Props) {
  const { filters } = useFilters();

  const selectedProvinces = filters.regions;

  const filteredData = data.filter(
    (row) =>
      selectedProvinces.length === 0 ||
      selectedProvinces.includes(row.province)
  );

  function average(
    field: "temperature" | "humidity" | "rainfall"
  ): number | null {
    const values = filteredData
      .map((row) => row[field])
      .filter(
        (value): value is number =>
          value !== null && Number.isFinite(value)
      );

    if (values.length === 0) return null;

    return (
      values.reduce((sum, value) => sum + value, 0) /
      values.length
    );
  }

  const avgTemperature = average("temperature");
  const avgHumidity = average("humidity");
  const avgRainfall = average("rainfall");

  const formatValue = (
    value: number | null,
    decimals = 1
  ) =>
    value !== null ? value.toFixed(decimals) : "N/A";

  const contextLabel =
    selectedProvinces.length > 0
      ? selectedProvinces.join(", ")
      : "All Provinces";

  const weatherData = [
    {
      factor: "Temperature",
      value: `${formatValue(avgTemperature)}°C`,
    },
    {
      factor: "Humidity",
      value: `${formatValue(avgHumidity)}%`,
    },
    {
      factor: "Average Rainfall per Record",
      value: formatValue(avgRainfall),
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Weather Intelligence
      </h2>

      <p className="text-sm text-slate-600 mb-4">
        Region: {contextLabel}
      </p>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Records
          </div>

          <div className="text-xl font-bold text-slate-900">
            {filteredData.length.toLocaleString()}
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Avg Temp
          </div>

          <div className="text-xl font-bold text-slate-900">
            {formatValue(avgTemperature)}°C
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Avg Humidity
          </div>

          <div className="text-xl font-bold text-slate-900">
            {formatValue(avgHumidity)}%
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {weatherData.map((item) => (
          <div
            key={item.factor}
            className="flex justify-between border-b pb-2"
          >
            <span className="text-slate-700">
              {item.factor}
            </span>

            <span className="font-semibold text-slate-900">
              {item.value}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Weather averages are calculated from available
        observations for the selected provinces.
      </p>
    </div>
  );
}