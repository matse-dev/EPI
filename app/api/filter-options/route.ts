import { NextResponse } from "next/server";
import { getFilterOptions } from "@/app/dashboard/data/filterOptionsService";

export async function GET() {
  const data = await getFilterOptions();

  return NextResponse.json(data);
}