import { energyBalanceData } from "../data/energyBalanceData";

export default function BalanceKPICards() {
  const kpis = [
    {
      title: "Energy Delivered",
      value: `${energyBalanceData.deliveredKwh.toLocaleString()} kWh`,
    },
    {
      title: "Energy Consumed",
      value: `${energyBalanceData.consumedKwh.toLocaleString()} kWh`,
    },
    {
      title: "Energy Variance",
      value: `${energyBalanceData.varianceKwh.toLocaleString()} kWh`,
    },
    {
      title: "Loss Percentage",
      value: `${energyBalanceData.lossPercent}%`,
    },
    {
      title: "Customers",
      value: energyBalanceData.customerCount.toLocaleString(),
    },
    {
      title: "Feeders",
      value: energyBalanceData.feederCount.toLocaleString(),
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