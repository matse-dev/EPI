import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";

const REVENUE_FILE =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\revenue.xlsx";

export interface RevenueRecord {
  RevenueID?: string;
  BillingMonth?: string;
  CustomerID?: string;
  MeterID?: string;
  TransformerID?: string;
  Province?: string;
  Town?: string;
  TariffCode?: string;
  RevenueAmount?: string | number;
  CollectedAmount?: string | number;
  OutstandingAmount?: string | number;
  CollectionRate?: string | number;
  InvoiceStatus?: string;
  PaymentStatus?: string;
}

export async function loadRevenue(): Promise<RevenueRecord[]> {
  if (!fs.existsSync(REVENUE_FILE)) {
    throw new Error(
      `Revenue data file not found: ${REVENUE_FILE}`
    );
  }

  const buffer = fs.readFileSync(REVENUE_FILE);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const sheetName = workbook.SheetNames[0];

  if (!sheetName) {
    throw new Error(
      "Revenue workbook contains no worksheets."
    );
  }

  const worksheet = workbook.Sheets[sheetName];

  if (!worksheet) {
    throw new Error(
      "Revenue workbook contains no valid worksheet."
    );
  }

  return XLSX.utils.sheet_to_json<RevenueRecord>(
    worksheet,
    {
      defval: null,
    }
  );
}
