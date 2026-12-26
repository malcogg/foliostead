import type { CSSProperties, ReactNode } from "react";
import type { BrochureDocument, BrochurePhoto } from "@/lib/brochure-document";

export function sheetVars(doc: BrochureDocument): CSSProperties {
  return {
    ["--bpaper" as string]: doc.paper || "#FBFAF7",
    ["--bink" as string]: doc.ink || "#101B3A",
    ["--baccent" as string]: doc.accent || "#B08D4C",
    ["--bmuted" as string]: doc.muted || "#5E6B66",
    ["--brule" as string]: doc.rule || "#DCD8CC",
    ["--bpanel" as string]: doc.dark || "#101B3A",
    ["--bd" as string]: doc.heading || "Fraunces, Georgia, serif",
    ["--bt" as string]: doc.body || '"DM Sans", system-ui, sans-serif',
  };
}

export function SheetPhoto({
  photo,
  className,
  style,
}: {
  photo?: BrochurePhoto;
  className?: string;
  style?: CSSProperties;
}) {
  if (!photo) return null;
  return (
    <div className={`ps-ph ${className ?? ""}`} style={style}>
      <img src={photo.src} alt={photo.caption} />
      {photo.caption ? <span className="cap">{photo.caption}</span> : null}
    </div>
  );
}

export function SheetFacts({ doc, compact = false }: { doc: BrochureDocument; compact?: boolean }) {
  if (!doc.specs.length) return null;
  return (
    <div className="ps-facts" style={{ gridTemplateColumns: `repeat(${Math.min(4, doc.specs.length)},1fr)` }}>
      {doc.specs.map((item) => (
        <div key={item.label} className="ps-fact">
          <div className="v" style={compact ? { fontSize: 20 } : undefined}>
            {item.value}
          </div>
          <div className="l">{item.label}</div>
        </div>
      ))}
    </div>
  );
}

export function SheetList({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul className="ps-list">
      {items.slice(0, 6).map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function AgentBlock({ doc, dark = false }: { doc: BrochureDocument; dark?: boolean }) {
  const name = doc.agent || doc.company;
  if (!name && !doc.phone && !doc.email) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      {doc.headshotSrc ? (
        <img
          src={doc.headshotSrc}
          alt={name}
          style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: "1.5px solid #B08D4C" }}
        />
      ) : null}
      <div>
        {doc.agent ? <div className="ps-d" style={{ fontSize: 20 }}>{doc.agent}</div> : null}
        <div style={{ fontSize: 12, opacity: 0.78, color: dark ? "#F5F3EE" : "#5E6B66" }}>
          {[doc.company, doc.phone, doc.email].filter(Boolean).join(" · ")}
        </div>
      </div>
    </div>
  );
}

export function LogoMark({ doc, navy = false }: { doc: BrochureDocument; navy?: boolean }) {
  if (doc.logoSrc) {
    return <img className={navy ? "ps-logo-navy" : undefined} src={doc.logoSrc} alt={doc.company} style={{ height: 28, width: "auto", objectFit: "contain" }} />;
  }
  if (!doc.company) return null;
  return <div className="ps-eb">{doc.company}</div>;
}

export function CoverCopy({ doc, large = false }: { doc: BrochureDocument; large?: boolean }) {
  return (
    <>
      {doc.city ? <div className="ps-eb">{doc.city}</div> : null}
      {doc.title ? (
        <div className="ps-d" style={{ fontSize: large ? 40 : 32, lineHeight: 1.04, marginTop: 12 }}>
          {doc.title}
        </div>
      ) : null}
      <div className="ps-rule-gold" style={{ margin: "16px 0" }} />
      {doc.price ? (
        <div className="ps-d" style={{ fontSize: large ? 26 : 22, color: "#F3D99B" }}>
          {doc.price}
        </div>
      ) : null}
    </>
  );
}

export function Panel({
  children,
  dark = false,
  style,
  cover = false,
}: {
  children: ReactNode;
  dark?: boolean;
  style?: CSSProperties;
  cover?: boolean;
}) {
  return (
    <div className={`ps-pn${dark ? " ps-dark" : ""}`} style={style} data-cover={cover ? "true" : undefined}>
      {children}
    </div>
  );
}
