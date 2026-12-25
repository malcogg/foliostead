import type { BrochureDocument } from "@/lib/brochure-document";
import { sheetVars } from "./format-sheet";

export function SinglePageMobile({
  doc,
  onSelect,
}: {
  doc: BrochureDocument;
  onSelect?: (kind: string, node: HTMLElement) => void;
}) {
  const gallery = doc.photos.gallery.slice(0, 6);
  return (
    <div className="mob-page" data-format="single" data-device="mobile" style={sheetVars(doc)}>
      <div className="mob-top">
        <span>{doc.company}</span>
        <span>{doc.mls}</span>
      </div>
      <div className="mob-hero">
        {doc.photos.cover ? <img src={doc.photos.cover.src} alt={doc.title} /> : null}
        <div className="mob-hero-txt">
          {doc.city ? <div className="eb">{doc.city}</div> : null}
          {doc.title ? <h1>{doc.title}</h1> : null}
          {doc.price ? <div className="pr">{doc.price}</div> : null}
        </div>
      </div>
      {doc.specs.length ? (
        <div className="mob-pills">
          {doc.specs.map((item) => (
            <div key={item.label} className="mob-pill">
              <b>{item.value}</b>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      ) : null}
      <div className="mob-sec">
        {doc.storyEyebrow ? <div className="eb">{doc.storyEyebrow}</div> : null}
        {doc.storyTitle ? (
          <h2
            contentEditable={Boolean(onSelect)}
            suppressContentEditableWarning
            onFocus={(event) => onSelect?.("Heading", event.currentTarget)}
            onMouseUp={(event) => onSelect?.("Heading", event.currentTarget)}
          >
            {doc.storyTitle}
          </h2>
        ) : null}
        {doc.story.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      {gallery.length ? (
        <div className="mob-gal">
          {gallery.map((photo) => (
            <figure key={photo.src}>
              <img src={photo.src} alt={photo.caption} />
              {photo.caption ? <figcaption>{photo.caption}</figcaption> : null}
            </figure>
          ))}
        </div>
      ) : null}
      {doc.highlights.length ? (
        <div className="mob-sec" style={{ paddingTop: 18, paddingBottom: 14 }}>
          <div className="eb">Highlights</div>
          <ul className="ps-list" style={{ marginTop: 8 }}>
            {doc.highlights.slice(0, 6).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {doc.agent || doc.company ? (
        <div className="mob-card">
          <div className="mob-card-top">
            {doc.headshotSrc ? <img src={doc.headshotSrc} alt={doc.agent || doc.company} /> : null}
            <div>
              <div style={{ font: "600 9px/1 var(--bt)", letterSpacing: ".15em", textTransform: "uppercase", color: "#B08D4C" }}>Presented by</div>
              <div className="ps-d" style={{ fontSize: 20, lineHeight: 1.15, marginTop: 3 }}>{doc.agent || doc.company}</div>
              <div style={{ fontSize: 11.5, opacity: 0.76, marginTop: 2 }}>{[doc.company, doc.phone].filter(Boolean).join(" · ")}</div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
