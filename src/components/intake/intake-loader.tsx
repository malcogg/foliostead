"use client";

const steps = ["Reading your listing", "Importing photos", "Organizing facts & details", "Preparing Details & Photos"];

export function IntakeLoader({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-paper/90">
      <div className="w-[min(420px,92vw)] rounded-card border border-line bg-white p-6 shadow-float">
        <h3 className="font-serif text-[22px] font-[350]">Folio is preparing your brochure</h3>
        <ol className="mt-4 flex flex-col gap-2 text-[14px]">
          {steps.map((step, index) => (
            <li key={step} className="flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-full bg-paper-2 text-[11px] font-semibold">{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
