import { loadHierarchy } from "../loaders/hierarchyLoader";
import { loadCustomers } from "../loaders/customersLoader";

let cachedSummary: any = null;

export async function getGeographicSummary() {
  if (cachedSummary) {
    return cachedSummary;
  }

  const hierarchy: any[] =
    await loadHierarchy();

  const customers: any[] =
    await loadCustomers();

  cachedSummary = {
    provinces: new Set(
      hierarchy.map((r) => r.Province)
    ).size,

    towns: new Set(
      hierarchy.map((r) => r.Town)
    ).size,

    substations: new Set(
      hierarchy.map((r) => r.SubstationID)
    ).size,

    feeders: new Set(
      hierarchy.map((r) => r.FeederID)
    ).size,

    mappedMeters: customers.filter(
      (c) => c.MeterSerialNo
    ).length,
  };

  return cachedSummary;
}