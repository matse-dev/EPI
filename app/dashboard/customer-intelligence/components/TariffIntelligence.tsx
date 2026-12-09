import { getTariffIntelligence } from "@/app/data/demo/loaders/tariffService";

export default async function TariffIntelligence() {
  const result = await getTariffIntelligence();

  const tariffDistributionData = result.tariffs.map(
    (tariff: any) => ({
      tariff: tariff.TariffCode,
      customers: tariff.EnergyChargePerKWh,
    })
  );

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Tariff Intelligence
      </h2>

      <div className="mb-6 grid grid-cols-3 gap-4">
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
          <div className="text-base font-bold text-slate-900">
            Tariffs
          </div>

          <div className="text-3xl font-bold text-blue-700 mt-2">
            {result.tariffCount}
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
          <div className="text-base font-bold text-slate-900">
            Active
          </div>

          <div className="text-3xl font-bold text-green-700 mt-2">
            {result.activeTariffs}
          </div>
        </div>

        <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg">
          <div className="text-base font-bold text-slate-900">
            Avg Rate
          </div>

          <div className="text-3xl font-bold text-purple-700 mt-2">
            {result.averageEnergyRate.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="space-y-2 overflow-y-auto max-h-[260px] pr-2">
        {tariffDistributionData.map((item: any) => (
          <div
            key={item.tariff}
            className="flex justify-between items-center border-b border-slate-200 pb-2"
          >
            <span className="font-medium text-slate-800">
              {item.tariff}
            </span>

            <span className="font-bold text-blue-700">
              R {item.customers}/kWh
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}