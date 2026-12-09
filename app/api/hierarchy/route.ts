import { NextResponse } from "next/server";
import { loadCustomers } from "@/app/data/demo/loaders/customersLoader";

export async function GET() {
  const customers: any[] = await loadCustomers();

  const industries = [
    "All Industries",
    ...Array.from(
      new Set(
        customers
          .map((c) => c.Industry)
          .filter(Boolean)
      )
    ).sort(),
  ];

  const assetStatuses = [
    "All Asset Statuses",
    ...Array.from(
      new Set(
        customers
          .map((c) => c.AssetStatus)
          .filter(Boolean)
      )
    ).sort(),
  ];

  const regions = [
    "All Regions",
    ...Array.from(
      new Set(
        customers
          .map((c) => c.Province)
          .filter(Boolean)
      )
    ).sort(),
  ];

  const zones = [
    "All Zones",
    ...Array.from(
      new Set(
        customers
          .map((c) => c.Town)
          .filter(Boolean)
      )
    ).sort(),
  ];

  const substations = [
    "All Substations",
    ...Array.from(
      new Set(
        customers
          .map((c) => c.TransformerID)
          .filter(Boolean)
      )
    ).sort(),
  ];

  const meters = [
    "All Meters",
    ...Array.from(
      new Set(
        customers
          .map((c) => c.MeterID)
          .filter(Boolean)
      )
    ).sort(),
  ];

  return NextResponse.json({
    industries,
    assetStatuses,
    regions,
    zones,
    substations,
    meters,
  });
}