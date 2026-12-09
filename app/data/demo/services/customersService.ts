import { loadCustomers } from "../loaders/customersLoader";

import {
  filterByProvince,
  filterByTown,
  filterByTransformer,
  filterByIndustry,
  filterByAssetStatus,
  filterByMeter,
} from "./filterService";

export async function getCustomers(
  province?: string,
  town?: string,
  transformer?: string,
  industry?: string,
  assetStatus?: string,
  meter?: string
) {
  let customers: any[] =
    await loadCustomers();

  customers =
    filterByProvince(
      customers,
      province
    );

  customers =
    filterByTown(
      customers,
      town
    );

  customers =
    filterByTransformer(
      customers,
      transformer
    );

  customers =
    filterByIndustry(
      customers,
      industry
    );

  customers =
    filterByAssetStatus(
      customers,
      assetStatus
    );

  customers =
    filterByMeter(
      customers,
      meter
    );

  return customers;
}