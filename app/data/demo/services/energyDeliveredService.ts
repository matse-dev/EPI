import {
  loadEnergyDelivered,
  type EnergyDeliveredRecord,
} from "../loaders/energyDeliveredLoader";

export interface MonthlyDelivery {
  month: number;
  deliveredKWh: number;
  deliveredMWh: number;
  meterCount: number;
  recordCount: number;
}

export interface EnergyDeliveredAnalytics {
  totalDeliveredKWh: number;
  totalDeliveredMWh: number;
  totalRecords: number;
  totalMeters: number;
  latestMonth: number | null;
  latestMonthDeliveredKWh: number;
  latestMonthDeliveredMWh: number;
  monthlyData: MonthlyDelivery[];
  historicalData: EnergyDeliveredRecord[];
}

export async function getEnergyDeliveredAnalytics():
  Promise<EnergyDeliveredAnalytics> {

  const rawData = await loadEnergyDelivered();

  const records = rawData.filter(
    (row) =>
      row.MeterID.trim() !== "" &&
      Number.isInteger(row.Month) &&
      row.Month >= 190001 &&
      row.Month <= 999912 &&
      row.Month % 100 >= 1 &&
      row.Month % 100 <= 12 &&
      Number.isFinite(row.EnergyDeliveredKWh) &&
      row.EnergyDeliveredKWh >= 0
  );

  // Total energy delivered
  const totalDeliveredKWh = records.reduce(
    (sum, row) => sum + row.EnergyDeliveredKWh,
    0
  );

  const totalDeliveredMWh =
    totalDeliveredKWh / 1000;

  // Unique delivery meters
  const totalMeters = new Set(
    records.map((row) => row.MeterID)
  ).size;

  // Monthly aggregation
  const monthlyMap = new Map<
    number,
    {
      deliveredKWh: number;
      meters: Set<string>;
      recordCount: number;
    }
  >();

  for (const row of records) {
    if (!monthlyMap.has(row.Month)) {
      monthlyMap.set(row.Month, {
        deliveredKWh: 0,
        meters: new Set<string>(),
        recordCount: 0,
      });
    }

    const month = monthlyMap.get(row.Month)!;

    month.deliveredKWh += row.EnergyDeliveredKWh;
    month.meters.add(row.MeterID);
    month.recordCount += 1;
  }

  const monthlyData: MonthlyDelivery[] =
    Array.from(monthlyMap.entries())
      .map(([month, values]) => ({
        month,
        deliveredKWh: values.deliveredKWh,
        deliveredMWh:
          values.deliveredKWh / 1000,
        meterCount: values.meters.size,
        recordCount: values.recordCount,
      }))
      .sort((a, b) => a.month - b.month);

  // Latest reporting month
  const latestMonth =
    monthlyData.length > 0
      ? monthlyData[monthlyData.length - 1].month
      : null;

  const latestMonthData = monthlyData.find(
    (row) => row.month === latestMonth
  );

  return {
    totalDeliveredKWh,
    totalDeliveredMWh,
    totalRecords: records.length,
    totalMeters,
    latestMonth,
    latestMonthDeliveredKWh:
      latestMonthData?.deliveredKWh ?? 0,
    latestMonthDeliveredMWh:
      latestMonthData?.deliveredMWh ?? 0,
    monthlyData,
    historicalData: records,
  };
}