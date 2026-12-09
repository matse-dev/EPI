import { loadCustomers } from "@/app/data/demo/loaders/customersLoader";

export async function getFilterOptions() {
  const customers: any[] = await loadCustomers();

  return {
    industries: Array.from(
      new Set(
        customers
          .map((c) => c.Industry)
          .filter(Boolean)
      )
    ).sort(),

    assetStatuses: Array.from(
      new Set(
        customers
          .map((c) => c.AssetStatus)
          .filter(Boolean)
      )
    ).sort(),

    meters: Array.from(
      new Set(
        customers
          .map((c) => c.MeterID)
          .filter(Boolean)
      )
    ).sort(),
  };
}