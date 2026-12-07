import { getEnergyBalance } from "@/app/data/demo/loaders/energyBalanceService";

export default async function EnergyFlowSankey() {
  const balance = await getEnergyBalance();

  const deliveredEnergy =
    Math.round(balance.deliveredKwh).toLocaleString() + " kWh";

  const consumedEnergy =
    Math.round(balance.consumedKwh).toLocaleString() + " kWh";

  const totalLoss =
    Math.round(balance.varianceKwh);

  const technicalLosses =
    Math.round(totalLoss * 0.45).toLocaleString() + " kWh";

  const nonTechnicalLosses =
    Math.round(totalLoss * 0.55).toLocaleString() + " kWh";

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-8">
        Energy Flow Analysis
      </h2>

      <div className="flex justify-center items-center">
        <div className="flex flex-col items-center">
          <div className="bg-blue-100 border border-blue-300 rounded-xl p-4 w-48 text-center">
            <p className="text-sm text-slate-600">
              Delivered Energy
            </p>

            <p className="text-2xl font-bold text-blue-700">
              {deliveredEnergy}
            </p>
          </div>

          <div className="h-10 w-1 bg-slate-300"></div>

          <div className="flex gap-8">
            <div className="bg-red-100 border border-red-300 rounded-xl p-4 w-44 text-center">
              <p className="text-sm text-slate-600">
                Technical Losses
              </p>

              <p className="text-2xl font-bold text-red-600">
                {technicalLosses}
              </p>
            </div>

            <div className="bg-amber-100 border border-amber-300 rounded-xl p-4 w-44 text-center">
              <p className="text-sm text-slate-600">
                Non-Technical Losses
              </p>

              <p className="text-2xl font-bold text-amber-600">
                {nonTechnicalLosses}
              </p>
            </div>
          </div>

          <div className="h-10 w-1 bg-slate-300"></div>

          <div className="bg-green-100 border border-green-300 rounded-xl p-4 w-48 text-center">
            <p className="text-sm text-slate-600">
              Consumed Energy
            </p>

            <p className="text-2xl font-bold text-green-700">
              {consumedEnergy}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}