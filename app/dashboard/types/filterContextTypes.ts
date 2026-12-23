export interface DashboardFilterContext {
  // Existing dashboard filters
  industries: string[];
  regions: string[];
  zones: string[];
  substations: string[];
  transformers?: string[];
  meters: string[];
  assetStatuses: string[];

  // Energy Delivered hierarchy filters
  deliveryClusters?: string[];
  deliveryOUs?: string[];
  deliveryCNCs?: string[];
  deliverySubstations?: string[];
  deliveryFeeders?: string[];
  deliveryMeters?: string[];

  // Energy Delivered date filters
  deliveryFromDate?: string;
  deliveryToDate?: string;

  // Executive Energy Delivered filters
  executiveFeeders?: string[];
}