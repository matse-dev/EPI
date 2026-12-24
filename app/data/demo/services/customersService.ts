import { loadCustomers } from "../loaders/customersLoader";

function matches(
  selected: string[],
  value: unknown
): boolean {
  return (
    selected.length === 0 ||
    selected.includes(String(value ?? "").trim())
  );
}

export async function getCustomers(
  provinces: string[] = [],
  towns: string[] = [],
  transformers: string[] = [],
  industry?: string,
  assetStatus?: string,
  meter?: string
) {
  const customers = await loadCustomers();

  return customers.filter((customer) => {
    if (!matches(provinces, customer.Province)) {
      return false;
    }

    if (!matches(towns, customer.Town)) {
      return false;
    }

    if (!matches(transformers, customer.TransformerID)) {
      return false;
    }

    if (
      industry &&
      customer.Industry !== industry
    ) {
      return false;
    }

    if (
      assetStatus &&
      customer.AssetStatus !== assetStatus
    ) {
      return false;
    }

    if (
      meter &&
      customer.MeterID !== meter
    ) {
      return false;
    }

    return true;
  });
}