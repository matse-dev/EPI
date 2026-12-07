import { loadHierarchy } from "../loaders/hierarchyLoader";
import { loadConsumption } from "../loaders/consumptionLoader";

export async function getGeographicRiskData() {
  const hierarchy: any[] =
    await loadHierarchy();

  const grouped = hierarchy.reduce(
    (acc: Record<string, number>, row) => {
      const province =
        row.Province || "Unknown";

      acc[province] =
        (acc[province] || 0) + 1;

      return acc;
    },
    {}
  );

  return Object.entries(grouped).map(
    ([name, count]) => ({
      name,
      risk:
        Number(count) > 700
          ? "High"
          : Number(count) > 400
          ? "Medium"
          : "Low",
      colour:
        Number(count) > 700
          ? "bg-red-500"
          : Number(count) > 400
          ? "bg-amber-500"
          : "bg-green-500",
    })
  );
}

export async function getRevenueByGeographyData() {
  const readings: any[] =
    await loadConsumption();

  const grouped = readings.reduce(
    (
      acc: Record<string, number>,
      row
    ) => {
      const province =
        row.Province || "Unknown";

      const revenue =
        Number(row.kWh || 0) * 10;

      acc[province] =
        (acc[province] || 0) + revenue;

      return acc;
    },
    {}
  );

  return Object.entries(grouped).map(
    ([location, revenue]) => ({
      location,
      revenue:
        Math.round(
          Number(revenue) / 1000000
        ),
    })
  );
}

export async function getProvincialConsumptionData() {
  const readings: any[] =
    await loadConsumption();

  const grouped = readings.reduce(
    (
      acc: Record<string, number>,
      reading
    ) => {
      const province =
        reading.Province || "Unknown";

      acc[province] =
        (acc[province] || 0) +
        Number(reading.kWh || 0);

      return acc;
    },
    {}
  );

  return Object.entries(grouped).map(
    ([province, consumption]) => ({
      province,
      consumption: Number(consumption),
    })
  );
}

export async function getDeliveryConsumptionVarianceData() {
  const readings: any[] =
    await loadConsumption();

  const grouped = readings.reduce(
    (
      acc: Record<
        string,
        {
          delivered: number;
          consumed: number;
        }
      >,
      row
    ) => {
      const province =
        row.Province || "Unknown";

      const consumption =
        Number(row.kWh || 0);

      if (!acc[province]) {
        acc[province] = {
          delivered: 0,
          consumed: 0,
        };
      }

      acc[province].consumed +=
        consumption;

      acc[province].delivered +=
        consumption * 1.12;

      return acc;
    },
    {}
  );

  return Object.entries(grouped).map(
    ([location, values]) => ({
      location,
      delivered: Number(
        (
          values.delivered / 1000
        ).toFixed(1)
      ),
      consumed: Number(
        (
          values.consumed / 1000
        ).toFixed(1)
      ),
    })
  );
}