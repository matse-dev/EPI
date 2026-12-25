import * as XLSX from "xlsx";
import fs from "fs";

let cachedHierarchy: any[] | null = null;

export async function loadHierarchy() {
  if (cachedHierarchy) {
    return cachedHierarchy;
  }

  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\hierarchy.xlsx";

  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Hierarchy file not found: ${filePath}`
    );
  }

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const sheetName = workbook.SheetNames[0];

  const worksheet = workbook.Sheets[sheetName];

  if (!worksheet) {
    throw new Error(
      "Hierarchy worksheet not found"
    );
  }

  cachedHierarchy = XLSX.utils.sheet_to_json(
    worksheet
  );

  // Temporary debugging
  const transformer = cachedHierarchy.find(
    (row) =>
      String(row.TransformerID).trim() === "TR000002"
  );

  console.log("HIERARCHY LOADER DEBUG:", {
    FilePath: filePath,
    SheetName: sheetName,
    TotalRecords: cachedHierarchy.length,
    TransformerTR000002: transformer,
  });

  return cachedHierarchy;
}
