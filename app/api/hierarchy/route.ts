import { NextResponse } from "next/server";
import { loadCustomers } from "@/app/data/demo/loaders/customersLoader";

export async function GET() {
  const customers: any[] = await loadCustomers();

  const industries = [
    ...new Set(
      customers
        .map((c) => c.Industry)
        .filter(Boolean)
    ),
  ].sort();

  const assetStatuses = [
    ...new Set(
      customers
        .map((c) => c.AssetStatus)
        .filter(Boolean)
    ),
  ].sort();

  const regions = [
    ...new Set(
      customers
        .map((c) => c.Province)
        .filter(Boolean)
    ),
  ].sort();

  const zones = [
    ...new Set(
      customers
        .map((c) => c.Town)
        .filter(Boolean)
    ),
  ].sort();

  console.log("ZONES IN DATA:", zones);

  const substations = [
    ...new Set(
      customers
        .map((c) => c.TransformerID)
        .filter(Boolean)
    ),
  ].sort();

  const meters = [
    ...new Set(
      customers
        .map((c) => c.MeterID)
        .filter(Boolean)
    ),
  ].sort();

  const hierarchy = customers.map((c) => ({
    region: c.Province,
    zone: c.Town,
    substation: c.TransformerID,
    meter: c.MeterID,
  }));

  return NextResponse.json({
    industries,
    assetStatuses,
    regions,
    zones,
    substations,
    meters,
    hierarchy,
  });
}