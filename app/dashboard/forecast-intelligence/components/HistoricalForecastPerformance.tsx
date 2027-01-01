"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

interface HistoricalDateContextValue {
  fromDate: string;
  toDate: string;
}

const HistoricalDateContext =
  createContext<HistoricalDateContextValue>({
    fromDate: "",
    toDate: "",
  });

export function useHistoricalDateRange() {
  return useContext(HistoricalDateContext);
}

interface Props {
  children: ReactNode;
}

export default function HistoricalForecastPerformance({
  children,
}: Props) {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  return (
    <HistoricalDateContext.Provider
      value={{ fromDate, toDate }}
    >
      <section className="space-y-6">
        <div className="border-b border-slate-300 pb-3">
          <h2 className="text-2xl font-bold text-slate-900">
            Historical Forecast Performance
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Historical ML predictions compared with
            actual energy delivery and consumption.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-4">
          <label className="text-sm font-medium text-slate-700">
            From
            <input
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(event) =>
                setFromDate(event.target.value)
              }
              className="mt-1 block rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>

          <label className="text-sm font-medium text-slate-700">
            To
            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) =>
                setToDate(event.target.value)
              }
              className="mt-1 block rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              setFromDate("");
              setToDate("");
            }}
            className="rounded-lg bg-slate-800 px-4 py-2 text-sm text-white"
          >
            Reset
          </button>
        </div>

        {children}
      </section>
    </HistoricalDateContext.Provider>
  );
}