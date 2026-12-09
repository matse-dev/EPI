import { NextResponse } from "next/server";
import { getCustomers } from "@/app/data/demo/services/customersService";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const province =
    searchParams.get("province") || undefined;

  const town =
    searchParams.get("town") || undefined;

  const transformer =
    searchParams.get("transformer") || undefined;

  const industry =
    searchParams.get("industry") || undefined;

  const assetStatus =
    searchParams.get("assetStatus") || undefined;

  const meter =
    searchParams.get("meter") || undefined;

  const customers = await getCustomers(
    province,
    town,
    transformer,
    industry,
    assetStatus,
    meter
  );

  return NextResponse.json(customers);
}