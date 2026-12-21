import { getEnergyBalance } from "@/app/data/demo/loaders/energyBalanceService";

interface SubstationBalance {
  substationID: string;
  deliveredKwh: number;
  consumedKwh: number;
  varianceKwh: number;
  lossPercent: number;
  feederCount: number;
}

export default async function SubstationRanking() {
  const balance = await getEnergyBalance();

  // Aggregate feeder balances by substation
  const substationMap = new Map<
    string,
    {
      deliveredKwh: number;
      consumedKwh: number;
      feederCount: number;
    }
  >();

  for (const feeder of balance.feederBalances) {
    if (!feeder.substationID) {
      continue;
    }

    if (!substationMap.has(feeder.substationID)) {
      substationMap.set(feeder.substationID, {
        deliveredKwh: 0,
        consumedKwh: 0,
        feederCount: 0,
      });
    }

    const current = substationMap.get(
      feeder.substationID
    )!;

    current.deliveredKwh += feeder.deliveredKwh;
    current.consumedKwh += feeder.consumedKwh;
    current.feederCount += 1;
  }

  const rankedSubstations: SubstationBalance[] =
    Array.from(substationMap.entries())
      .map(([substationID, values]) => {
        const varianceKwh =
          values.deliveredKwh - values.consumedKwh;

        const lossPercent =
          values.deliveredKwh > 0
            ? (varianceKwh / values.deliveredKwh) * 100
            : 0;

        return {
          substationID,
          deliveredKwh: values.deliveredKwh,
          consumedKwh: values.consumedKwh,
          varianceKwh,
          lossPercent,
          feederCount: values.feederCount,
        };
      })
      .filter(
        (station) =>
          station.deliveredKwh > 0 &&
          Number.isFinite(station.lossPercent)
      )
      .sort((a, b) => b.lossPercent - a.lossPercent)
      .slice(0, 100);

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold mb-4 text-slate-900">
        Worst Performing Substations
      </h2>

      <p className="text-xs text-slate-500 mb-4">
        Top 100 substations ranked by indicative energy
        loss percentage.
      </p>

      {rankedSubstations.length === 0 ? (
        <p className="text-sm text-slate-500">
          No matching substation energy balance records available.
        </p>
      ) : (
        <div className="space-y-3">
          {rankedSubstations.map((station) => (
            <div
              key={station.substationID}
              className="flex justify-between gap-4 border-b border-slate-200 pb-2"
            >
              <span className="text-slate-800 font-medium">
                {station.substationID}
              </span>

              <span
                className={`font-bold ${
                  station.lossPercent > 0
                    ? "text-red-600"
                    : "text-green-600"
                }`}
              >
                {station.lossPercent.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-amber-700 mt-4">
        Demonstration data. Substation losses are aggregated
        from feeder-level balances using matching reporting
        intervals.
      </p>
    </div>
  );
}