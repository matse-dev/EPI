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

  const customers = await getCustomers(
    province,
    town,
    transformer
  );

  return NextResponse.json(customers);
}
