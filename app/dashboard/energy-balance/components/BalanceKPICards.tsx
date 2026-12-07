import { getEnergyBalance }
from "@/app/data/demo/loaders/energyBalanceService";

export default async function BalanceKPICards() {
  const balance =
    await getEnergyBalance();

  const kpis = [
    {
      title: "Energy Delivered",
      value: `${Math.round(
        balance.deliveredKwh
      ).toLocaleString()} kWh`,
    },
    {
      title: "Energy Consumed",
      value: `${Math.round(
        balance.consumedKwh
      ).toLocaleString()} kWh`,
    },
    {
      title: "Energy Variance",
      value: `${Math.round(
        balance.varianceKwh
      ).toLocaleString()} kWh`,
    },
    {
      title: "Loss Percentage",
      value: `${balance.lossPercent.toFixed(2)}%`,
    },
    {
      title: "Customers",
      value:
        balance.customerCount.toLocaleString(),
    },
    {
      title: "Transformers",
      value:
        balance.feederCount.toLocaleString(),
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.title}
          className="bg-white rounded-lg shadow border p-4"
        >
          <h3 className="text-sm text-gray-500">
            {kpi.title}
          </h3>

          <p className="text-2xl font-bold mt-2">
            {kpi.value}
          </p>
        </div>
      ))}
    </div>
  );
}