export default function HierarchyConfigurationPanel() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Hierarchy Configuration
      </h2>

      <div className="space-y-3 text-slate-700">
        <div>Level 1 → Cluster</div>
        <div>Level 2 → Region</div>
        <div>Level 3 → Zone</div>
        <div>Level 4 → Substation</div>
      </div>
    </div>
  );
}