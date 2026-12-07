import { getTariffIntelligence }
from "@/app/data/demo/loaders/tariffService";

export default async function TariffIntelligence() {
  const result =
    await getTariffIntelligence();

  const tariffDistributionData =
    result.tariffs.map((tariff: any) => ({
      tariff: tariff.TariffCode,
      customers: tariff.EnergyChargePerKWh,
    }));

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Tariff Intelligence
      </h2>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Tariffs
          </div>
          <div className="text-xl font-bold">
            {result.tariffCount}
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Active
          </div>
          <div className="text-xl font-bold">
            {result.activeTariffs}
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded">
          <div className="text-xs text-slate-500">
            Avg Rate
          </div>
          <div className="text-xl font-bold">
            {result.averageEnergyRate.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {tariffDistributionData.map(
          (item: any) => (
            <div
              key={item.tariff}
              className="flex justify-between border-b pb-2"
            >
              <span>{item.tariff}</span>

              <span>
                R {item.customers}/kWh
              </span>
            </div>
          )
        )}
      </div>
    </div>
  );
}