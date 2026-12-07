import { loadCustomers } from "../loaders/customersLoader";

export async function getRevenueContributionByIndustryData() {
  const customers: any[] = await loadCustomers();

  const grouped = customers.reduce(
    (acc: Record<string, number>, customer) => {
      const industry = customer.Industry || "Unknown";

      acc[industry] = (acc[industry] || 0) + 1;

      return acc;
    },
    {}
  );

  return Object.entries(grouped).map(
    ([name, value]) => ({
      name,
      value,
    })
  );
}

export async function getDemandContributionBySegmentData() {
  const customers: any[] = await loadCustomers();

  const grouped = customers.reduce(
    (acc: Record<string, number>, customer) => {
      const segment =
        customer.CustomerSegment || "Unknown";

      acc[segment] = (acc[segment] || 0) + 1;

      return acc;
    },
    {}
  );

  return Object.entries(grouped).map(
    ([name, value]) => ({
      name,
      value,
    })
  );
}