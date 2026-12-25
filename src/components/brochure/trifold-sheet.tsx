import type { BrochureDocument } from "@/lib/brochure-document";
import type { FoldSide } from "@/lib/format-layouts";
import { AgentBlock, CoverCopy, LogoMark, Panel, SheetFacts, SheetList, SheetPhoto, sheetVars } from "./format-sheet";

export function TrifoldSheet({ doc, side }: { doc: BrochureDocument; side: FoldSide }) {
  const cols = "33.52fr 33.52fr 32.95fr";
  if (side === "outside") {
    return (
      <div className="ps" data-format="trifold" data-side="outside" style={sheetVars(doc)}>
        <div className="ps-grid" style={{ gridTemplateColumns: cols }}>
          <Panel style={{ padding: "44px 32px 36px", borderRight: "1px solid var(--brule)" }}>
            <LogoMark doc={doc} navy />
            {doc.storyTitle ? <div className="ps-d" style={{ fontSize: 27, lineHeight: 1.08, marginTop: 26 }}>{doc.storyTitle}</div> : null}
            {doc.story[0] ? <p className="ps-p" style={{ marginTop: 14 }}>{doc.story[0]}</p> : null}
            <div style={{ marginTop: "auto", paddingTop: 18 }}>
              {doc.phone ? <div className="ps-kv"><span>Phone</span><span>{doc.phone}</span></div> : null}
              {doc.email ? <div className="ps-kv"><span>Email</span><span>{doc.email}</span></div> : null}
            </div>
          </Panel>
          <Panel style={{ padding: "44px 30px 36px", borderRight: "1px solid var(--brule)" }}>
            {doc.storyEyebrow ? <div className="ps-eb">{doc.storyEyebrow}</div> : null}
            {doc.story[1] || doc.story[0] ? <p className="ps-p" style={{ marginTop: 14 }}>{doc.story[1] || doc.story[0]}</p> : null}
            <SheetPhoto photo={doc.photos.duoA} style={{ height: 176, marginTop: 16 }} />
            <SheetPhoto photo={doc.photos.duoB} style={{ height: 176, marginTop: 12 }} />
          </Panel>
          <Panel cover dark style={{ padding: "44px 32px 36px", justifyContent: "flex-end" }}>
            {doc.photos.cover ? <img src={doc.photos.cover.src} alt={doc.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.42 }} /> : null}
            <div style={{ position: "relative" }}>
              <CoverCopy doc={doc} />
            </div>
          </Panel>
        </div>
      </div>
    );
  }
  return (
    <div className="ps" data-format="trifold" data-side="inside" style={sheetVars(doc)}>
      <div className="ps-grid" style={{ gridTemplateColumns: cols }}>
        <Panel style={{ padding: "44px 32px 36px", borderRight: "1px solid var(--brule)" }}>
          {doc.storyEyebrow ? <div className="ps-eb">{doc.storyEyebrow}</div> : null}
          {doc.storyTitle ? <div className="ps-d" style={{ fontSize: 28, lineHeight: 1.08, marginTop: 10 }}>{doc.storyTitle}</div> : null}
          {doc.story[0] ? <p className="ps-p" style={{ marginTop: 14 }}>{doc.story[0]}</p> : null}
          <SheetPhoto photo={doc.photos.bleed} style={{ height: 220, marginTop: "auto" }} />
        </Panel>
        <Panel style={{ padding: "44px 30px 36px", borderRight: "1px solid var(--brule)" }}>
          <SheetFacts doc={doc} compact />
          <SheetPhoto photo={doc.photos.featC} style={{ height: 210, marginTop: 18 }} />
        </Panel>
        <Panel style={{ padding: "44px 32px 36px" }}>
          {doc.highlights.length ? <div className="ps-eb">Highlights</div> : null}
          <SheetList items={doc.highlights} />
          <div style={{ marginTop: "auto" }}>
            <AgentBlock doc={doc} />
          </div>
        </Panel>
      </div>
    </div>
  );
}
