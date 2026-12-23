import { NextResponse } from "next/server";

import { loadCustomers } from "@/app/data/demo/loaders/customersLoader";
import { loadHierarchy } from "@/app/data/demo/loaders/hierarchyLoader";
import { loadMeters } from "@/app/data/demo/loaders/meterLoader";

export async function GET() {
  const [customers, hierarchyData, meters] = await Promise.all([
    loadCustomers(),
    loadHierarchy(),
    loadMeters(),
  ]);

  const unique = (values: string[]) =>
    [...new Set(values.filter(Boolean))].sort();

  // =====================================================
  // EXISTING CUSTOMER FILTERS (PRESERVED)
  // =====================================================

  const industries = unique(
    customers.map((c: any) => c.Industry)
  );

  const assetStatuses = unique(
    customers.map((c: any) => c.AssetStatus)
  );

  const regions = unique(
    customers.map((c: any) => c.Province)
  );

  const zones = unique(
    customers.map((c: any) => c.Town)
  );

  const substations = unique(
    customers.map((c: any) => c.TransformerID)
  );

  const customerMeters = unique(
    customers.map((c: any) => c.MeterID)
  );

  const hierarchy = customers.map((c: any) => ({
    region: c.Province,
    zone: c.Town,
    substation: c.TransformerID,
    meter: c.MeterID,
  }));

  // =====================================================
  // DISTRIBUTION NETWORK HIERARCHY
  // =====================================================

  const networkHierarchy = hierarchyData.map((row: any) => ({
    region: String(row.Province ?? "").trim(),
    zone: String(row.Town ?? "").trim(),
    cluster: String(row.Cluster ?? "").trim(),
    ou: String(row.OU ?? "").trim(),
    cnc: String(row.CNC ?? "").trim(),
    substationID: String(row.SubstationID ?? "").trim(),
    feederID: String(row.FeederID ?? "").trim(),
    transformerID: String(row.TransformerID ?? "").trim(),
  }));

  // =====================================================
  // METER TO NETWORK MAPPING
  // =====================================================

  const meterMap = new Map(
    meters.map((meter) => [meter.MeterID, meter])
  );

  const feederMap = new Map<
    string,
    (typeof networkHierarchy)[number]
  >();

  for (const row of networkHierarchy) {
    if (row.feederID) {
      feederMap.set(row.feederID, row);
    }
  }

  const completeHierarchy = meters.map((meter) => {
    const network = feederMap.get(meter.FeederID);

    return {
      meterID: meter.MeterID,
      transformerID: meter.TransformerID,
      feederID: meter.FeederID,

      substationID: network?.substationID ?? "",
      region: network?.region ?? "",
      zone: network?.zone ?? "",
      cluster: network?.cluster ?? "",
      ou: network?.ou ?? "",
      cnc: network?.cnc ?? "",
    };
  });

  // =====================================================
  // NETWORK FILTER OPTIONS
  // =====================================================

  const feeders = unique(
    networkHierarchy.map((row) => row.feederID)
  );

  const networkSubstations = unique(
    networkHierarchy.map((row) => row.substationID)
  );

  const transformers = unique(
    completeHierarchy.map((row) => row.transformerID)
  );

  const networkMeters = unique(
    completeHierarchy.map((row) => row.meterID)
  );

  return NextResponse.json({
    // Existing customer data (unchanged)
    industries,
    assetStatuses,
    regions,
    zones,
    substations,
    meters: customerMeters,
    hierarchy,

    // Network data
    feeders,
    networkSubstations,
    networkHierarchy,

    // Complete cascading hierarchy
    transformers,
    networkMeters,
    completeHierarchy,
  });
}