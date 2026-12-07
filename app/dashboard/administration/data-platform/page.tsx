import Link from "next/link";
import BreadcrumbNavigation from "../../components/BreadcrumbNavigation";
import DashboardHeader from "../../components/DashboardHeader";

const modules = [
  {
    title: "Source Registry",
    description:
      "Manage source systems, APIs, databases and external providers.",
    path: "/dashboard/administration/data-platform/source-registry",
  },
  {
    title: "Field Mapping",
    description:
      "Map client-specific fields to EPI business concepts.",
    path: "/dashboard/administration/data-platform/field-mapping",
  },
  {
    title: "Validation Engine",
    description:
      "Manage validation rules and quality controls.",
    path: "/dashboard/administration/data-platform/validation-engine",
  },
  {
    title: "Data Quality",
    description:
      "Monitor completeness, accuracy and consistency scores.",
    path: "/dashboard/administration/data-platform/data-quality",
  },
  {
    title: "Pipeline Health",
    description:
      "Monitor ingestion pipelines and processing status.",
    path: "/dashboard/administration/data-platform/pipeline-health",
  },
  {
    title: "Integration Status",
    description:
      "Monitor external integrations and connectivity.",
    path: "/dashboard/administration/data-platform/integration-status",
  },
];

export default function DataPlatformPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Data Platform
        </h1>

        <p className="text-slate-700 mt-2">
          Manage data sources, mappings, validations,
          integrations and platform health.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {modules.map((module) => (
          <Link key={module.title} href={module.path}>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition cursor-pointer h-full">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">
                {module.title}
              </h2>

              <p className="text-slate-600 text-sm">
                {module.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}