import { locationIntelligenceData } from "../data/locationIntelligenceData";

export default function LocationIntelligencePanel() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Location Intelligence
      </h2>

      <div className="space-y-4">
        {locationIntelligenceData.map((item) => (
          <div
            key={item.level}
            className="border-b border-slate-200 pb-3"
          >
            <p className="font-semibold text-slate-900">
              {item.level}
            </p>

            <p className="text-slate-600 text-sm">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}