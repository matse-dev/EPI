"use client";

import { useMemo } from "react";
import { useFilters } from "../../context/FilterContext";

import {
  calculateDeliveryQuality,
  type DeliveryQualityFilters,
  type DeliveryQualityRecord,
  type DeliveryMeterInfo,
} from "@/app/data/demo/services/energyDeliveredQualityCalculator";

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
    invalidDeliveryMeters?: number;
  };

  qualityRecords: DeliveryQualityRecord[];
  masterMeterIDs: string[];
  meterInfo: DeliveryMeterInfo[];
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

export default function EnergyDeliveredQualityClient({
  quality,
}: Props) {
  const { filters } = useFilters();

  // Shared Energy Delivered reporting period
  const fromDate = filters.deliveryFromDate ?? "";
  const toDate = filters.deliveryToDate ?? "";

  const filteredQuality = useMemo(() => {
    const selectedFilters: DeliveryQualityFilters = {
      regions: filters.regions ?? [],
      deliveryClusters: filters.deliveryClusters ?? [],
      deliveryOUs: filters.deliveryOUs ?? [],
      deliveryCNCs: filters.deliveryCNCs ?? [],
      deliverySubstations:
        filters.deliverySubstations ?? [],
      deliveryFeeders: filters.deliveryFeeders ?? [],
      deliveryMeters: filters.deliveryMeters ?? [],
    };

    // Calculator handles geographic and date filtering.
    // Do not pre-filter records by date here.

    return calculateDeliveryQuality(
      quality.qualityRecords,
      selectedFilters,
      quality.masterMeterIDs,
      quality.meterInfo,
      {
        fromDate,
        toDate,
      }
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
          label="Invalid Delivery Meter IDs"
          value={
            quality.validation.invalidDeliveryMeters ?? 0
          }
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

      {/* DISCLAIMER */}
      <p className="text-xs text-amber-700">
        This is only a Demonstration data.
      </p>
    </div>
  );
}