"use client";

import { usePathname } from "next/navigation";

export default function BreadcrumbNavigation() {
  const pathname = usePathname();

  const pageName =
    pathname
      .split("/")
      .pop()
      ?.split("-")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1)
      )
      .join(" ") || "Dashboard";

  return (
    <div className="text-sm text-slate-500 mb-4">
      Dashboard
      <span className="mx-2">›</span>
      {pageName}
    </div>
  );
}