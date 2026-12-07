import Link from "next/link";

const adminAreas = [
  {
    title: "Configuration",
    value: "24",
    label: "Active Configurations",
    href: "/dashboard/administration/configuration",
  },
  {
    title: "Data Governance",
    value: "96%",
    label: "Compliance Score",
    href: "/dashboard/administration/data-governance",
  },
  {
    title: "Source Registry",
    value: "8",
    label: "Registered Sources",
    href: "/dashboard/administration/data-platform/source-registry",
  },
  {
    title: "Field Mapping",
    value: "152",
    label: "Mapped Fields",
    href: "/dashboard/administration/data-platform/field-mapping",
  },
  {
    title: "Data Quality",
    value: "97%",
    label: "Quality Score",
    href: "/dashboard/administration/data-platform/data-quality",
  },
  {
    title: "Pipeline Health",
    value: "11/12",
    label: "Healthy Pipelines",
    href: "/dashboard/administration/data-platform/pipeline-health",
  },
];

export default function AdministrationLandingPage() {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-2xl font-bold text-slate-900">
          Administration Overview
        </h2>

        <p className="text-slate-600 mt-2">
          Monitor platform configuration, governance,
          data quality and operational readiness.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {adminAreas.map((item) => (
          <Link key={item.title} href={item.href}>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition cursor-pointer">
              <div className="text-sm text-slate-500">
                {item.title}
              </div>

              <div className="text-3xl font-bold text-slate-900 mt-2">
                {item.value}
              </div>

              <div className="text-sm text-slate-600 mt-1">
                {item.label}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}