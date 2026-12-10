import { NextResponse } from "next/server";
import { getCustomers } from "@/app/data/demo/services/customersService";

export async function GET(request: Request) {
  const { searchParams } = new URL(
    request.url
  );

  const provinces =
    searchParams
      .get("province")
      ?.split(",")
      .filter(Boolean) ?? [];

  const towns =
    searchParams
      .get("town")
      ?.split(",")
      .filter(Boolean) ?? [];

  const transformers =
    searchParams
      .get("transformer")
      ?.split(",")
      .filter(Boolean) ?? [];

  const industry =
    searchParams.get("industry") ||
    undefined;

  const assetStatus =
    searchParams.get("assetStatus") ||
    undefined;

  const meter =
    searchParams.get("meter") ||
    undefined;

  const customers =
    await getCustomers(
      provinces,
      towns,
      transformers,
      industry,
      assetStatus,
      meter
    );

  return NextResponse.json(customers);
}