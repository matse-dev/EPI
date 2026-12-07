import { getEnergyBalance } from "@/app/data/demo/loaders/energyBalanceService";

export default async function RevenueImpactPanel() {
  const balance =
    await getEnergyBalance();

  const variance =
    Math.round(
      balance.varianceKwh
    ).toLocaleString();

  const revenueImpact =
    (
      balance.varianceKwh * 10
    ) / 1000000;

  const recoverableRevenue =
    revenueImpact * 0.6;

  const revenueAtRisk =
    revenueImpact * 0.4;

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Revenue Impact
      </h2>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Energy Variance
          </p>

          <p className="text-2xl font-bold text-slate-900">
            {variance} kWh
          </p>
        </div>

        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Revenue Impact
          </p>

          <p className="text-2xl font-bold text-red-600">
            R{revenueImpact.toFixed(2)}M
          </p>
        </div>

        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Recoverable Revenue
          </p>

          <p className="text-2xl font-bold text-green-600">
            R{recoverableRevenue.toFixed(2)}M
          </p>
        </div>

        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Revenue at Risk
          </p>

          <p className="text-2xl font-bold text-amber-600">
            R{revenueAtRisk.toFixed(2)}M
          </p>
        </div>
      </div>
    </div>
  );
}