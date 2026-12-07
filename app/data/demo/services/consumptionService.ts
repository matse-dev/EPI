import { loadConsumption } from "../loaders/consumptionLoader";
import { filterByProvince } from "./filterService";

export async function getConsumptionData(
  province?: string
) {
  const readings: any[] =
    await loadConsumption();

  return filterByProvince(
    readings,
    province
  );
}