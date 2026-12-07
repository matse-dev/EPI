import { loadTariffs } from "./tariffsLoader";

export async function getTariffIntelligence() {
  const tariffs: any[] = await loadTariffs();

  const activeTariffs = tariffs.filter(
    (t) => t.Status === "Active"
  ).length;

  const segments = new Set(
    tariffs.map((t) => t.CustomerSegment)
  ).size;

  const averageEnergyRate =
    tariffs.reduce(
      (sum, t) => sum + Number(t.EnergyChargePerKWh || 0),
      0
    ) / tariffs.length;

  return {
    tariffCount: tariffs.length,
    activeTariffs,
    segments,
    averageEnergyRate,
    tariffs,
  };
}