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

interface MonthlyRecord {
  month: number;
  deliveredKWh: number;
  deliveredMWh: number;
  meterCount: number;
  recordCount: number;
}

function formatEnergy(value: number): string {
  return value.toLocaleString("en-ZA", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function formatMonth(month: number | null): string {
  if (month === null) return "N/A";

  const value = String(month);

  return `${value.slice(0, 4)}-${value.slice(4, 6)}`;
}

export default function EnergyDeliveredClient({
  data,
}: Props) {
  const { filters } = useFilters();

  // Shared reporting dates
  const fromDate = filters.deliveryFromDate ?? "";
  const toDate = filters.deliveryToDate ?? "";

  // Geographic filters
  const selectedProvinces = filters.regions ?? [];
  const selectedClusters = filters.deliveryClusters ?? [];
  const selectedOUs = filters.deliveryOUs ?? [];
  const selectedCNCs = filters.deliveryCNCs ?? [];

  const selectedSubstations =
    filters.deliverySubstations ?? [];

  const selectedFeeders =
    filters.deliveryFeeders ?? [];

  const selectedMeters =
    filters.deliveryMeters ?? [];

  const analytics = useMemo(() => {
    const matches = (
      selected: string[],
      value: string
    ): boolean =>
      selected.length === 0 ||
      selected.includes(value);

    const hasGeographicSelection =
      selectedProvinces.length > 0 ||
      selectedClusters.length > 0 ||
      selectedOUs.length > 0 ||
      selectedCNCs.length > 0 ||
      selectedSubstations.length > 0 ||
      selectedFeeders.length > 0 ||
      selectedMeters.length > 0;

    // Validate readings and apply date filters.
    // Unmatched hierarchy records are retained here.
    const validPeriodData = data.filter((row) => {
      if (
        !Number.isFinite(row.Month) ||
        !Number.isFinite(row.EnergyDeliveredKWh) ||
        row.EnergyDeliveredKWh < 0 ||
        !row.MeterID
      ) {
        return false;
      }

      const readingDate =
        row.ReadingDateTime?.slice(0, 10) ?? "";

      if (fromDate && readingDate < fromDate) {
        return false;
      }

      if (toDate && readingDate > toDate) {
        return false;
      }

      return true;
    });

    // Geographic charts use hierarchy-matched records.
    const filteredData = validPeriodData.filter((row) => {
      if (!row.HierarchyMatched) {
        return false;
      }

      return (
        matches(selectedProvinces, row.Province) &&
        matches(selectedClusters, row.Cluster) &&
        matches(selectedOUs, row.OU) &&
        matches(selectedCNCs, row.CNC) &&
        matches(
          selectedSubstations,
          row.SubstationID
        ) &&
        matches(selectedFeeders, row.FeederID) &&
        matches(selectedMeters, row.MeterID)
      );
    });

    // Overall total includes unmatched records when
    // no geographic selection is active.
    const reportingData = hasGeographicSelection
      ? filteredData
      : validPeriodData;

    const totalDeliveredKWh = reportingData.reduce(
      (sum, row) => sum + row.EnergyDeliveredKWh,
      0
    );

    const geographicallyMatchedKWh =
      filteredData.reduce(
        (sum, row) => sum + row.EnergyDeliveredKWh,
        0
      );

    const unmatchedData = validPeriodData.filter(
      (row) => !row.HierarchyMatched
    );

    const unmatchedDeliveredKWh =
      unmatchedData.reduce(
        (sum, row) => sum + row.EnergyDeliveredKWh,
        0
      );

    const totalMeters = new Set(
      reportingData.map((row) => row.MeterID)
    ).size;

    // Monthly aggregation for geographic charts.
    const monthlyMap = new Map<
      number,
      {
        deliveredKWh: number;
        meters: Set<string>;
        recordCount: number;
        dates: Set<string>;
      }
    >();

    for (const row of filteredData) {
      if (!monthlyMap.has(row.Month)) {
        monthlyMap.set(row.Month, {
          deliveredKWh: 0,
          meters: new Set<string>(),
          recordCount: 0,
          dates: new Set<string>(),
        });
      }

      const current = monthlyMap.get(row.Month)!;

      current.deliveredKWh += row.EnergyDeliveredKWh;
      current.meters.add(row.MeterID);
      current.recordCount += 1;

      current.dates.add(
        row.ReadingDateTime.slice(0, 10)
      );
    }

    const monthlyData: MonthlyRecord[] = Array.from(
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

    // Calendar-date coverage for the latest month.
    // Interval completeness is measured separately.
    let latestMonthPartial = false;

    if (latestMonth !== null) {
      const year = Math.floor(latestMonth / 100);
      const month = latestMonth % 100;

      const daysInMonth = new Date(
        Date.UTC(year, month, 0)
      ).getUTCDate();

      const dates =
        monthlyMap.get(latestMonth)?.dates ??
        new Set<string>();

      latestMonthPartial =
        dates.size < daysInMonth;
    }

    return {
      filteredData,

      totalDeliveredMWh:
        totalDeliveredKWh / 1000,

      geographicallyMatchedMWh:
        geographicallyMatchedKWh / 1000,

      unmatchedDeliveredMWh:
        unmatchedDeliveredKWh / 1000,

      unmatchedRecords: unmatchedData.length,

      hasGeographicSelection,

      totalMeters,

      totalRecords: reportingData.length,

      latestMonth,

      latestMonthDeliveredMWh:
        latestMonthData?.deliveredMWh ?? 0,

      latestMonthPartial,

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

  const contextLabel =
    selectedProvinces.length > 0
      ? selectedProvinces.join(", ")
      : "All Provinces";

  const latestMonthLabel = formatMonth(
    analytics.latestMonth
  );

  const kpis = [
    {
      label: analytics.hasGeographicSelection
        ? "Energy Delivered (Selected Geography)"
        : "Total Energy Delivered",
      value: `${formatEnergy(
        analytics.totalDeliveredMWh
      )} MWh`,
    },
    {
      label: "Latest Monthly Delivery (Matched)",
      value: `${formatEnergy(
        analytics.latestMonthDeliveredMWh
      )} MWh`,
    },
    {
      label: "Delivery Meters",
      value: analytics.totalMeters.toLocaleString(
        "en-ZA"
      ),
    },
    {
      label: "Delivery Records",
      value: analytics.totalRecords.toLocaleString(
        "en-ZA"
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hierarchy and date filters */}
      <EnergyDeliveredHierarchyFilters data={data} />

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
          {analytics.latestMonthPartial
            ? " (Partial calendar coverage)"
            : ""}
        </p>

        <p className="text-sm text-slate-600 mt-1">
          Reporting period: {fromDate || "All dates"} to{" "}
          {toDate || "All dates"}
        </p>

        {!analytics.hasGeographicSelection &&
          analytics.unmatchedRecords > 0 && (
            <p className="text-sm text-amber-700 mt-3">
              {analytics.unmatchedRecords.toLocaleString(
                "en-ZA"
              )}{" "}
              readings (
              {formatEnergy(
                analytics.unmatchedDeliveredMWh
              )}{" "}
              MWh) could not be assigned to a geographic
              hierarchy. They are included in the overall
              total but excluded from geographic charts.
            </p>
          )}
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
        This is only a Demonstration data.
      </p>
    </div>
  );
}