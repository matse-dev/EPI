export default function SubstationRanking() {
  const substations = [
    { name: "Substation North", loss: "12.8%" },
    { name: "Substation West", loss: "10.4%" },
    { name: "Substation South", loss: "8.7%" },
    { name: "Substation East", loss: "7.1%" },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold mb-4 text-slate-900">
        Worst Performing Substations
      </h2>

      <div className="space-y-3">
        {substations.map((station) => (
          <div
            key={station.name}
            className="flex justify-between border-b border-slate-200 pb-2"
          >
            <span className="text-slate-800 font-medium">
              {station.name}
            </span>

            <span className="font-bold text-red-600">
              {station.loss}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}