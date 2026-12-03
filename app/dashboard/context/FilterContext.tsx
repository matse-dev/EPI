"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";

import { DashboardFilterContext } from "../types/filterContextTypes";
import { defaultFilterContext } from "../data/defaultFilterContext";

interface FilterContextType {
  filters: DashboardFilterContext;
  setFilters: React.Dispatch<
    React.SetStateAction<DashboardFilterContext>
  >;
}

const FilterContext =
  createContext<FilterContextType | null>(null);

export function FilterProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [filters, setFilters] =
    useState<DashboardFilterContext>(
      defaultFilterContext
    );

  return (
    <FilterContext.Provider
      value={{
        filters,
        setFilters,
      }}
    >
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters() {
  const context = useContext(FilterContext);

  if (!context) {
    throw new Error(
      "useFilters must be used inside FilterProvider"
    );
  }

  return context;
}