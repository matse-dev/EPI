import { loadCustomers } from "../loaders/customersLoader";
import { loadRevenue } from "../loaders/revenueLoader";
import { loadConsumption } from "../loaders/consumptionLoader";

function toNumber(value: unknown): number | null {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const number =
    typeof value === "number"
      ? value
      : Number(
          String(value)
            .replace(/R/gi, "")
            .replace(/\s/g, "")
            .replace(",", ".")
        );

  return Number.isFinite(number) ? number : null;
}

// RECORDED REVENUE BY INDUSTRY
export async function getRevenueContributionByIndustryData() {
  const [customers, revenue] = await Promise.all([
    loadCustomers(),
    loadRevenue(),
  ]);

  const customerIndustry = new Map<string, string>();

  for (const customer of customers) {
    const customerID = String(
      customer.CustomerID ?? ""
    ).trim();

    if (!customerID) continue;

    customerIndustry.set(
      customerID,
      String(customer.Industry || "Unknown").trim()
    );
  }

  const grouped = new Map<string, number>();

  for (const row of revenue) {
    const customerID = String(
      row.CustomerID ?? ""
    ).trim();

    const industry =
      customerIndustry.get(customerID) ?? "Unknown";

    const amount = toNumber(row.RevenueAmount);

    if (amount === null) continue;

    grouped.set(
      industry,
      (grouped.get(industry) ?? 0) + amount
    );
  }

  return Array.from(grouped.entries())
    .map(([name, value]) => ({
      name,
      value: Number(value.toFixed(2)),
    }))
    .sort((a, b) => b.value - a.value);
}

// PEAK COINCIDENT DEMAND BY CUSTOMER SEGMENT
export async function getDemandContributionBySegmentData() {
  const [customers, consumption] = await Promise.all([
    loadCustomers(),
    loadConsumption(),
  ]);

  const customerSegments = new Map<string, string>();

  for (const customer of customers) {
    const customerID = String(
      customer.CustomerID ?? ""
    ).trim();

    if (!customerID) continue;

    customerSegments.set(
      customerID,
      String(
        customer.CustomerSegment || "Unknown"
      ).trim()
    );
  }

  // Aggregate customer demand by segment and timestamp.
  const intervalDemand = new Map<
    string,
    Map<string, number>
  >();

  for (const reading of consumption) {
    const customerID = String(
      reading.CustomerID ?? ""
    ).trim();

    const timestamp = String(
      reading.ReadingDateTime ?? ""
    ).trim();

    const demand = toNumber(reading.DemandKW);

    if (
      !timestamp ||
      demand === null ||
      demand < 0
    ) {
      continue;
    }

    const segment =
      customerSegments.get(customerID) ?? "Unknown";

    if (!intervalDemand.has(segment)) {
      intervalDemand.set(
        segment,
        new Map<string, number>()
      );
    }

    const intervals = intervalDemand.get(segment)!;

    intervals.set(
      timestamp,
      (intervals.get(timestamp) ?? 0) + demand
    );
  }

  // Use each segment's highest recorded
  // simultaneous demand, not the sum of all intervals.
  return Array.from(intervalDemand.entries())
    .map(([name, intervals]) => ({
      name,
      value:
        intervals.size > 0
          ? Number(
              Math.max(...intervals.values()).toFixed(2)
            )
          : 0,
    }))
    .sort((a, b) => b.value - a.value);
}