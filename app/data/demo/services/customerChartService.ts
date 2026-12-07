import { getCustomers } from "./customersService";

export async function getCustomerSegmentData() {
  const customers: any[] =
    await getCustomers();

  const grouped = customers.reduce(
    (
      acc: Record<string, number>,
      customer
    ) => {
      const segment =
        customer.CustomerSegment ||
        "Unknown";

      acc[segment] =
        (acc[segment] || 0) + 1;

      return acc;
    },
    {}
  );

  return Object.entries(grouped).map(
    ([segment, customers]) => ({
      segment,
      customers,
    })
  );
}

export async function getIndustryDistributionData() {
  const customers: any[] =
    await getCustomers();

  const grouped = customers.reduce(
    (
      acc: Record<string, number>,
      customer
    ) => {
      const industry =
        customer.Industry || "Unknown";

      acc[industry] =
        (acc[industry] || 0) + 1;

      return acc;
    },
    {}
  );

  return Object.entries(grouped).map(
    ([industry, customers]) => ({
      industry,
      customers,
    })
  );
}