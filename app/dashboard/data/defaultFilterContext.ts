import { DashboardFilterContext } from "../types/filterContextTypes";

export const defaultFilterContext: DashboardFilterContext = {
  // Existing dashboard filters
  industries: [],
  regions: [],
  zones: [],
  substations: [],
  meters: [],
  assetStatuses: [],

  // Energy Delivered hierarchy filters
  deliveryClusters: [],
  deliveryOUs: [],
  deliveryCNCs: [],
  deliverySubstations: [],
  deliveryFeeders: [],
  deliveryMeters: [],

  // Energy Delivered date filters
  deliveryFromDate: "",
  deliveryToDate: "",

  // Executive Energy Delivered filters
  executiveFeeders: [],
};