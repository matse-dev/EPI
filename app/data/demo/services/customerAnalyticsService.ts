import { loadCustomers } from "../loaders/customersLoader";

export async function getCustomerAnalytics() {
  const customers: any[] = await loadCustomers();

  return {
    customers,
    totalCustomers: customers.length,
  };
}