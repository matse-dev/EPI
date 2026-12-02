export default function OnboardingChecklist() {
  const steps = [
    { task: "Source Connected", done: true },
    { task: "File Uploaded", done: true },
    { task: "Field Mapping Completed", done: true },
    { task: "Validation Passed", done: true },
    { task: "Initial Load Completed", done: false },
    { task: "Dashboard Published", done: false },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Onboarding Checklist
      </h2>

      <div className="space-y-3">
        {steps.map((step) => (
          <div
            key={step.task}
            className="flex items-center justify-between border-b pb-2"
          >
            <span className="font-medium text-slate-700">
              {step.task}
            </span>

            <span className="text-xl">
              {step.done ? "✅" : "⬜"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}