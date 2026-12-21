import { getEnergyBalance } from "@/app/data/demo/loaders/energyBalanceService";

export default async function RevenueImpactPanel() {
  const balance = await getEnergyBalance();

  const formatEnergy = (value: number) =>
    value.toLocaleString("en-ZA", {
      maximumFractionDigits: 2,
    });

  const varianceMWh = balance.varianceKwh / 1000;

  const variancePercent = balance.lossPercent;

  const positiveVariance = balance.varianceKwh >= 0;

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Revenue Impact
      </h2>

      <p className="text-xs text-slate-500 mb-5">
        Energy variance exposure and revenue assessment readiness.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Energy Variance
          </p>

          <p className="text-2xl font-bold text-slate-900 mt-2">
            {formatEnergy(varianceMWh)} MWh
          </p>
        </div>

        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Energy Variance Rate
          </p>

          <p
            className={`text-2xl font-bold mt-2 ${
              positiveVariance
                ? "text-red-600"
                : "text-green-600"
            }`}
          >
            {variancePercent.toFixed(2)}%
          </p>
        </div>

        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Revenue Exposure
          </p>

          <p className="text-lg font-bold text-amber-700 mt-2">
            Not Yet Quantified
          </p>
        </div>

        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Revenue Recovery Potential
          </p>

          <p className="text-lg font-bold text-slate-700 mt-2">
            Requires Validation
          </p>
        </div>
      </div>

      <p className="text-xs text-amber-700 mt-5">
        Financial impact requires validated energy losses,
        applicable tariffs and confirmed recoverability.
        Energy variance alone does not establish revenue loss.
      </p>
    </div>
  );
}