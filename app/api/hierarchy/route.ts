import { NextResponse } from "next/server";

import { loadCustomers } from "@/app/data/demo/loaders/customersLoader";
import { loadHierarchy } from "@/app/data/demo/loaders/hierarchyLoader";

export async function GET() {
  const [customers, hierarchyData] = await Promise.all([
    loadCustomers(),
    loadHierarchy(),
  ]);

  const unique = (values: string[]) =>
    [...new Set(values.filter(Boolean))].sort();

  // Existing customer filters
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

  const meters = unique(
    customers.map((c: any) => c.MeterID)
  );

  // Preserve existing customer hierarchy
  const hierarchy = customers.map((c: any) => ({
    region: c.Province,
    zone: c.Town,
    substation: c.TransformerID,
    meter: c.MeterID,
  }));

  // Distribution network hierarchy
  const networkHierarchy = hierarchyData.map(
    (row: any) => ({
      region: String(row.Province ?? "").trim(),
      zone: String(row.Town ?? "").trim(),
      cluster: String(row.Cluster ?? "").trim(),
      ou: String(row.OU ?? "").trim(),
      cnc: String(row.CNC ?? "").trim(),
      substationID: String(
        row.SubstationID ?? ""
      ).trim(),
      feederID: String(row.FeederID ?? "").trim(),
      transformerID: String(
        row.TransformerID ?? ""
      ).trim(),
    })
  );

  const feeders = unique(
    networkHierarchy.map((row) => row.feederID)
  );

  const networkSubstations = unique(
    networkHierarchy.map((row) => row.substationID)
  );

  return NextResponse.json({
    // Existing customer data
    industries,
    assetStatuses,
    regions,
    zones,
    substations,
    meters,
    hierarchy,

    // New distribution network data
    feeders,
    networkSubstations,
    networkHierarchy,
  });
}