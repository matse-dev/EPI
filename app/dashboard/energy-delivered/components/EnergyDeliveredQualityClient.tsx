"use client";

import { useMemo } from "react";
import { useFilters } from "../../context/FilterContext";

import {
  calculateDeliveryQuality,
  type DeliveryQualityFilters,
  type DeliveryQualityRecord,
} from "@/app/data/demo/services/energyDeliveredQualityCalculator";

import DeliveryQualityCharts from "./DeliveryQualityCharts";

interface QualityData {
  validation: {
    rawRecords: number;
    acceptedRecords: number;
    excludedRecords: number;
    missingMeterIDs: number;
    invalidMonthValues: number;
    invalidEnergyValues: number;
    negativeEnergyValues: number;
    acceptedRatePercent: number;
  };

  qualityRecords: DeliveryQualityRecord[];
  masterMeterIDs: string[];
}

interface Props {
  quality: QualityData;
}

const formatNumber = (value: number) =>
  value.toLocaleString("en-ZA");

const formatPercent = (value: number) =>
  `${value.toFixed(2)}%`;

function QualityCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow">
      <p className="text-sm text-slate-600">
        {title}
      </p>

      <p className="mt-2 text-2xl font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-100 py-3 last:border-0">
      <span className="text-sm text-slate-600">
        {label}
      </span>

      <span className="text-sm font-semibold text-slate-900 text-right">
        {typeof value === "number"
          ? formatNumber(value)
          : value}
      </span>
    </div>
  );
}

function DistributionTable({
  title,
  data,
}: {
  title: string;
  data: Record<string, number>;
}) {
  const entries = Object.entries(data).sort(
    (a, b) => b[1] - a[1]
  );

  const total = entries.reduce(
    (sum, [, count]) => sum + count,
    0
  );

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow">
      <h3 className="mb-4 text-lg font-semibold text-slate-900">
        {title}
      </h3>

      {entries.length === 0 ? (
        <p className="text-sm text-slate-500">
          No records available.
        </p>
      ) : (
        <div className="space-y-4">
          {entries.map(([label, count]) => {
            const percent =
              total > 0 ? (count / total) * 100 : 0;

            return (
              <div key={label}>
                <div className="mb-1 flex justify-between gap-3 text-sm">
                  <span className="text-slate-700">
                    {label}
                  </span>

                  <span className="font-semibold text-slate-900">
                    {formatNumber(count)} (
                    {percent.toFixed(1)}%)
                  </span>
                </div>

                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-blue-600"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, percent)
                      )}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function EnergyDeliveredQualityClient({
  quality,
}: Props) {
  const { filters } = useFilters();

  // Shared reporting period
  const fromDate = filters.deliveryFromDate ?? "";
  const toDate = filters.deliveryToDate ?? "";

  const filteredQuality = useMemo(() => {
    const selectedFilters: DeliveryQualityFilters = {
      regions: filters.regions,
      deliveryClusters: filters.deliveryClusters ?? [],
      deliveryOUs: filters.deliveryOUs ?? [],
      deliveryCNCs: filters.deliveryCNCs ?? [],
      deliverySubstations:
        filters.deliverySubstations ?? [],
      deliveryFeeders: filters.deliveryFeeders ?? [],
      deliveryMeters: filters.deliveryMeters ?? [],
    };

    // Filter quality records by the same date range
    // used by EnergyDeliveredClient.
    const dateFilteredRecords =
      quality.qualityRecords.filter((row) => {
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

    return calculateDeliveryQuality(
      dateFilteredRecords,
      selectedFilters,
      quality.masterMeterIDs
    );
  }, [
    quality,
    fromDate,
    toDate,
    filters.regions,
    filters.deliveryClusters,
    filters.deliveryOUs,
    filters.deliveryCNCs,
    filters.deliverySubstations,
    filters.deliveryFeeders,
    filters.deliveryMeters,
  ]);

  const {
    hierarchyCoverage,
    meterCoverage,
    monthlyCoverage,
    qualityIndicators,
  } = filteredQuality;

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="text-xl font-bold text-slate-900">
          Energy Delivered Data Quality & Coverage
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          Geographic and date-filtered quality indicators.
          Raw-data validation remains an overall audit.
        </p>
      </div>

      {/* QUALITY KPI CARDS */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <QualityCard
          title="Hierarchy Coverage"
          value={formatPercent(
            hierarchyCoverage.coveragePercent
          )}
          description="Matched delivery records"
        />

        <QualityCard
          title="Meter Master Coverage"
          value={formatPercent(
            meterCoverage.coveragePercent
          )}
          description="Matched delivery meters"
        />

        <QualityCard
          title="30-Minute Reading Coverage"
          value={formatPercent(
            monthlyCoverage.coveragePercent
          )}
          description="Available readings against expected 30-minute intervals"
        />

        <QualityCard
          title="Excluded Records (Overall)"
          value={formatNumber(
            quality.validation.excludedRecords
          )}
          description="Excluded raw records across the full dataset"
        />
      </div>

      {/* HIERARCHY AND METER COVERAGE */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-lg bg-white p-5 shadow">
          <h3 className="text-lg font-semibold text-slate-900">
            Hierarchy Matching
          </h3>

          <DetailRow
            label="Total Records"
            value={hierarchyCoverage.totalRecords}
          />

          <DetailRow
            label="Matched Records"
            value={hierarchyCoverage.matchedRecords}
          />

          <DetailRow
            label="Unmatched Records"
            value={hierarchyCoverage.unmatchedRecords}
          />
        </div>

        <div className="rounded-lg bg-white p-5 shadow">
          <h3 className="text-lg font-semibold text-slate-900">
            Meter Coverage
          </h3>

          <DetailRow
            label="Delivery Meters"
            value={meterCoverage.deliveryMeters}
          />

          <DetailRow
            label="Matched Meters"
            value={meterCoverage.matchedMeters}
          />

          <DetailRow
            label="Unmatched Meters"
            value={meterCoverage.unmatchedMeters}
          />
        </div>
      </div>

      {/* 30-MINUTE READING COMPLETENESS */}
      <div className="rounded-lg bg-white p-5 shadow">
        <h3 className="mb-4 text-lg font-semibold text-slate-900">
          30-Minute Reading Completeness
        </h3>

        <DetailRow
          label="Expected Readings"
          value={monthlyCoverage.expectedReadings}
        />

        <DetailRow
          label="Available Readings"
          value={monthlyCoverage.availableReadings}
        />

        <DetailRow
          label="Missing Readings"
          value={monthlyCoverage.missingReadings}
        />

        <DetailRow
          label="Duplicate Meter-Interval Groups"
          value={monthlyCoverage.duplicateReadingGroups}
        />

        <DetailRow
          label="Additional Duplicate Records"
          value={monthlyCoverage.duplicateReadingRecords}
        />

        <h4 className="mt-5 font-semibold text-slate-800">
          Missing Intervals by Month
        </h4>

        <div className="mt-2 max-h-[300px] overflow-y-auto">
          {monthlyCoverage.missingReadingsByMonth.length ===
          0 ? (
            <p className="text-sm text-slate-500">
              No reporting months available.
            </p>
          ) : (
            monthlyCoverage.missingReadingsByMonth.map(
              (item) => (
                <DetailRow
                  key={item.month}
                  label={String(item.month)}
                  value={item.missing}
                />
              )
            )
          )}
        </div>
      </div>

      {/* READING QUALITY DISTRIBUTIONS */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <DistributionTable
          title="Quality Flags"
          data={qualityIndicators.qualityFlags}
        />

        <DistributionTable
          title="Reading Status"
          data={qualityIndicators.readingStatuses}
        />

        <DistributionTable
          title="Reading Types"
          data={qualityIndicators.readingTypes}
        />

        <DistributionTable
          title="Data Origins"
          data={qualityIndicators.dataOrigins}
        />
      </div>

      {/* OVERALL RAW DATA VALIDATION */}
      <div className="rounded-lg bg-white p-5 shadow">
        <h3 className="text-lg font-semibold text-slate-900">
          Overall Raw Data Validation
        </h3>

        <DetailRow
          label="Raw Records"
          value={quality.validation.rawRecords}
        />

        <DetailRow
          label="Accepted Records"
          value={quality.validation.acceptedRecords}
        />

        <DetailRow
          label="Excluded Records"
          value={quality.validation.excludedRecords}
        />

        <DetailRow
          label="Missing Meter IDs"
          value={quality.validation.missingMeterIDs}
        />

        <DetailRow
          label="Invalid DateTime Values"
          value={quality.validation.invalidMonthValues}
        />

        <DetailRow
          label="Invalid Energy Values"
          value={quality.validation.invalidEnergyValues}
        />

        <DetailRow
          label="Negative Energy Values"
          value={quality.validation.negativeEnergyValues}
        />

        <DetailRow
          label="Accepted Rate"
          value={formatPercent(
            quality.validation.acceptedRatePercent
          )}
        />
      </div>

      {/* DATA QUALITY CHARTS */}
      <DeliveryQualityCharts
        monthlyCoverage={monthlyCoverage}
        qualityIndicators={qualityIndicators}
      />

      {/* DISCLAIMER */}
      <p className="text-xs text-amber-700">
        Demonstration data. Quality metrics reflect
        selected geographic and date filters.
        Completeness assumes each selected meter reports
        every 30 minutes throughout the observed period.
        Raw-data validation covers the full dataset.
      </p>

    </div>
  );
}