import { Pill } from "@/components/ui/pill";
import { Check, InfoButton, MarketingScreen, SoonButton } from "./chrome";
import { HeroPhoto } from "./pricing-view";

const tiers = [
  {
    title: "Brochure stills",
    pill: "Always",
    tone: "on" as const,
    points: ["Wide corner shots", "Level verticals, lights on", "Originals, 2400 px+"],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="9" cy="10" r="2" />
        <path d="m21 16-5-5L5 20" />
      </svg>
    ),
  },
  {
    title: "360° panorama",
    pill: "Optional",
    tone: "accent" as const,
    points: ["Tripod, room centre", "Bracketed exposure", "Nobody in frame"],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
      </svg>
    ),
  },
  {
    title: "Walk capture",
    pill: "Add-on",
    tone: "accent" as const,
    points: ["Slow 4K video or 30–64 photos", "1x lens, no fisheye", "Exposure + focus locked"],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 2 3 7v10l9 5 9-5V7z" />
        <path d="M3 7l9 5 9-5M12 12v10" />
      </svg>
    ),
  },
];

const steps = [
  ["1", "Prepare", "All lights on, same blinds throughout, nothing moving. Note mirrors and TVs."],
  ["2", "Stills", "Corners at chest height, verticals level. 1 exterior hero, 3–5 details."],
  ["3", "Loop 1 · facing in", "Walk the perimeter slowly (~0.5 m/s), camera aimed at the room centre."],
  ["4", "Loop 2 · facing out", "Inner loop aimed at the walls, then repeat at waist height for the floor."],
  ["5", "Doorways", "Film each doorway walking in and out so rooms share views."],
  ["6", "Overlap", "Neighbouring views share ~half the scene. 8–16 views per room."],
  ["7", "Upload by space", "One folder or clip per space (Living, Kitchen…)."],
];

export function CaptureView() {
  return (
    <MarketingScreen current="/capture-guide">
      <section className="mx-auto h-[984px] w-full max-w-[1180px] overflow-hidden px-8 pt-10 pb-[70px] max-[760px]:h-[1860px]">
        <div className="grid items-end gap-4 min-[761px]:grid-cols-2">
          <div>
            <div className="text-[11.5px] leading-none font-semibold tracking-[0.16em] text-accent uppercase">Capture guide</div>
            <h1 className="mt-3 font-serif text-[44px] leading-[1.05] font-[350] tracking-[-0.015em] max-[760px]:text-[32px]">
              Shoot once.
              <br />
              Get a brochure, a PDF
              <br />
              and a walk-through.
            </h1>
            <div className="mt-4 flex items-center gap-2">
              <Pill tone="ok">
                <Check /> Real photos only
              </Pill>
              <InfoButton label="Foliostead never generates property imagery. Every pixel is a real photo or a real on-site capture." />
            </div>
            <div className="mt-6 flex gap-3">
              <SoonButton message="One-page PDF: generated in production" kind="dark">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 4v12M7 11l5 5 5-5M4 20h16" />
                </svg>
                One-page PDF
              </SoonButton>
              <SoonButton message="Upload checks open in a later step.">Upload checks</SoonButton>
            </div>
          </div>
          <HeroPhoto />
        </div>

        <div className="mt-12 grid gap-4 min-[761px]:grid-cols-3">
          {tiers.map((tier) => (
            <div key={tier.title} className="rounded-card border border-line bg-card p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-accent">{tier.icon}</span>
                  <h3 className="font-serif text-[19px] leading-[1.25] font-[450]">{tier.title}</h3>
                </div>
                <Pill tone={tier.tone}>{tier.pill}</Pill>
              </div>
              <div className="mt-3 flex flex-col gap-1.5">
                {tier.points.map((point) => (
                  <div key={point} className="flex items-center gap-2 text-[13px]">
                    <Check />
                    {point}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <h2 className="mt-12 font-serif text-[28px] leading-[1.15] font-[350] tracking-[-0.015em] max-[760px]:text-[23px]">Walk capture</h2>
        <div className="mt-4 grid gap-4 min-[761px]:grid-cols-4">
          {steps.map(([number, title, tip]) => (
            <div key={number} className="flex items-center gap-3 rounded-card border border-line bg-card p-[14px]">
              <b className="font-serif text-[28px] leading-none font-normal text-accent">{number}</b>
              <b className="flex-1 text-[13px]">{title}</b>
              <InfoButton label={tip} />
            </div>
          ))}
          <div className="flex items-center gap-3 rounded-card border border-line bg-paper-2 p-[14px]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 3 2 21h20z" />
              <path d="M12 10v5M12 18v.01" />
            </svg>
            <b className="flex-1 text-[13px]">Weak spots</b>
            <InfoButton label="Plain walls, big windows, railings, plants, faces. Always do the low pass for the floor." />
          </div>
        </div>

        <div className="mt-8 flex min-w-0 items-start gap-3 rounded-xl border border-[#C9D8EE] bg-[#EEF3FB] px-4 py-[14px] text-[14px] text-[#1d3557]">
          <svg className="shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
            <path d="M19 17v4M17 19h4" />
          </svg>
          <div className="flex-1">
            <b>Auto-checks after upload</b> · blur, exposure, lens, coverage, overlap
          </div>
          <InfoButton label={'Each check returns a plain fix, e.g. “Kitchen: too few floor views, re-shoot loop 2 low.” Scenes are labelled “3D captured on site”.'} />
        </div>
      </section>
    </MarketingScreen>
  );
}
