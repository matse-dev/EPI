import { loadCustomers } from "../loaders/customersLoader";

import {
  filterByProvince,
  filterByTown,
  filterByTransformer,
} from "./filterService";

export async function getCustomers(
  province?: string,
  town?: string,
  transformer?: string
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

  return customers;
}