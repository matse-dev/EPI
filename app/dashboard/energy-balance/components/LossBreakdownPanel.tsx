import { getEnergyBalance } from "@/app/data/demo/loaders/energyBalanceService";

export default async function LossBreakdownPanel() {
  const balance = await getEnergyBalance();

  const technicalLoss = Math.round(
    balance.varianceKwh * 0.45
  ).toLocaleString();

  const nonTechnicalLoss = Math.round(
    balance.varianceKwh * 0.55
  ).toLocaleString();

  const lossBreakdownData = {
    technicalLosses: [
      {
        category: "Transformer Losses",
        value: `${technicalLoss} kWh`,
      },
      {
        category: "Line Losses",
        value: `${Math.round(balance.varianceKwh * 0.20).toLocaleString()} kWh`,
      },
      {
        category: "Voltage Imbalance",
        value: `${Math.round(balance.varianceKwh * 0.15).toLocaleString()} kWh`,
      },
      {
        category: "Reactive Power Losses",
        value: `${Math.round(balance.varianceKwh * 0.10).toLocaleString()} kWh`,
      },
    ],

    nonTechnicalLosses: [
      {
        category: "Meter Tampering",
        value: `${Math.round(balance.varianceKwh * 0.25).toLocaleString()} kWh`,
      },
      {
        category: "Meter Bypass",
        value: `${Math.round(balance.varianceKwh * 0.15).toLocaleString()} kWh`,
      },
      {
        category: "Energy Theft",
        value: `${Math.round(balance.varianceKwh * 0.10).toLocaleString()} kWh`,
      },
      {
        category: "Zero Consumption Accounts",
        value: `${Math.round(balance.varianceKwh * 0.05).toLocaleString()} kWh`,
      },
    ],
  };

  return (
    <div className="text-slate-800">
      <h2 className="text-xl font-bold mb-4 text-slate-900">
        Loss Breakdown
      </h2>

      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-red-600">
            Technical Losses
          </h3>

          <ul className="list-disc list-inside text-sm mt-2 text-slate-700">
            {lossBreakdownData.technicalLosses.map(
              (item) => (
                <li key={item.category}>
                  {item.category}: {item.value}
                </li>
              )
            )}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-orange-600">
            Non-Technical Losses
          </h3>

          <ul className="list-disc list-inside text-sm mt-2 text-slate-700">
            {lossBreakdownData.nonTechnicalLosses.map(
              (item) => (
                <li key={item.category}>
                  {item.category}: {item.value}
                </li>
              )
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}