import { getEnergyBalance } from "@/app/data/demo/loaders/energyBalanceService";

export default async function BalanceKPICards() {
  const balance = await getEnergyBalance();

  const formatEnergy = (value: number) =>
    value.toLocaleString("en-ZA", {
      maximumFractionDigits: 2,
    });

  const formatNumber = (value: number) =>
    value.toLocaleString("en-ZA");

  const formatPercent = (value: number) =>
    `${value.toFixed(2)}%`;

  const kpis = [
    {
      title: "Energy Delivered",
      value: `${formatEnergy(
        balance.deliveredKwh / 1000
      )} MWh`,
    },
    {
      title: "Energy Consumed",
      value: `${formatEnergy(
        balance.consumedKwh / 1000
      )} MWh`,
    },
    {
      title: "Energy Variance",
      value: `${formatEnergy(
        balance.varianceKwh / 1000
      )} MWh`,
    },
    {
      title: "Loss Percentage",
      value: formatPercent(balance.lossPercent),
    },
    {
      title: "Customers",
      value: formatNumber(balance.customerCount),
    },
    {
      title: "Feeders",
      value: formatNumber(balance.feederCount),
    },
    {
      title: "Interval Coverage",
      value: formatPercent(
        balance.coverage.intervalCoveragePercent
      ),
    },
    {
      title: "Energy Coverage",
      value: formatPercent(
        balance.coverage.energyCoveragePercent
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.title}
            className="bg-white rounded-lg shadow border border-slate-200 p-4"
          >
            <h3 className="text-sm text-slate-600">
              {kpi.title}
            </h3>

            <p className="text-2xl font-bold text-slate-900 mt-2">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* MATCHING COVERAGE DETAILS */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">
          Energy Balance Matching Coverage
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-slate-600">
              Total Delivery Intervals
            </p>

            <p className="font-bold text-slate-900">
              {formatNumber(
                balance.coverage.totalDeliveryIntervals
              )}
            </p>
          </div>

          <div>
            <p className="text-slate-600">
              Matched Intervals
            </p>

            <p className="font-bold text-green-700">
              {formatNumber(
                balance.coverage.matchedIntervals
              )}
            </p>
          </div>

          <div>
            <p className="text-slate-600">
              Unmatched Delivery Intervals
            </p>

            <p className="font-bold text-amber-700">
              {formatNumber(
                balance.coverage.unmatchedDeliveryIntervals
              )}
            </p>
          </div>

          <div>
            <p className="text-slate-600">
              Unmatched Delivered Energy
            </p>

            <p className="font-bold text-red-700">
              {formatEnergy(
                balance.coverage.unmatchedDeliveryKwh / 1000
              )}{" "}
              MWh
            </p>
          </div>
        </div>
      </div>

      <p className="text-xs text-amber-700">
        Indicative energy balance based on matching feeder
        and 30-minute reporting intervals. Coverage metrics
        explain differences between total delivered energy
        and the energy included in balance calculations.
        Complete downstream meter coverage has not yet
        been independently verified.
      </p>
    </div>
  );
}