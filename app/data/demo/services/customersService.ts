import { loadCustomers } from "../loaders/customersLoader";

export async function getCustomers(
  province?: string,
  town?: string,
  transformer?: string
) {
  const customers: any[] = await loadCustomers();

  return customers.filter((customer) => {
    if (province && customer.Province !== province) {
      return false;
    }

    if (town && customer.Town !== town) {
      return false;
    }

    if (
      transformer &&
      customer.TransformerID !== transformer
    ) {
      return false;
    }

    return true;
  });
}