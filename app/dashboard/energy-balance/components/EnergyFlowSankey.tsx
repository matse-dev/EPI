import { getEnergyBalance } from "@/app/data/demo/loaders/energyBalanceService";

export default async function EnergyFlowSankey() {
  const balance = await getEnergyBalance();

  const formatEnergy = (value: number) =>
    `${(value / 1000).toLocaleString("en-ZA", {
      maximumFractionDigits: 2,
    })} MWh`;

  const deliveredEnergy = formatEnergy(
    balance.deliveredKwh
  );

  const consumedEnergy = formatEnergy(
    balance.consumedKwh
  );

  const varianceEnergy = formatEnergy(
    balance.varianceKwh
  );

  const positiveVariance = balance.varianceKwh >= 0;

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Energy Flow Analysis
      </h2>

      <p className="text-xs text-slate-500 mb-6">
        Indicative feeder-level energy flow based on
        matching 30-minute reporting intervals.
      </p>

      <div className="flex flex-col items-center">
        {/* Delivered Energy */}
        <div className="bg-blue-100 border border-blue-300 rounded-xl p-4 w-full max-w-xs text-center">
          <p className="text-sm text-slate-600">
            Delivered Energy
          </p>

          <p className="text-2xl font-bold text-blue-700 mt-2">
            {deliveredEnergy}
          </p>
        </div>

        {/* Flow connector */}
        <div className="h-10 w-1 bg-slate-300" />

        {/* Energy Balance */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          <div className="bg-green-100 border border-green-300 rounded-xl p-4 text-center">
            <p className="text-sm text-slate-600">
              Consumed Energy
            </p>

            <p className="text-xl font-bold text-green-700 mt-2">
              {consumedEnergy}
            </p>
          </div>

          <div
            className={`rounded-xl border p-4 text-center ${
              positiveVariance
                ? "bg-red-100 border-red-300"
                : "bg-amber-100 border-amber-300"
            }`}
          >
            <p className="text-sm text-slate-600">
              Unaccounted Energy
            </p>

            <p
              className={`text-xl font-bold mt-2 ${
                positiveVariance
                  ? "text-red-700"
                  : "text-amber-700"
              }`}
            >
              {varianceEnergy}
            </p>
          </div>
        </div>

        {/* Loss percentage */}
        <div className="mt-6 bg-slate-50 border border-slate-200 rounded-lg p-4 w-full text-center">
          <p className="text-sm text-slate-600">
            Energy Variance Percentage
          </p>

          <p className="text-2xl font-bold text-slate-900 mt-2">
            {balance.lossPercent.toFixed(2)}%
          </p>
        </div>
      </div>

      <p className="text-xs text-amber-700 mt-6">
        Demonstration data. Energy variance is not
        classified into technical and non-technical
        losses because supporting measurements are
        unavailable.
      </p>
    </div>
  );
}