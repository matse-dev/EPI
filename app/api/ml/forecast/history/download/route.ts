import "server-only";

import { NextResponse } from "next/server";

import fs from "fs";
import path from "path";
import { deflateRawSync } from "zlib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HISTORY_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLOutputs\\ForecastHistory";

const TIME_ZONE = "Africa/Johannesburg";

const HISTORY_MONTHS = 12;

interface ArchiveFile {
  Month: string;
  FileName: string;
  FilePath: string;
}

function getCurrentMonth(): string {
  const parts = new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
    }
  ).formatToParts(new Date());

  const year = parts.find(
    (part) => part.type === "year"
  )?.value;

  const month = parts.find(
    (part) => part.type === "month"
  )?.value;

  return `${year}-${month}`;
}

function getPreviousMonths(): string[] {
  const currentMonth = getCurrentMonth();

  const [year, month] = currentMonth
    .split("-")
    .map(Number);

  const months: string[] = [];

  for (
    let index = 1;
    index <= HISTORY_MONTHS;
    index++
  ) {
    const date = new Date(
      Date.UTC(
        year,
        month - 1 - index,
        1
      )
    );

    months.push(
      date.toISOString().slice(0, 7)
    );
  }

  return months;
}

function getAvailableArchives(): ArchiveFile[] {
  if (!fs.existsSync(HISTORY_DIRECTORY)) {
    return [];
  }

  return getPreviousMonths()
    .map((month) => {
      const fileName =
        `EPI_Forecast_History_${month}.xlsx`;

      const filePath = path.join(
        HISTORY_DIRECTORY,
        fileName
      );

      return {
        Month: month,
        FileName: fileName,
        FilePath: filePath,
      };
    })
    .filter(
      (record) =>
        fs.existsSync(record.FilePath) &&
        fs.statSync(record.FilePath).isFile()
    );
}

// =====================================================
// ZIP CRC32
// =====================================================

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff;

  for (const byte of buffer) {
    crc ^= byte;

    for (let bit = 0; bit < 8; bit++) {
      crc =
        (crc >>> 1) ^
        (crc & 1 ? 0xedb88320 : 0);
    }
  }

  return (crc ^ 0xffffffff) >>> 0;
}

// =====================================================
// CREATE ZIP
// =====================================================

function createZip(
  files: ArchiveFile[]
): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];

  let offset = 0;

  for (const file of files) {
    const content = fs.readFileSync(
      file.FilePath
    );

    const compressed =
      deflateRawSync(content);

    const fileName = Buffer.from(
      file.FileName,
      "utf8"
    );

    const checksum =
      crc32(content);

    const localHeader =
      Buffer.alloc(30);

    localHeader.writeUInt32LE(
      0x04034b50,
      0
    );

    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(8, 8);

    localHeader.writeUInt32LE(
      checksum,
      14
    );

    localHeader.writeUInt32LE(
      compressed.length,
      18
    );

    localHeader.writeUInt32LE(
      content.length,
      22
    );

    localHeader.writeUInt16LE(
      fileName.length,
      26
    );

    localParts.push(
      localHeader,
      fileName,
      compressed
    );

    const centralHeader =
      Buffer.alloc(46);

    centralHeader.writeUInt32LE(
      0x02014b50,
      0
    );

    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);

    centralHeader.writeUInt32LE(
      checksum,
      16
    );

    centralHeader.writeUInt32LE(
      compressed.length,
      20
    );

    centralHeader.writeUInt32LE(
      content.length,
      24
    );

    centralHeader.writeUInt16LE(
      fileName.length,
      28
    );

    centralHeader.writeUInt32LE(
      offset,
      42
    );

    centralParts.push(
      centralHeader,
      fileName
    );

    offset +=
      localHeader.length +
      fileName.length +
      compressed.length;
  }

  const centralDirectory =
    Buffer.concat(centralParts);

  const endHeader =
    Buffer.alloc(22);

  endHeader.writeUInt32LE(
    0x06054b50,
    0
  );

  endHeader.writeUInt16LE(
    files.length,
    8
  );

  endHeader.writeUInt16LE(
    files.length,
    10
  );

  endHeader.writeUInt32LE(
    centralDirectory.length,
    12
  );

  endHeader.writeUInt32LE(
    offset,
    16
  );

  return Buffer.concat([
    ...localParts,
    centralDirectory,
    endHeader,
  ]);
}

// =====================================================
// DOWNLOAD LAST 1 YEAR
// =====================================================

export async function GET() {
  try {
    const archives =
      getAvailableArchives();

    if (archives.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "No completed forecast archives are available for the last 12 months.",
        },
        { status: 404 }
      );
    }

    const zipBuffer =
      createZip(archives);

    const date = new Date()
      .toISOString()
      .slice(0, 10);

    const fileName =
      `EPI_Forecast_History_Last1Year_${date}.zip`;

    return new NextResponse(
      new Uint8Array(zipBuffer),
      {
        status: 200,
        headers: {
          "Content-Type":
            "application/zip",

          "Content-Disposition":
            `attachment; filename="${fileName}"`,

          "Content-Length":
            String(zipBuffer.length),

          "Cache-Control":
            "no-store",
        },
      }
    );
  } catch (error) {
    console.error(
      "Forecast history download failed:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to download forecast history.",
      },
      { status: 500 }
    );
  }
}