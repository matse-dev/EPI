export default function OpportunityFunnel() {
  const steps = [
    { label: "Detected Opportunities", value: 245, width: "w-full", colour: "bg-blue-600" },
    { label: "Investigated", value: 188, width: "w-5/6", colour: "bg-blue-500" },
    { label: "Verified", value: 127, width: "w-4/6", colour: "bg-green-500" },
    { label: "Recovery Actions", value: 82, width: "w-3/6", colour: "bg-amber-500" },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-6">
        Opportunity Funnel
      </h2>

      <div className="flex flex-col items-center space-y-3">
        {steps.map((step) => (
          <div
            key={step.label}
            className={`${step.width} ${step.colour} text-white rounded-lg py-4 px-6 text-center`}
          >
            <div className="font-semibold">
              {step.label}
            </div>

            <div className="text-2xl font-bold">
              {step.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}