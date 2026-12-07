import { loadConsumption } from "../loaders/consumptionLoader";

import {
  filterByProvince,
  filterByTown,
  filterByTransformer,
} from "./filterService";

export async function getConsumptionData(
  province?: string,
  town?: string,
  transformer?: string
) {
  let readings: any[] =
    await loadConsumption();

  readings =
    filterByProvince(
      readings,
      province
    );

  readings =
    filterByTown(
      readings,
      town
    );

  readings =
    filterByTransformer(
      readings,
      transformer
    );

  return readings;
}
