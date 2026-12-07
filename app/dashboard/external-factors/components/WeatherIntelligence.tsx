import { getWeatherSummary }
from "@/app/data/demo/loaders/weatherService";

export default async function WeatherIntelligence() {
  const weather =
    await getWeatherSummary();

  const weatherData = [
    {
      factor: "Temperature",
      value: Number(
        weather.averageTemperature.toFixed(1)
      ),
    },
    {
      factor: "Humidity",
      value: Number(
        weather.averageHumidity.toFixed(1)
      ),
    },
    {
      factor: "Rainfall",
      value: Number(
        weather.averageRainfall.toFixed(1)
      ),
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Weather Intelligence
      </h2>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Records
          </div>

          <div className="text-xl font-bold">
            {weather.recordCount.toLocaleString()}
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Avg Temp
          </div>

          <div className="text-xl font-bold">
            {weather.averageTemperature.toFixed(1)}°C
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Avg Humidity
          </div>

          <div className="text-xl font-bold">
            {weather.averageHumidity.toFixed(1)}%
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {weatherData.map((item) => (
          <div
            key={item.factor}
            className="flex justify-between border-b pb-2"
          >
            <span>{item.factor}</span>
            <span>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}