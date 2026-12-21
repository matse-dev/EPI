import { getEnergyBalance } from "@/app/data/demo/loaders/energyBalanceService";

export default async function LossBreakdownPanel() {
  const balance = await getEnergyBalance();

  const formatEnergy = (value: number) =>
    value.toLocaleString("en-ZA", {
      maximumFractionDigits: 2,
    });

  const deliveredMWh = balance.deliveredKwh / 1000;
  const consumedMWh = balance.consumedKwh / 1000;
  const varianceMWh = balance.varianceKwh / 1000;

  const isPositiveVariance = balance.varianceKwh >= 0;

  const metrics = [
    {
      label: "Energy Delivered",
      value: `${formatEnergy(deliveredMWh)} MWh`,
    },
    {
      label: "Energy Consumed",
      value: `${formatEnergy(consumedMWh)} MWh`,
    },
    {
      label: "Unaccounted Energy",
      value: `${formatEnergy(varianceMWh)} MWh`,
    },
    {
      label: "Energy Variance",
      value: `${balance.lossPercent.toFixed(2)}%`,
    },
  ];

  return (
    <div className="text-slate-800">
      <h2 className="text-xl font-bold mb-4 text-slate-900">
        Energy Loss Breakdown
      </h2>

      <p className="text-xs text-slate-500 mb-4">
        Feeder-level energy balance based on matching
        30-minute reporting intervals.
      </p>

      <div className="space-y-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="flex justify-between gap-3 border-b border-slate-200 pb-3"
          >
            <span className="text-sm text-slate-600">
              {metric.label}
            </span>

            <span
              className={`text-sm font-bold ${
                metric.label === "Unaccounted Energy"
                  ? isPositiveVariance
                    ? "text-red-600"
                    : "text-green-600"
                  : "text-slate-900"
              }`}
            >
              {metric.value}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
        <h3 className="text-sm font-semibold text-amber-900">
          Loss Classification
        </h3>

        <p className="mt-2 text-xs text-amber-800">
          Technical and non-technical losses cannot
          currently be separated using the available
          demonstration data.
        </p>

        <p className="mt-2 text-xs text-amber-800">
          The calculated variance represents the
          difference between delivered and consumed
          energy. It does not establish the cause
          of energy losses.
        </p>
      </div>

      <p className="text-xs text-amber-700 mt-4">
        Indicative results. Downstream meter coverage
        and network measurement boundaries require
        validation before operational use.
      </p>
    </div>
  );
}
