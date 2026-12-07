import { loadTariffs } from "../loaders/tariffsLoader";

export async function getTariffIntelligence() {
  const tariffs: any[] =
    await loadTariffs();

  const activeTariffs = tariffs.filter(
    (t) => t.Status === "Active"
  ).length;

  const segments = new Set(
    tariffs.map(
      (t) => t.CustomerSegment
    )
  ).size;

  const averageEnergyRate =
    tariffs.reduce(
      (sum, t) =>
        sum +
        Number(
          t.EnergyChargePerKWh || 0
        ),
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

export async function getTariffImpactData() {
  const tariffs: any[] =
    await loadTariffs();

  const grouped = tariffs.reduce(
    (
      acc: Record<string, number[]>,
      tariff
    ) => {
      const segment =
        tariff.CustomerSegment ||
        "Unknown";

      if (!acc[segment]) {
        acc[segment] = [];
      }

      acc[segment].push(
        Number(
          tariff.EnergyChargePerKWh || 0
        )
      );

      return acc;
    },
    {}
  );

  return Object.entries(grouped).map(
    ([category, values]) => ({
      category,
      impact:
        values.reduce(
          (sum, value) => sum + value,
          0
        ) / values.length,
    })
  );
}