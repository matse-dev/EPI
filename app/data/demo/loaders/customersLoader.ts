import * as XLSX from "xlsx";
import fs from "fs";

let cachedCustomers: any[] | null = null;
let cacheTimestamp = 0;

const CACHE_MS = 30000;

export async function loadCustomers() {
  const now = Date.now();

  if (
    cachedCustomers &&
    now - cacheTimestamp < CACHE_MS
  ) {
    return cachedCustomers;
  }

  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\customers.xlsx";

  const buffer =
    fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const sheetName =
    workbook.SheetNames[0];

  const worksheet =
    workbook.Sheets[sheetName];

  cachedCustomers =
    XLSX.utils.sheet_to_json(
      worksheet
    );

  cacheTimestamp = now;

  return cachedCustomers;
}