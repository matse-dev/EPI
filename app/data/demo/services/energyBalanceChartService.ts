import { getEnergyBalance } from "../loaders/energyBalanceService";

// ACTUAL MONTHLY ENERGY LOSS TREND
export async function getLossTrendData() {
  const balance = await getEnergyBalance();

  return balance.monthlyBalances.map((item) => ({
    month: item.month,
    loss: Number(item.lossPercent.toFixed(2)),
  }));
}

// ACTUAL GEOGRAPHIC LOSS HOTSPOTS
export async function getLossHotspotsData() {
  const balance = await getEnergyBalance();

  const provinceMap = new Map<
    string,
    {
      deliveredKwh: number;
      consumedKwh: number;
    }
  >();

  for (const feeder of balance.feederBalances) {
    if (!feeder.province) {
      continue;
    }

    if (!provinceMap.has(feeder.province)) {
      provinceMap.set(feeder.province, {
        deliveredKwh: 0,
        consumedKwh: 0,
      });
    }

    const current = provinceMap.get(
      feeder.province
    )!;

    current.deliveredKwh += feeder.deliveredKwh;
    current.consumedKwh += feeder.consumedKwh;
  }

  return Array.from(provinceMap.entries())
    .map(([region, totals]) => {
      const varianceKwh =
        totals.deliveredKwh - totals.consumedKwh;

      const loss =
        totals.deliveredKwh > 0
          ? (varianceKwh / totals.deliveredKwh) * 100
          : 0;

      return {
        region,
        loss: Number(loss.toFixed(2)),
      };
    })
    .filter((item) => Number.isFinite(item.loss))
    .sort((a, b) => b.loss - a.loss);
}