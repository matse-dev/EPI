"use client";

import { useMemo } from "react";
import { useFilters } from "../../context/FilterContext";

import MonthlyEnergyDeliveryChart from "./MonthlyEnergyDeliveryChart";
import EnergyDeliveredHierarchyFilters from "./EnergyDeliveredHierarchyFilters";
import DeliveryByProvinceChart from "./DeliveryByProvinceChart";
import DeliveryByCNCChart from "./DeliveryByCNCChart";
import DeliveryBySubstationChart from "./DeliveryBySubstationChart";
import DeliveryByFeederChart from "./DeliveryByFeederChart";
import DeliveryByMeterChart from "./DeliveryByMeterChart";

interface DeliveryRecord {
  MeterID: string;
  ReadingDateTime: string;
  Month: number;
  EnergyDeliveredKWh: number;

  FeederID: string;
  TransformerID: string;

  Province: string;
  OU: string;
  Cluster: string;
  CNC: string;
  Town: string;
  SubstationID: string;

  HierarchyMatched: boolean;
}

interface Props {
  data: DeliveryRecord[];
}

export default function EnergyDeliveredClient({
  data,
}: Props) {
  const { filters, setFilters } = useFilters();

  // Shared date filters
  const fromDate = filters.deliveryFromDate ?? "";
  const toDate = filters.deliveryToDate ?? "";

  // Geographic filters
  const selectedProvinces = filters.regions;
  const selectedClusters = filters.deliveryClusters ?? [];
  const selectedOUs = filters.deliveryOUs ?? [];
  const selectedCNCs = filters.deliveryCNCs ?? [];
  const selectedSubstations =
    filters.deliverySubstations ?? [];
  const selectedFeeders = filters.deliveryFeeders ?? [];
  const selectedMeters = filters.deliveryMeters ?? [];

  const analytics = useMemo(() => {
    const matches = (
      selected: string[],
      value: string
    ) =>
      selected.length === 0 ||
      selected.includes(value);

    const filteredData = data.filter((row) => {
      if (
        !row.HierarchyMatched ||
        !Number.isFinite(row.Month) ||
        !Number.isFinite(row.EnergyDeliveredKWh) ||
        row.EnergyDeliveredKWh < 0
      ) {
        return false;
      }

      // Geographic filtering
      if (
        !matches(selectedProvinces, row.Province) ||
        !matches(selectedClusters, row.Cluster) ||
        !matches(selectedOUs, row.OU) ||
        !matches(selectedCNCs, row.CNC) ||
        !matches(
          selectedSubstations,
          row.SubstationID
        ) ||
        !matches(selectedFeeders, row.FeederID) ||
        !matches(selectedMeters, row.MeterID)
      ) {
        return false;
      }

      // Date filtering
      const readingDate =
        row.ReadingDateTime?.slice(0, 10) ?? "";

      if (
        fromDate &&
        readingDate < fromDate
      ) {
        return false;
      }

      if (
        toDate &&
        readingDate > toDate
      ) {
        return false;
      }

      return true;
    });

    // Total delivered energy
    const totalDeliveredKWh = filteredData.reduce(
      (sum, row) => sum + row.EnergyDeliveredKWh,
      0
    );

    // Unique delivery meters
    const totalMeters = new Set(
      filteredData.map((row) => row.MeterID)
    ).size;

    // Monthly aggregation
    const monthlyMap = new Map<
      number,
      {
        deliveredKWh: number;
        meters: Set<string>;
        recordCount: number;
      }
    >();

    for (const row of filteredData) {
      if (!monthlyMap.has(row.Month)) {
        monthlyMap.set(row.Month, {
          deliveredKWh: 0,
          meters: new Set<string>(),
          recordCount: 0,
        });
      }

      const current = monthlyMap.get(row.Month)!;

      current.deliveredKWh += row.EnergyDeliveredKWh;
      current.meters.add(row.MeterID);
      current.recordCount += 1;
    }

    const monthlyData = Array.from(
      monthlyMap.entries()
    )
      .map(([month, values]) => ({
        month,
        deliveredKWh: values.deliveredKWh,
        deliveredMWh: values.deliveredKWh / 1000,
        meterCount: values.meters.size,
        recordCount: values.recordCount,
      }))
      .sort((a, b) => a.month - b.month);

    const latestMonth =
      monthlyData.length > 0
        ? monthlyData[monthlyData.length - 1].month
        : null;

    const latestMonthData = monthlyData.find(
      (row) => row.month === latestMonth
    );

    return {
      filteredData,
      totalDeliveredMWh: totalDeliveredKWh / 1000,
      totalMeters,
      totalRecords: filteredData.length,
      latestMonth,
      latestMonthDeliveredMWh:
        latestMonthData?.deliveredMWh ?? 0,
      monthlyData,
    };
  }, [
    data,
    fromDate,
    toDate,
    selectedProvinces,
    selectedClusters,
    selectedOUs,
    selectedCNCs,
    selectedSubstations,
    selectedFeeders,
    selectedMeters,
  ]);

  const formatEnergy = (value: number) =>
    value.toLocaleString("en-ZA", {
      maximumFractionDigits: 2,
    });

  const contextLabel =
    selectedProvinces.length > 0
      ? selectedProvinces.join(", ")
      : "All Provinces";

  const latestMonthLabel = analytics.latestMonth
    ? `${String(analytics.latestMonth).slice(0, 4)}-${String(
        analytics.latestMonth
      ).slice(4, 6)}`
    : "N/A";

  const kpis = [
    {
      label: "Total Energy Delivered",
      value: `${formatEnergy(
        analytics.totalDeliveredMWh
      )} MWh`,
    },
    {
      label: "Latest Monthly Delivery",
      value: `${formatEnergy(
        analytics.latestMonthDeliveredMWh
      )} MWh`,
    },
    {
      label: "Delivery Meters",
      value: analytics.totalMeters.toLocaleString(),
    },
    {
      label: "Delivery Records",
      value: analytics.totalRecords.toLocaleString(),
    },
  ];

  return (
    <div className="space-y-6">

      {/* Geographic hierarchy filters */}
      <EnergyDeliveredHierarchyFilters data={data} />

      {/* Reporting period filters */}
      <div className="bg-white rounded-lg shadow border border-slate-200 p-5">
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          Reporting Period
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* From Date */}
          <div>
            <label
              htmlFor="delivery-from-date"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              From Date
            </label>

            <input
              id="delivery-from-date"
              type="date"
              value={fromDate}
              onChange={(event) =>
                setFilters((previous) => ({
                  ...previous,
                  deliveryFromDate: event.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-300 p-2 text-sm"
            />
          </div>

          {/* To Date */}
          <div>
            <label
              htmlFor="delivery-to-date"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              To Date
            </label>

            <input
              id="delivery-to-date"
              type="date"
              value={toDate}
              onChange={(event) =>
                setFilters((previous) => ({
                  ...previous,
                  deliveryToDate: event.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-300 p-2 text-sm"
            />
          </div>
        </div>

        {/* Clear date selections */}
        <button
          type="button"
          onClick={() =>
            setFilters((previous) => ({
              ...previous,
              deliveryFromDate: "",
              deliveryToDate: "",
            }))
          }
          disabled={!fromDate && !toDate}
          className="mt-4 px-4 py-2 rounded-lg bg-slate-200 text-slate-800 text-sm font-semibold hover:bg-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Clear Dates
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-lg shadow border border-slate-200 p-5"
          >
            <p className="text-sm text-slate-600">
              {kpi.label}
            </p>

            <p className="text-2xl font-bold text-slate-900 mt-2">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Dashboard information */}
      <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-2">
          Energy Delivered Intelligence
        </h2>

        <p className="text-sm text-slate-600">
          Region: {contextLabel}
        </p>

        <p className="text-sm text-slate-600 mt-1">
          Latest reporting month: {latestMonthLabel}
        </p>

        <p className="text-sm text-slate-600 mt-1">
          Reporting period: {fromDate || "All dates"} to{" "}
          {toDate || "All dates"}
        </p>
      </div>

      {/* Monthly Energy Delivery */}
      <MonthlyEnergyDeliveryChart
        data={analytics.monthlyData}
      />

      {/* Energy Delivered by Province */}
      <DeliveryByProvinceChart
        data={analytics.filteredData}
      />

      {/* Energy Delivered by CNC */}
      <DeliveryByCNCChart
        data={analytics.filteredData}
      />

      {/* Energy Delivered by Substation */}
      <DeliveryBySubstationChart
        data={analytics.filteredData}
      />

      {/* Energy Delivered by Feeder */}
      <DeliveryByFeederChart
        data={analytics.filteredData}
      />

      {/* Energy Delivered by Meter */}
      <DeliveryByMeterChart
        data={analytics.filteredData}
      />

      {/* Disclaimer */}
      <p className="text-xs text-amber-700">
        Demonstration data. Energy delivery readings
        are synthetic, not actual Eskom measurements.
        Monthly totals may represent partial reporting periods.
      </p>

    </div>
  );
}