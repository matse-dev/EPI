"use client";

import MultiSelectFilter from "../../components/MultiSelectFilter";
import { useFilters } from "../../context/FilterContext";

export interface DeliveryHierarchyRecord {
  Province: string;
  Cluster: string;
  OU: string;
  CNC: string;
  SubstationID: string;
  FeederID: string;
  MeterID: string;
  HierarchyMatched: boolean;
}

interface Props {
  data: DeliveryHierarchyRecord[];
}

export default function EnergyDeliveredHierarchyFilters({
  data,
}: Props) {
  const { filters, setFilters } = useFilters();

  const provinces = filters.regions ?? [];
  const clusters = filters.deliveryClusters ?? [];
  const ous = filters.deliveryOUs ?? [];
  const cncs = filters.deliveryCNCs ?? [];
  const substations = filters.deliverySubstations ?? [];
  const feeders = filters.deliveryFeeders ?? [];
  const meters = filters.deliveryMeters ?? [];

  const fromDate = filters.deliveryFromDate ?? "";
  const toDate = filters.deliveryToDate ?? "";

  const matches = (selected: string[], value: string) =>
    selected.length === 0 || selected.includes(value);

  const unique = (values: string[]) =>
    [...new Set(values.filter(Boolean))].sort();

  const validData = data.filter(
    (row) => row.HierarchyMatched
  );

  const provinceOptions = unique(
    validData.map((row) => row.Province)
  );

  const provinceData = validData.filter((row) =>
    matches(provinces, row.Province)
  );

  const clusterOptions = unique(
    provinceData.map((row) => row.Cluster)
  );

  const clusterData = provinceData.filter((row) =>
    matches(clusters, row.Cluster)
  );

  const ouOptions = unique(
    clusterData.map((row) => row.OU)
  );

  const ouData = clusterData.filter((row) =>
    matches(ous, row.OU)
  );

  const cncOptions = unique(
    ouData.map((row) => row.CNC)
  );

  const cncData = ouData.filter((row) =>
    matches(cncs, row.CNC)
  );

  const substationOptions = unique(
    cncData.map((row) => row.SubstationID)
  );

  const substationData = cncData.filter((row) =>
    matches(substations, row.SubstationID)
  );

  const feederOptions = unique(
    substationData.map((row) => row.FeederID)
  );

  const feederData = substationData.filter((row) =>
    matches(feeders, row.FeederID)
  );

  const meterOptions = unique(
    feederData.map((row) => row.MeterID)
  );

  const hasActiveFilters =
    provinces.length > 0 ||
    clusters.length > 0 ||
    ous.length > 0 ||
    cncs.length > 0 ||
    substations.length > 0 ||
    feeders.length > 0 ||
    meters.length > 0 ||
    fromDate !== "" ||
    toDate !== "";

  const clearFilters = () => {
    setFilters((previous) => ({
      ...previous,
      regions: [],
      zones: [],
      substations: [],
      meters: [],
      deliveryClusters: [],
      deliveryOUs: [],
      deliveryCNCs: [],
      deliverySubstations: [],
      deliveryFeeders: [],
      deliveryMeters: [],
      deliveryFromDate: "",
      deliveryToDate: "",
    }));
  };

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-5">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Energy Delivered Hierarchy Filters
          </h2>

          <p className="text-sm text-slate-600 mt-1">
            Drill down from Region to individual delivery meters.
          </p>
        </div>

        <button
          type="button"
          onClick={clearFilters}
          disabled={!hasActiveFilters}
          className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition"
        >
          Clear Filters
        </button>
      </div>

      {/* FILTER GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 items-start">

        <MultiSelectFilter
          title="Region"
          options={provinceOptions}
          selected={provinces}
          onChange={(values) =>
            setFilters((previous) => ({
              ...previous,
              regions: values,
              zones: [],
              substations: [],
              meters: [],
              deliveryClusters: [],
              deliveryOUs: [],
              deliveryCNCs: [],
              deliverySubstations: [],
              deliveryFeeders: [],
              deliveryMeters: [],
            }))
          }
        />

        <MultiSelectFilter
          title="Cluster"
          options={clusterOptions}
          selected={clusters}
          onChange={(values) =>
            setFilters((previous) => ({
              ...previous,
              deliveryClusters: values,
              deliveryOUs: [],
              deliveryCNCs: [],
              deliverySubstations: [],
              deliveryFeeders: [],
              deliveryMeters: [],
            }))
          }
        />

        <MultiSelectFilter
          title="Operating Unit"
          options={ouOptions}
          selected={ous}
          onChange={(values) =>
            setFilters((previous) => ({
              ...previous,
              deliveryOUs: values,
              deliveryCNCs: [],
              deliverySubstations: [],
              deliveryFeeders: [],
              deliveryMeters: [],
            }))
          }
        />

        <MultiSelectFilter
          title="CNC"
          options={cncOptions}
          selected={cncs}
          onChange={(values) =>
            setFilters((previous) => ({
              ...previous,
              deliveryCNCs: values,
              deliverySubstations: [],
              deliveryFeeders: [],
              deliveryMeters: [],
            }))
          }
        />

        <MultiSelectFilter
          title="Substation"
          options={substationOptions}
          selected={substations}
          onChange={(values) =>
            setFilters((previous) => ({
              ...previous,
              deliverySubstations: values,
              deliveryFeeders: [],
              deliveryMeters: [],
            }))
          }
        />

        <MultiSelectFilter
          title="Feeder"
          options={feederOptions}
          selected={feeders}
          onChange={(values) =>
            setFilters((previous) => ({
              ...previous,
              deliveryFeeders: values,
              deliveryMeters: [],
            }))
          }
        />

        <MultiSelectFilter
          title="Delivery Meter"
          options={meterOptions}
          selected={meters}
          onChange={(values) =>
            setFilters((previous) => ({
              ...previous,
              deliveryMeters: values,
            }))
          }
        />

        {/* COMPACT REPORTING PERIOD */}
        <div className="min-w-0 h-[44px] rounded-lg border border-slate-300 bg-white px-2 py-1">
          <p className="text-[10px] leading-3 font-semibold uppercase text-slate-700">
            Reporting Period
          </p>

          <div className="mt-1 grid grid-cols-2 gap-2">
            <input
              id="delivery-from-date"
              type="date"
              aria-label="From Date"
              title="From Date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(event) =>
                setFilters((previous) => ({
                  ...previous,
                  deliveryFromDate: event.target.value,
                }))
              }
              className="block w-full min-w-0 h-[22px] rounded border border-slate-300 bg-white px-1 text-[10px] text-slate-800"
            />

            <input
              id="delivery-to-date"
              type="date"
              aria-label="To Date"
              title="To Date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) =>
                setFilters((previous) => ({
                  ...previous,
                  deliveryToDate: event.target.value,
                }))
              }
              className="block w-full min-w-0 h-[22px] rounded border border-slate-300 bg-white px-1 text-[10px] text-slate-800"
            />
          </div>
        </div>

      </div>
    </div>
  );
}