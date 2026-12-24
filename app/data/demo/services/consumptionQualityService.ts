import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";

import { loadConsumption } from "../loaders/consumptionLoader";
import { loadCustomers } from "../loaders/customersLoader";

import {
  calculateConsumptionQuality,
  type ConsumptionQualityFilters,
} from "./consumptionQualityCalculator";

const EMPTY_FILTERS: ConsumptionQualityFilters = {
  regions: [],
  towns: [],
  customerIDs: [],
  meterIDs: [],
  fromDate: "",
  toDate: "",
};

function normalise(value: unknown): string {
  return String(value ?? "").trim();
}

function toNumber(value: unknown): number | null {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const number =
    typeof value === "number"
      ? value
      : Number(
          String(value)
            .trim()
            .replace(/\s/g, "")
            .replace(",", ".")
        );

  return Number.isFinite(number) ? number : null;
}

export async function getConsumptionQuality() {
  const [consumption, customers] = await Promise.all([
    loadConsumption(),
    loadCustomers(),
  ]);

  // Customer master lookup
  const customerMap = new Map(
    customers.map((customer) => [
      normalise(customer.CustomerID),
      customer,
    ])
  );

  let missingCustomers = 0;
  let meterMismatches = 0;
  let transformerMismatches = 0;
  let geographicMismatches = 0;

  for (const row of consumption) {
    const customer = customerMap.get(
      normalise(row.CustomerID)
    );

    if (!customer) {
      missingCustomers++;
      continue;
    }

    if (
      normalise(customer.MeterID) &&
      normalise(customer.MeterID) !==
        normalise(row.MeterID)
    ) {
      meterMismatches++;
    }

    if (
      normalise(customer.TransformerID) &&
      normalise(customer.TransformerID) !==
        normalise(row.TransformerID)
    ) {
      transformerMismatches++;
    }

    if (
      (normalise(customer.Province) &&
        normalise(customer.Province) !==
          normalise(row.Province)) ||
      (normalise(customer.Town) &&
        normalise(customer.Town) !==
          normalise(row.Town))
    ) {
      geographicMismatches++;
    }
  }

  // Overall raw-data validation
  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\consumption.xlsx";

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
    cellDates: false,
  });

  const worksheet =
    workbook.Sheets[workbook.SheetNames[0]];

  if (!worksheet) {
    throw new Error(
      "Consumption worksheet not found."
    );
  }

  const rawRows = XLSX.utils.sheet_to_json<
    Record<string, unknown>
  >(worksheet, {
    defval: "",
    raw: true,
  });

  let invalidEnergyValues = 0;
  let negativeEnergyValues = 0;
  let missingCustomerIDs = 0;
  let missingMeterIDs = 0;

  for (const row of rawRows) {
    const energy = toNumber(row.kWh);

    if (energy === null) {
      invalidEnergyValues++;
    } else if (energy < 0) {
      negativeEnergyValues++;
    }

    if (!normalise(row.CustomerID)) {
      missingCustomerIDs++;
    }

    if (!normalise(row.MeterID)) {
      missingMeterIDs++;
    }
  }

  const validation = {
    rawRecords: rawRows.length,
    acceptedRecords: consumption.length,
    excludedRecords: Math.max(
      0,
      rawRows.length - consumption.length
    ),

    invalidEnergyValues,
    negativeEnergyValues,
    missingCustomerIDs,
    missingMeterIDs,

    acceptedRatePercent:
      rawRows.length === 0
        ? 0
        : Number(
            (
              (consumption.length / rawRows.length) *
              100
            ).toFixed(2)
          ),
  };

  const overallQuality = calculateConsumptionQuality(
    consumption,
    EMPTY_FILTERS
  );

  return {
    validation,

    relationships: {
      missingCustomers,
      meterMismatches,
      transformerMismatches,
      geographicMismatches,
    },

    overallQuality,
    qualityRecords: consumption,
  };
}