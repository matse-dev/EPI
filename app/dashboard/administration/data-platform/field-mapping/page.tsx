import BreadcrumbNavigation from "../../../components/BreadcrumbNavigation";
import DashboardHeader from "../../../components/DashboardHeader";

const mappings = [
  {
    sourceField: "CustomerClass",
    businessConcept: "Customer Segment",
  },
  {
    sourceField: "RateCategory",
    businessConcept: "Tariff",
  },
  {
    sourceField: "Region",
    businessConcept: "Location",
  },
  {
    sourceField: "MarketSegment",
    businessConcept: "Customer Segment",
  },
  {
    sourceField: "TariffCode",
    businessConcept: "Tariff",
  },
];

export default function FieldMappingPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Field Mapping
        </h1>

        <p className="text-slate-700 mt-2">
          Map client-specific fields to EPI business concepts.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 px-5 py-3">
          <h2 className="text-white text-lg font-semibold">
            Active Field Mappings
          </h2>
        </div>

        <table className="w-full">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-4 text-left">Source Field</th>
              <th className="p-4 text-left">Business Concept</th>
            </tr>
          </thead>

          <tbody>
            {mappings.map((mapping, index) => (
              <tr
                key={index}
                className="border-t border-slate-200"
              >
                <td className="p-4">
                  {mapping.sourceField}
                </td>

                <td className="p-4">
                  {mapping.businessConcept}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}