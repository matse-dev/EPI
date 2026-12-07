import { getConsumptionData }
from "../services/consumptionService";

export async function getEnergyBalance(
  province?: string,
  town?: string,
  transformer?: string
) {
  const readings =
    await getConsumptionData(
      province,
      town,
      transformer
    );

  const consumedKwh = readings.reduce(
    (sum, reading) => {
      const value = Number(reading.kWh);

      return sum + (isNaN(value) ? 0 : value);
    },
    0
  );

  const deliveredKwh =
    consumedKwh * 1.12;

  const varianceKwh =
    deliveredKwh - consumedKwh;

  const lossPercent =
    deliveredKwh > 0
      ? (varianceKwh / deliveredKwh) * 100
      : 0;

  const customerCount = new Set(
    readings.map((r) => r.CustomerID)
  ).size;

  const feederCount = new Set(
    readings.map((r) => r.TransformerID)
  ).size;

  return {
    deliveredKwh,
    consumedKwh,
    varianceKwh,
    lossPercent,
    customerCount,
    feederCount,
  };
}