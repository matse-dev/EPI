"use client";

import { useEffect, useMemo, useState } from "react";
import { useFilters } from "../../context/FilterContext";
import RevenueByGeographyChartClient from "./RevenueByGeographyChartClient";

interface RevenueRecord {
  province: string;
  town: string;
  substationID: string;
  feederID: string;
  revenue: number;
}

interface ChartRecord {
  location: string;
  revenue: number;
}

type DrillLevel =
  | "province"
  | "town"
  | "substation"
  | "feeder";

const PAGE_SIZE = 15;

export default function RevenueByGeographyChart() {
  const { filters } = useFilters();

  const [records, setRecords] = useState<RevenueRecord[]>([]);
  const [level, setLevel] = useState<DrillLevel>("province");

  const [selectedProvince, setSelectedProvince] = useState("");
  const [selectedTown, setSelectedTown] = useState("");
  const [selectedSubstation, setSelectedSubstation] = useState("");

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fromDate = filters.deliveryFromDate ?? "";
  const toDate = filters.deliveryToDate ?? "";

  // Load revenue whenever reporting dates change.
  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();

        if (fromDate) {
          params.set("fromDate", fromDate);
        }

        if (toDate) {
          params.set("toDate", toDate);
        }

        const query = params.toString();

        const url = query
          ? `/api/geographic-revenue?${query}`
          : "/api/geographic-revenue";

        const response = await fetch(url, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to load geographic revenue");
        }

        const result = await response.json();

        if (!Array.isArray(result)) {
          throw new Error("Invalid geographic revenue response");
        }

        if (!controller.signal.aborted) {
          setRecords(result);
          setPage(1);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error(err);
        setError("Unable to load geographic revenue.");
        setRecords([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => controller.abort();
  }, [fromDate, toDate]);

  // Apply geographic dashboard filters.
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      if (
        filters.regions.length > 0 &&
        !filters.regions.includes(record.province)
      ) {
        return false;
      }

      if (
        filters.zones.length > 0 &&
        !filters.zones.includes(record.town)
      ) {
        return false;
      }

      return true;
    });
  }, [records, filters.regions, filters.zones]);

  // Reset drill-down when geographic filters change.
  useEffect(() => {
    setLevel("province");
    setSelectedProvince("");
    setSelectedTown("");
    setSelectedSubstation("");
    setPage(1);
  }, [filters.regions, filters.zones]);

  // Filter records according to the selected drill-down.
  const currentRecords = useMemo(() => {
    return filteredRecords.filter((record) => {
      if (
        level !== "province" &&
        record.province !== selectedProvince
      ) {
        return false;
      }

      if (
        (level === "substation" || level === "feeder") &&
        record.town !== selectedTown
      ) {
        return false;
      }

      if (
        level === "feeder" &&
        record.substationID !== selectedSubstation
      ) {
        return false;
      }

      return true;
    });
  }, [
    filteredRecords,
    level,
    selectedProvince,
    selectedTown,
    selectedSubstation,
  ]);

  // Aggregate revenue by the current geographic level.
  const chartData = useMemo<ChartRecord[]>(() => {
    const grouped = new Map<string, number>();

    for (const record of currentRecords) {
      const name =
        level === "province"
          ? record.province
          : level === "town"
          ? record.town
          : level === "substation"
          ? record.substationID
          : record.feederID;

      if (!name) continue;

      const amount = Number(record.revenue);

      if (!Number.isFinite(amount)) continue;

      grouped.set(
        name,
        (grouped.get(name) ?? 0) + amount
      );
    }

    return [...grouped.entries()]
      .map(([location, revenue]) => ({
        location,
        revenue,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [currentRecords, level]);

  // Pagination: maximum 15 bars at every hierarchy level.
  const totalPages = Math.max(
    1,
    Math.ceil(chartData.length / PAGE_SIZE)
  );

  const currentPage = Math.max(
    1,
    Math.min(page, totalPages)
  );

  const visibleData = chartData.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const startItem =
    chartData.length === 0
      ? 0
      : (currentPage - 1) * PAGE_SIZE + 1;

  const endItem = Math.min(
    currentPage * PAGE_SIZE,
    chartData.length
  );

  // Total revenue across all records in the current selection.
  const totalRevenue = currentRecords.reduce(
    (sum, record) => {
      const amount = Number(record.revenue);

      return sum + (
        Number.isFinite(amount) ? amount : 0
      );
    },
    0
  );

  // Drill down through geographic hierarchy.
  const handleSelect = (name: string) => {
    if (level === "province") {
      setSelectedProvince(name);
      setSelectedTown("");
      setSelectedSubstation("");
      setLevel("town");
    } else if (level === "town") {
      setSelectedTown(name);
      setSelectedSubstation("");
      setLevel("substation");
    } else if (level === "substation") {
      setSelectedSubstation(name);
      setLevel("feeder");
    }

    setPage(1);
  };

  // Navigate back through hierarchy.
  const handleBack = () => {
    if (level === "feeder") {
      setLevel("substation");
      setSelectedSubstation("");
    } else if (level === "substation") {
      setLevel("town");
      setSelectedTown("");
    } else if (level === "town") {
      setLevel("province");
      setSelectedProvince("");
    }

    setPage(1);
  };

  // Pagination navigation.
  const handlePrevious = () => {
    setPage((previous) =>
      Math.max(1, previous - 1)
    );
  };

  const handleNext = () => {
    setPage((previous) =>
      Math.min(totalPages, previous + 1)
    );
  };

  const title =
    level === "province"
      ? "Revenue by Province"
      : level === "town"
      ? `Revenue by Town - ${selectedProvince}`
      : level === "substation"
      ? `Revenue by Substation - ${selectedTown}`
      : `Revenue by Feeder - ${selectedSubstation}`;

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 min-h-[480px]">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <h2 className="text-xl font-bold text-slate-900">
          {title}
        </h2>

        {level !== "province" && (
          <button
            type="button"
            onClick={handleBack}
            className="px-3 py-1.5 border border-slate-300 rounded text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            ← Back
          </button>
        )}
      </div>

      {/* Description */}
      <p className="text-sm text-slate-500 mb-2">
        Actual billed revenue (R).
        {level !== "feeder" &&
          " Select a bar to drill down."}
      </p>

      {/* Total Revenue */}
      {!loading && !error && (
        <div className="mb-4 text-sm text-slate-700">
          Total Revenue:{" "}
          <strong>
            R{" "}
            {totalRevenue.toLocaleString("en-ZA", {
              maximumFractionDigits: 2,
            })}
          </strong>
        </div>
      )}

      {/* Chart */}
      {loading ? (
        <p className="text-slate-500">
          Loading revenue...
        </p>
      ) : error ? (
        <p className="text-red-600">
          {error}
        </p>
      ) : visibleData.length === 0 ? (
        <p className="text-slate-500">
          No revenue data available for this selection.
        </p>
      ) : (
        <>
          <RevenueByGeographyChartClient
            data={visibleData}
            onSelect={
              level === "feeder"
                ? undefined
                : handleSelect
            }
          />

          {/* Pagination Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 border-t border-slate-100 pt-4">
            <p className="text-sm text-slate-600">
              Showing {startItem} - {endItem} of{" "}
              {chartData.length}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={handlePrevious}
                className="px-3 py-1.5 border border-slate-300 rounded text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={handleNext}
                className="px-3 py-1.5 border border-slate-300 rounded text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}