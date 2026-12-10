import { loadCustomers } from "../loaders/customersLoader";

export async function getCustomers(
  province?: string[],
  town?: string[],
  transformer?: string[],
  industry?: string,
  assetStatus?: string,
  meter?: string
) {
  let customers: any[] =
    await loadCustomers();

  if (province && province.length > 0) {
    customers = customers.filter((c) =>
      province.includes(String(c.Province))
    );
  }

  if (town && town.length > 0) {
    customers = customers.filter((c) =>
      town.includes(String(c.Town))
    );
  }

  if (
    transformer &&
    transformer.length > 0
  ) {
    customers = customers.filter((c) =>
      transformer.includes(
        String(c.TransformerID)
      )
    );
  }

  if (industry) {
    customers = customers.filter(
      (c) =>
        String(c.Industry) === industry
    );
  }

  if (assetStatus) {
    customers = customers.filter(
      (c) =>
        String(c.AssetStatus) ===
        assetStatus
    );
  }

  if (meter) {
    customers = customers.filter(
      (c) =>
        String(c.MeterID) === meter
    );
  }

  return customers;
}