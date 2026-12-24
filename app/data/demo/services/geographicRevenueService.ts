import "server-only";

import { loadRevenue } from "../loaders/revenueLoader";
import { loadHierarchy } from "../loaders/hierarchyLoader";

export interface GeographicRevenueRecord {
  province: string;
  town: string;
  substationID: string;
  feederID: string;
  revenue: number;
}

interface NetworkLocation {
  province: string;
  town: string;
  substationID: string;
  feederID: string;
}

function normalise(value: unknown): string {
  return String(value ?? "").trim();
}

function parseRand(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  if (value === null || value === undefined) {
    return null;
  }

  let text = String(value)
    .replace(/R/gi, "")
    .replace(/\s/g, "")
    .trim();

  if (!text) return null;

  if (text.includes(",") && text.includes(".")) {
    if (text.lastIndexOf(",") > text.lastIndexOf(".")) {
      text = text.replace(/\./g, "").replace(",", ".");
    } else {
      text = text.replace(/,/g, "");
    }
  } else if (text.includes(",")) {
    text = text.replace(",", ".");
  }

  const amount = Number(text);

  return Number.isFinite(amount) ? amount : null;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function matchesBillingPeriod(
  billingMonth: unknown,
  fromDate?: string,
  toDate?: string
): boolean {
  if (!fromDate && !toDate) {
    return true;
  }

  const month = normalise(billingMonth);

  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return false;
  }

  // BillingMonth represents an entire calendar month.
  const monthStart = `${month}-01`;

  const [year, monthNumber] = month.split("-").map(Number);

  const monthEnd = new Date(
    Date.UTC(year, monthNumber, 0)
  )
    .toISOString()
    .slice(0, 10);

  // Include billing months overlapping the selected period.
  if (fromDate && monthEnd < fromDate) {
    return false;
  }

  if (toDate && monthStart > toDate) {
    return false;
  }

  return true;
}

export async function getGeographicRevenue(
  fromDate: string = "",
  toDate: string = ""
): Promise<GeographicRevenueRecord[]> {
  if (
    (fromDate && !isValidDate(fromDate)) ||
    (toDate && !isValidDate(toDate)) ||
    (fromDate && toDate && fromDate > toDate)
  ) {
    throw new Error("Invalid reporting period.");
  }

  const [revenueRecords, hierarchy] = await Promise.all([
    loadRevenue(),
    loadHierarchy(),
  ]);

  // =====================================================
  // TRANSFORMER TO NETWORK HIERARCHY
  // =====================================================

  const transformerMap = new Map<string, NetworkLocation>();

  const ambiguousTransformers = new Set<string>();

  for (const row of hierarchy) {
    const transformerID = normalise(row.TransformerID);

    const location: NetworkLocation = {
      province: normalise(row.Province),
      town: normalise(row.Town),
      substationID: normalise(row.SubstationID),
      feederID: normalise(row.FeederID),
    };

    if (
      !transformerID ||
      !location.province ||
      !location.town ||
      !location.substationID ||
      !location.feederID
    ) {
      continue;
    }

    const existing = transformerMap.get(transformerID);

    if (existing) {
      if (
        existing.province !== location.province ||
        existing.town !== location.town ||
        existing.substationID !== location.substationID ||
        existing.feederID !== location.feederID
      ) {
        ambiguousTransformers.add(transformerID);
      }
    } else {
      transformerMap.set(transformerID, location);
    }
  }

  for (const id of ambiguousTransformers) {
    transformerMap.delete(id);
  }

  // =====================================================
  // FILTER AND AGGREGATE REVENUE
  // =====================================================

  const grouped = new Map<
    string,
    GeographicRevenueRecord
  >();

  let filteredByDate = 0;
  let invalidRevenue = 0;
  let unmatchedTransformers = 0;
  let geographicMismatches = 0;
  let matchedRecords = 0;

  let matchedRevenue = 0;
  let unmatchedRevenue = 0;

  for (const row of revenueRecords) {
    if (
      !matchesBillingPeriod(
        row.BillingMonth,
        fromDate,
        toDate
      )
    ) {
      filteredByDate++;
      continue;
    }

    const amount = parseRand(row.RevenueAmount);

    if (amount === null) {
      invalidRevenue++;
      continue;
    }

    const transformerID = normalise(row.TransformerID);

    const location = transformerMap.get(transformerID);

    if (!location) {
      unmatchedTransformers++;
      unmatchedRevenue += amount;
      continue;
    }

    const province = normalise(row.Province);
    const town = normalise(row.Town);

    if (
      (province && province !== location.province) ||
      (town && town !== location.town)
    ) {
      geographicMismatches++;
      unmatchedRevenue += amount;
      continue;
    }

    const key = JSON.stringify([
      location.province,
      location.town,
      location.substationID,
      location.feederID,
    ]);

    const existing = grouped.get(key);

    if (existing) {
      existing.revenue += amount;
    } else {
      grouped.set(key, {
        province: location.province,
        town: location.town,
        substationID: location.substationID,
        feederID: location.feederID,
        revenue: amount,
      });
    }

    matchedRecords++;
    matchedRevenue += amount;
  }

  // =====================================================
  // DIAGNOSTICS
  // =====================================================

  console.info("[EPI GEOGRAPHIC REVENUE DEBUG]", {
    fromDate,
    toDate,
    revenueRecords: revenueRecords.length,
    filteredByDate,
    hierarchyRecords: hierarchy.length,
    transformerMappings: transformerMap.size,
    ambiguousTransformers: ambiguousTransformers.size,
    matchedRecords,
    unmatchedTransformers,
    geographicMismatches,
    invalidRevenue,
    matchedRevenue,
    unmatchedRevenue,
    groupedRecords: grouped.size,
  });

  return [...grouped.values()].sort(
    (a, b) => b.revenue - a.revenue
  );
}