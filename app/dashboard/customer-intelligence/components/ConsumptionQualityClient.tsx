"use client";

import { useMemo } from "react";
import { useFilters } from "../../context/FilterContext";

import {
  calculateConsumptionQuality,
  type ConsumptionQualityFilters,
} from "@/app/data/demo/services/consumptionQualityCalculator";

import type { ConsumptionRecord } from "@/app/data/demo/loaders/consumptionLoader";

interface ConsumptionQualityData {
  validation: {
    rawRecords: number;
    acceptedRecords: number;
    excludedRecords: number;
    invalidEnergyValues: number;
    negativeEnergyValues: number;
    missingCustomerIDs: number;
    missingMeterIDs: number;
    acceptedRatePercent: number;
  };

  relationships: {
    missingCustomers: number;
    meterMismatches: number;
    transformerMismatches: number;
    geographicMismatches: number;
  };

  qualityRecords: ConsumptionRecord[];
}

interface Props {
  quality: ConsumptionQualityData;
}

function formatNumber(value: number): string {
  return value.toLocaleString("en-ZA");
}

function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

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

export default function ConsumptionQualityClient({
  quality,
}: Props) {
  const { filters } = useFilters();

  const filteredQuality = useMemo(() => {
    const selectedFilters: ConsumptionQualityFilters = {
      regions: filters.regions ?? [],
      towns: [],
      customerIDs: [],
      meterIDs: [],
      fromDate: "",
      toDate: "",
    };

    return calculateConsumptionQuality(
      quality.qualityRecords,
      selectedFilters
    );
  }, [quality, filters.regions]);

  const totalRecords = filteredQuality.totalRecords;

  const validRate =
    totalRecords === 0
      ? 0
      : (filteredQuality.validEnergyRecords /
          totalRecords) *
        100;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="text-xl font-bold text-slate-900">
          Consumption Data Quality & Coverage
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          Geographic quality indicators for customer
          consumption readings. Raw-data validation
          remains an overall audit.
        </p>
      </div>

      {/* QUALITY KPI CARDS */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <QualityCard
          title="Valid Energy Records"
          value={formatPercent(validRate)}
          description="Valid non-negative consumption values"
        />

        <QualityCard
          title="Customer Coverage"
          value={formatNumber(
            filteredQuality.uniqueCustomers
          )}
          description="Unique customers in selected records"
        />

        <QualityCard
          title="Consumption Meters"
          value={formatNumber(
            filteredQuality.uniqueMeters
          )}
          description="Unique customer consumption meters"
        />

        <QualityCard
          title="Excluded Records (Overall)"
          value={formatNumber(
            quality.validation.excludedRecords
          )}
          description="Excluded raw consumption records"
        />
      </div>

      {/* RECORD COMPLETENESS */}
      <div className="rounded-lg bg-white p-5 shadow">
        <h3 className="text-lg font-semibold text-slate-900">
          Consumption Record Completeness
        </h3>

        <DetailRow
          label="Total Records"
          value={filteredQuality.totalRecords}
        />

        <DetailRow
          label="Valid Energy Records"
          value={filteredQuality.validEnergyRecords}
        />

        <DetailRow
          label="Invalid Energy Records"
          value={filteredQuality.invalidEnergyRecords}
        />

        <DetailRow
          label="Missing Customer IDs"
          value={filteredQuality.missingCustomerIDs}
        />

        <DetailRow
          label="Missing Meter IDs"
          value={filteredQuality.missingMeterIDs}
        />
      </div>

      {/* DUPLICATE CHECKS */}
      <div className="rounded-lg bg-white p-5 shadow">
        <h3 className="text-lg font-semibold text-slate-900">
          Duplicate Reading Checks
        </h3>

        <DetailRow
          label="Duplicate Reading IDs"
          value={filteredQuality.duplicateReadingIDs}
        />

        <DetailRow
          label="Duplicate Meter Intervals"
          value={
            filteredQuality.duplicateMeterIntervals
          }
        />
      </div>

      {/* CUSTOMER RELATIONSHIP VALIDATION */}
      <div className="rounded-lg bg-white p-5 shadow">
        <h3 className="text-lg font-semibold text-slate-900">
          Customer & Meter Relationship Validation
          (Overall)
        </h3>

        <DetailRow
          label="Missing Customers"
          value={quality.relationships.missingCustomers}
        />

        <DetailRow
          label="Meter Mismatches"
          value={quality.relationships.meterMismatches}
        />

        <DetailRow
          label="Transformer Mismatches"
          value={
            quality.relationships.transformerMismatches
          }
        />

        <DetailRow
          label="Geographic Mismatches"
          value={
            quality.relationships.geographicMismatches
          }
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
          label="Invalid Energy Values"
          value={quality.validation.invalidEnergyValues}
        />

        <DetailRow
          label="Negative Energy Values"
          value={quality.validation.negativeEnergyValues}
        />

        <DetailRow
          label="Missing Customer IDs"
          value={quality.validation.missingCustomerIDs}
        />

        <DetailRow
          label="Missing Meter IDs"
          value={quality.validation.missingMeterIDs}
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
        This is only Demonstration data.
      </p>
    </div>
  );
}