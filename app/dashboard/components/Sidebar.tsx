"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    {
      name: "Executive Dashboard",
      href: "/dashboard/executive-dashboard",
      icon: "📊",
    },
    {
      name: "Energy Delivered",
      href: "/dashboard/energy-delivered",
      icon: "🔌",
    },
    {
      name: "Energy Balance",
      href: "/dashboard/energy-balance",
      icon: "⚡",
    },
    {
      name: "Geographic Intelligence",
      href: "/dashboard/geographic-intelligence",
      icon: "🌍",
    },
    {
      name: "Revenue Intelligence",
      href: "/dashboard/revenue-intelligence",
      icon: "💰",
    },
    {
      name: "Customer Intelligence",
      href: "/dashboard/customer-intelligence",
      icon: "👥",
    },
    {
      name: "Forecast Intelligence",
      href: "/dashboard/forecast-intelligence",
      icon: "🔮",
    },
    {
      name: "External Factors",
      href: "/dashboard/external-factors",
      icon: "🌦️",
    },
    {
      name: "ML Models",
      href: "/dashboard/ml-models",
      icon: "🤖",
    },
    {
      name: "ML Model Approval",
      href: "/dashboard/ml-models/model-approval",
      icon: "✅",
    },
    {
      name: "Administration",
      href: "/dashboard/administration",
      icon: "⚙️",
    },
  ];

  return (
    <aside className="w-72 min-h-screen bg-slate-900 text-white flex flex-col">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-2xl font-bold">
          EPI
        </h1>

        <p className="text-sm text-slate-400 mt-1">
          Energy Performance Intelligence
        </p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-4 px-4 py-3 rounded-lg transition ${
                active
                  ? "bg-slate-700 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span className="text-2xl min-w-[32px] text-center">
                {item.icon}
              </span>

              <span className="font-medium">
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}