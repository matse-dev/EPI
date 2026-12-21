import { getEnergyBalance } from "@/app/data/demo/loaders/energyBalanceService";

export default async function EnergyBalanceIntelligenceBriefing() {
  const balance = await getEnergyBalance();

  const feeders = balance.feederBalances.filter(
    (feeder) =>
      feeder.deliveredKwh > 0 &&
      Number.isFinite(feeder.lossPercent)
  );

  const highestVarianceFeeder = [...feeders].sort(
    (a, b) => b.varianceKwh - a.varianceKwh
  )[0];

  const substationMap = new Map<
    string,
    {
      deliveredKwh: number;
      consumedKwh: number;
      feederCount: number;
    }
  >();

  const provinceMap = new Map<
    string,
    {
      deliveredKwh: number;
      consumedKwh: number;
    }
  >();

  for (const feeder of feeders) {
    if (feeder.substationID) {
      const current = substationMap.get(
        feeder.substationID
      ) ?? {
        deliveredKwh: 0,
        consumedKwh: 0,
        feederCount: 0,
      };

      current.deliveredKwh += feeder.deliveredKwh;
      current.consumedKwh += feeder.consumedKwh;
      current.feederCount++;

      substationMap.set(
        feeder.substationID,
        current
      );
    }

    if (feeder.province) {
      const current = provinceMap.get(
        feeder.province
      ) ?? {
        deliveredKwh: 0,
        consumedKwh: 0,
      };

      current.deliveredKwh += feeder.deliveredKwh;
      current.consumedKwh += feeder.consumedKwh;

      provinceMap.set(feeder.province, current);
    }
  }

  const highestVarianceSubstation = Array.from(
    substationMap.entries()
  )
    .map(([id, values]) => ({
      id,
      varianceKwh:
        values.deliveredKwh - values.consumedKwh,
      feederCount: values.feederCount,
    }))
    .sort((a, b) => b.varianceKwh - a.varianceKwh)[0];

  const highestVarianceProvince = Array.from(
    provinceMap.entries()
  )
    .map(([name, values]) => ({
      name,
      varianceKwh:
        values.deliveredKwh - values.consumedKwh,
    }))
    .sort((a, b) => b.varianceKwh - a.varianceKwh)[0];

  const formatMWh = (value: number) =>
    `${(value / 1000).toLocaleString("en-ZA", {
      maximumFractionDigits: 2,
    })} MWh`;

  const insights = [
    {
      title: "Highest Energy Variance Feeder",
      description: highestVarianceFeeder
        ? `${highestVarianceFeeder.feederID} recorded an indicative variance of ${formatMWh(
            highestVarianceFeeder.varianceKwh
          )} across ${highestVarianceFeeder.matchedIntervals.toLocaleString(
            "en-ZA"
          )} matched reporting intervals.`
        : "No matching feeder balance data available.",
    },
    {
      title: "Highest Energy Variance Substation",
      description: highestVarianceSubstation
        ? `${highestVarianceSubstation.id} recorded ${formatMWh(
            highestVarianceSubstation.varianceKwh
          )} of indicative variance across ${highestVarianceSubstation.feederCount} feeder(s).`
        : "No matching substation balance data available.",
    },
    {
      title: "Geographic Variance Concentration",
      description: highestVarianceProvince
        ? `${highestVarianceProvince.name} has the highest total indicative energy variance at ${formatMWh(
            highestVarianceProvince.varianceKwh
          )}.`
        : "No geographic variance data available.",
    },
    {
      title: "Data Confidence",
      description:
        "Results compare matching feeder and reporting intervals. Complete downstream meter coverage and network measurement boundaries have not yet been verified.",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Energy Balance Intelligence Briefing
      </h2>

      <p className="text-sm text-slate-600 mb-5">
        Data-driven insights from feeder-level energy balance calculations.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((item) => (
          <div
            key={item.title}
            className="border-l-4 border-blue-600 bg-slate-50 rounded-r-lg p-4"
          >
            <h3 className="font-semibold text-slate-900">
              {item.title}
            </h3>

            <p className="text-sm text-slate-700 mt-2">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}