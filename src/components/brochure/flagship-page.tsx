import type { CSSProperties, ReactNode } from "react";
import { readableOn } from "@/lib/brochure-contrast";
import { lookIdForStyle, tokensForStyle } from "@/lib/brochure-designs";
import { resolveStylePack } from "@/lib/style-packs";
import { VellumSpread } from "@/components/brochure/vellum-spread";
import { identityName, realFact } from "@/lib/brochure-facts";
import type { BrochureDraft } from "@/lib/brochure-draft";
import {
  allowedPhotoSrc,
  type EditorList,
  type EditorPage,
  type EditorPhoto,
  type TextSlot,
} from "@/lib/editor-pages";

export type FlagshipEdit = {
  renderSlot?: (args: {
    slot: TextSlot;
    path: string;
    kind: string;
    as?: "span" | "h2" | "p" | "b" | "figcaption";
    className?: string;
    style?: CSSProperties;
  }) => ReactNode;
};

function visiblePhotos(page: EditorPage) {
  return page.photos.filter((photo) => photo.src && allowedPhotoSrc(photo.src));
}

function cropStyle(photo: EditorPhoto): CSSProperties {
  return {
    objectPosition: `${photo.cropX}% ${photo.cropY}%`,
    transform: `scale(${photo.cropZoom})`,
  };
}

export function FlagshipPage({
  page,
  pageNumber,
  pageCount,
  draft,
  sample = false,
  phone = false,
  active = false,
  print = false,
  edit,
}: {
  page: EditorPage;
  pageNumber: number;
  pageCount: number;
  draft: Pick<BrochureDraft, "brand" | "style" | "streetAddress" | "price" | "city">;
  sample?: boolean;
  phone?: boolean;
  active?: boolean;
  print?: boolean;
  edit?: FlagshipEdit;
}) {
  const pack = resolveStylePack(draft.style);
  const tokens = tokensForStyle(draft.style);
  const paper = tokens.paper;
  const ink = pack ? tokens.ink : draft.brand.colors.ink || tokens.ink;
  const accentSource = pack ? tokens.accent : draft.brand.colors.accent;
  const accent = readableOn(accentSource, page.layout === "cover" || page.layout === "back" ? tokens.dark : paper);
  const photos = visiblePhotos(page);
  const dark = page.layout === "cover" || page.layout === "back";
  const look = lookIdForStyle(draft.style);
  const style = {
    "--bpaper": paper,
    "--bink": ink,
    "--bmuted": tokens.small,
    "--baccent": accent,
    "--brule": tokens.rule.replace(/^[0-9.]+px solid /, "") || "#DCD8CC",
    "--bpanel": tokens.dark,
    "--bd": tokens.heading,
    "--bn": tokens.numeral,
    "--bt": tokens.body,
    "--bm": tokens.mono,
    "--bweight": String(tokens.headingWeight),
    "--btrack": tokens.tracking,
    "--bscale": String(tokens.scale),
    "--brulew": tokens.ruleWidth,
    "--bpadx": tokens.padX,
    "--bpady": tokens.padY,
  } as CSSProperties;

  return (
    <article
      id={active ? "pg" : undefined}
      className={`bp pg h-[1056px] w-[816px]${dark ? " dark" : ""}${page.layout === "spread" ? ` spread-pg is-${page.spreadSide ?? "left"}` : ""}`}
      data-layout={page.layout}
      data-design={look}
      data-pack={pack ?? undefined}
      data-photos={String(photos.length)}
      data-phone={phone ? "true" : "false"}
      data-photo-motion={draft.style.photoMotion ? "1" : "0"}
      data-page-id={page.id}
      style={style}
    >
      {page.layout === "cover" ? (
        <Cover page={page} draft={draft} photos={photos} edit={edit} accent={accent} />
      ) : page.layout === "spread" ? (
        <Spread page={page} photos={photos} pageNumber={pageNumber} pageCount={pageCount} edit={edit} />
      ) : page.layout === "hero" || page.layout === "bleed" ? (
        <Hero page={page} photos={photos} pageNumber={pageNumber} pageCount={pageCount} edit={edit} />
      ) : page.layout === "back" ? (
        <Back page={page} draft={draft} photos={photos} pageNumber={pageNumber} pageCount={pageCount} sample={sample} edit={edit} />
      ) : page.layout === "vellum" ? (
        <VellumSpread page={page} draft={draft} print={print} />
      ) : (
        <Interior
          page={page}
          photos={photos}
          pageNumber={pageNumber}
          pageCount={pageCount}
          sample={sample}
          edit={edit}
        />
      )}
    </article>
  );
}

function Text({
  slot,
  path,
  kind,
  as = "span",
  className,
  style,
  edit,
}: {
  slot: TextSlot | undefined;
  path: string;
  kind: string;
  as?: "span" | "h2" | "p" | "b" | "figcaption";
  className?: string;
  style?: CSSProperties;
  edit?: FlagshipEdit;
}) {
  if (!slot) return null;
  if (edit?.renderSlot) return <>{edit.renderSlot({ slot, path, kind, as, className, style })}</>;
  if (!slot.text) return null;
  const Tag = as;
  return (
    <Tag
      className={className}
      style={{
        fontWeight: slot.bold ? 700 : undefined,
        fontStyle: slot.italic ? "italic" : undefined,
        fontSize: slot.size ? `${1 + slot.size * 0.12}em` : undefined,
        textAlign: slot.align === "center" ? "center" : undefined,
        ...style,
      }}
    >
      {slot.text}
    </Tag>
  );
}

function Photo({
  photo,
  index,
  className,
  style,
  caption,
  edit,
}: {
  photo: EditorPhoto;
  index: number;
  className?: string;
  style?: CSSProperties;
  caption?: boolean;
  edit?: FlagshipEdit;
}) {
  return (
    <figure
      className={className}
      style={style}
      tabIndex={edit ? 0 : undefined}
      data-photo-index={edit ? String(index) : undefined}
      aria-label={edit ? `Photo: ${photo.caption.text || "photo"}. Click to swap or crop` : undefined}
    >
      <img src={photo.src} alt="" style={cropStyle(photo)} />
      {caption && photo.showCaption && photo.caption.text ? (
        <Text slot={photo.caption} path={`photos.${index}.caption`} kind="Caption" as="figcaption" edit={edit} />
      ) : null}
    </figure>
  );
}

function Header({ page, edit }: { page: EditorPage; edit?: FlagshipEdit }) {
  return (
    <div className="hd pg-head">
      <Text slot={page.headerLeft} path="headerLeft" kind="Header" edit={edit} />
      <Text slot={page.headerMid} path="headerMid" kind="Header" edit={edit} />
      <Text slot={page.headerRight} path="headerRight" kind="Header" edit={edit} />
    </div>
  );
}

function Footer({
  page,
  pageNumber,
  pageCount,
  sample,
}: {
  page: EditorPage;
  pageNumber: number;
  pageCount: number;
  sample: boolean;
}) {
  return (
    <div className="ft pg-foot">
      <b>{page.headerLeft.text}</b>
      <span className="mid">
        {sample ? "Sample · " : ""}
        {page.headerRight.text}
      </span>
      <span className="pn">
        {String(pageNumber).padStart(2, "0")} / {String(pageCount).padStart(2, "0")}
      </span>
    </div>
  );
}

function Cover({
  page,
  draft,
  photos,
  edit,
  accent,
}: {
  page: EditorPage;
  draft: Pick<BrochureDraft, "brand" | "price" | "streetAddress">;
  photos: EditorPhoto[];
  edit?: FlagshipEdit;
  accent: string;
}) {
  const hero = photos[0];
  const name = identityName(draft.brand);
  const agent = draft.brand.contactName.trim();
  const headshot = draft.brand.headshotSrc && allowedPhotoSrc(draft.brand.headshotSrc) ? draft.brand.headshotSrc : "";
  const price = page.price?.text || draft.price;
  const heading = page.heading.text.trim() ? page.heading : { ...page.heading, text: draft.streetAddress.trim() || name };
  return (
    <div className="abs dark" style={{ inset: 0 }}>
      {name ? (
        <div
          className="abs"
          style={{
            left: 56,
            top: 48,
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "var(--bpaper)",
            color: "var(--bink)",
            borderRadius: 999,
            padding: "7px 18px 7px 8px",
          }}
        >
          {headshot ? (
            <img src={headshot} alt="" style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", objectPosition: "center 18%" }} />
          ) : (
            <span style={{ width: 36, height: 36, borderRadius: "50%", background: "#101B3A", color: "#fff", display: "grid", placeItems: "center", fontWeight: 700 }}>
              {name[0]?.toUpperCase()}
            </span>
          )}
          <span style={{ font: "600 10.5px/1.25 var(--bt)", letterSpacing: ".12em", textTransform: "uppercase" }}>
            {draft.brand.companyName || name}
            {agent ? (
              <>
                <br />
                <span style={{ fontWeight: 500, letterSpacing: ".06em", color: "var(--bmuted)", textTransform: "none" }}>{agent}</span>
              </>
            ) : null}
          </span>
        </div>
      ) : null}
      <div className="abs eb" style={{ left: 56, top: 160 }}>
        <Text slot={page.kicker} path="kicker" kind="Kicker" edit={edit} />
      </div>
      <div className="abs d pg-heading" style={{ left: 56, top: 190, fontSize: 84, lineHeight: 0.98, width: 700 }}>
        <Text slot={heading} path="heading" kind="Heading" as="h2" edit={edit} />
      </div>
      <div className="abs" style={{ left: 56, top: 300, font: "500 17px/1.4 var(--bt)", color: "rgba(245,243,238,.8)" }}>
        <Text slot={page.headerRight} path="headerRight" kind="Header" edit={edit} />
      </div>
      <div
        className="abs"
        style={{
          left: 56,
          right: 56,
          top: 360,
          borderTop: "1px solid rgba(245,243,238,.28)",
          paddingTop: 20,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 30,
        }}
      >
        <div style={{ width: 440, fontSize: 16, lineHeight: 1.55, color: "rgba(245,243,238,.86)" }}>
          {page.body.map((slot, index) => (
            <Text key={`cover-body-${index}`} slot={slot} path={`body.${index}`} kind="Body" as="p" edit={edit} />
          ))}
        </div>
        <div className="d" style={{ fontSize: 46, lineHeight: 1, color: accent, whiteSpace: "nowrap" }}>
          {page.price ? <Text slot={page.price} path="price" kind="Stat" edit={edit} /> : price}
        </div>
      </div>
      <div className="abs" style={{ left: 56, right: 56, top: 478, display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20, fontSize: 12 }}>
        {page.stats.filter((stat) => realFact(stat.value.text)).slice(0, 4).map((stat, index) => (
          <div key={`cover-stat-${index}`} className="fact pg-stat">
            <div className="v pg-stat-value">
              <Text slot={stat.value} path={`stats.${index}.value`} kind="Stat" as="b" edit={edit} />
            </div>
            <div className="l pg-stat-label">
              <Text slot={stat.label} path={`stats.${index}.label`} kind="Label" edit={edit} />
            </div>
          </div>
        ))}
      </div>
      {hero ? (
        <Photo photo={hero} index={page.photos.indexOf(hero)} edit={edit} style={{ position: "absolute", left: 0, right: 0, top: 570, bottom: 0 }} />
      ) : null}
    </div>
  );
}

function Spread({
  page,
  photos,
  pageNumber,
  pageCount,
  edit,
}: {
  page: EditorPage;
  photos: EditorPhoto[];
  pageNumber: number;
  pageCount: number;
  edit?: FlagshipEdit;
}) {
  const photo = photos[0];
  const index = photo ? page.photos.indexOf(photo) : 0;
  return (
    <div className="abs" style={{ inset: 0 }}>
      <div className="spread-clip">
        <div className="spread-pane">
          {photo ? (
            <img
              src={photo.src}
              alt=""
              style={cropStyle(photo)}
              data-photo-index={edit ? String(index) : undefined}
              aria-label={edit ? `Photo: ${photo.caption.text || "photo"}. Click to swap or crop` : undefined}
            />
          ) : null}
        </div>
      </div>
      {page.spreadSide === "left" ? (
        <div className="abs" style={{ left: 28, bottom: 28, color: "#fff", font: "500 11px/1.4 var(--bt)", letterSpacing: ".08em" }}>
          {String(pageNumber).padStart(2, "0")} / {String(pageCount).padStart(2, "0")}
        </div>
      ) : (
        <div className="abs" style={{ left: 40, right: 40, bottom: 36, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,.55)" }}>
          <div className="eb" style={{ color: "#fff" }}>
            <Text slot={page.kicker} path="kicker" kind="Kicker" edit={edit} />
          </div>
          <div className="d" style={{ fontSize: 34, marginTop: 8 }}>
            <Text slot={page.heading} path="heading" kind="Heading" as="h2" edit={edit} />
          </div>
        </div>
      )}
    </div>
  );
}

function Hero({
  page,
  photos,
  pageNumber,
  pageCount,
  edit,
}: {
  page: EditorPage;
  photos: EditorPhoto[];
  pageNumber: number;
  pageCount: number;
  edit?: FlagshipEdit;
}) {
  const photo = photos[0];
  return (
    <div className="abs" style={{ inset: 0 }}>
      {photo ? (
        <img
          src={photo.src}
          alt=""
          style={{ ...cropStyle(photo), position: "absolute", inset: 0 }}
          data-photo-index={edit ? "0" : undefined}
          aria-label={edit ? `Photo: ${photo.caption.text || "photo"}. Click to swap or crop` : undefined}
        />
      ) : null}
      <div className="abs" style={{ left: 48, right: 48, bottom: 48, zIndex: 2, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,.55)" }}>
        <div className="eb" style={{ color: "#fff", opacity: 0.9 }}>
          <Text slot={page.kicker} path="kicker" kind="Kicker" edit={edit} />
        </div>
        <div className="d pg-heading" style={{ fontSize: 42, lineHeight: 1.05, marginTop: 10, maxWidth: 640 }}>
          <Text slot={page.heading} path="heading" kind="Heading" as="h2" edit={edit} />
        </div>
        <div style={{ marginTop: 12, font: "500 11px/1.4 var(--bt)", letterSpacing: ".08em" }}>
          <b>{page.headerLeft.text}</b>
          {" · "}
          {String(pageNumber).padStart(2, "0")} / {String(pageCount).padStart(2, "0")}
        </div>
      </div>
    </div>
  );
}

function Interior({
  page,
  photos,
  pageNumber,
  pageCount,
  sample,
  edit,
}: {
  page: EditorPage;
  photos: EditorPhoto[];
  pageNumber: number;
  pageCount: number;
  sample: boolean;
  edit?: FlagshipEdit;
}) {
  const layout = page.layout;
  return (
    <>
      <Header page={page} edit={edit} />
      {layout === "residence" || layout === "editorial" || layout === "split" ? (
        <Residence page={page} photos={photos} edit={edit} />
      ) : layout === "features" ? (
        <Features page={page} photos={photos} edit={edit} />
      ) : layout === "duo" || (layout === "gallery" && photos.length === 2) ? (
        <Duo page={page} photos={photos} edit={edit} />
      ) : layout === "trio" || (layout === "gallery" && photos.length >= 3) ? (
        <Trio page={page} photos={photos} edit={edit} />
      ) : layout === "stats" ? (
        <StatsOnly page={page} edit={edit} />
      ) : (
        <Essay page={page} photos={photos} edit={edit} plan={layout === "plan"} />
      )}
      <Footer page={page} pageNumber={pageNumber} pageCount={pageCount} sample={sample} />
    </>
  );
}

function Residence({ page, photos, edit }: { page: EditorPage; photos: EditorPhoto[]; edit?: FlagshipEdit }) {
  const side = photos[0];
  const wide = photos[1];
  return (
    <>
      <div className="abs" style={{ left: 56, top: 88, width: 300 }}>
        <div className="eb">
          <Text slot={page.kicker} path="kicker" kind="Kicker" edit={edit} />
        </div>
        <div className="d pg-heading" style={{ fontSize: 42, lineHeight: 1.02, marginTop: 14 }}>
          <Text slot={page.heading} path="heading" kind="Heading" as="h2" edit={edit} />
        </div>
        {page.body.map((slot, index) => (
          <Text
            key={`res-body-${index}`}
            slot={slot}
            path={`body.${index}`}
            kind="Body"
            as="p"
            className="pg-body"
            style={{ margin: index ? "12px 0 0" : "18px 0 0", fontSize: 13.5, lineHeight: 1.6, color: "var(--bmuted)" }}
            edit={edit}
          />
        ))}
      </div>
      {side ? (
        <Photo photo={side} index={page.photos.indexOf(side)} className="ph" caption edit={edit} style={{ left: 378, top: 88, width: 382, height: 430 }} />
      ) : null}
      {wide ? (
        <Photo photo={wide} index={page.photos.indexOf(wide)} className="ph" caption edit={edit} style={{ left: 56, top: 548, width: 704, height: 270 }} />
      ) : null}
      <div className="abs pg-stats" style={{ left: 56, right: 56, top: 846, display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 16 }}>
        {page.stats.filter((stat) => realFact(stat.value.text)).map((stat, index) => (
          <div key={`res-stat-${index}`} className="fact pg-stat">
            <div className="v pg-stat-value">
              <Text slot={stat.value} path={`stats.${index}.value`} kind="Stat" as="b" edit={edit} />
            </div>
            <div className="l pg-stat-label">
              <Text slot={stat.label} path={`stats.${index}.label`} kind="Label" edit={edit} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function Features({ page, photos, edit }: { page: EditorPage; photos: EditorPhoto[]; edit?: FlagshipEdit }) {
  const lists: EditorList[] = page.lists?.length
    ? page.lists
    : [{ heading: page.kicker, items: page.body }];
  return (
    <>
      <div className="abs" style={{ left: 56, top: 88, width: 704 }}>
        <div className="eb">
          <Text slot={page.kicker} path="kicker" kind="Kicker" edit={edit} />
        </div>
        <div className="d pg-heading" style={{ fontSize: 40, lineHeight: 1.02, marginTop: 12, maxWidth: 640 }}>
          <Text slot={page.heading} path="heading" kind="Heading" as="h2" edit={edit} />
        </div>
      </div>
      <div className="abs" style={{ left: 56, right: 56, top: 230, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 22 }}>
        {lists.slice(0, 3).map((list, listIndex) => (
          <div key={`list-${listIndex}`}>
            <div className="eb" style={{ marginBottom: 10 }}>
              <Text slot={list.heading} path={`lists.${listIndex}.heading`} kind="Kicker" edit={edit} />
            </div>
            <ul className="ls">
              {list.items.map((item, itemIndex) => (
                <li key={`list-${listIndex}-${itemIndex}`}>
                  <Text slot={item} path={`lists.${listIndex}.items.${itemIndex}`} kind="Body" edit={edit} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {photos.slice(0, 3).map((photo, i) => (
        <Photo
          key={`feat-${photo.photoId}-${i}`}
          photo={photo}
          index={page.photos.indexOf(photo)}
          className="ph"
          caption
          edit={edit}
          style={{ left: 56 + i * 240, top: 520, width: 224, height: 250 }}
        />
      ))}
      {page.body[0] ? (
        <div className="abs d" style={{ left: 56, right: 56, top: 800, fontSize: 20, lineHeight: 1.35 }}>
          <Text slot={page.body[0]} path="body.0" kind="Body" edit={edit} />
        </div>
      ) : null}
    </>
  );
}

function Essay({ page, photos, edit, plan }: { page: EditorPage; photos: EditorPhoto[]; edit?: FlagshipEdit; plan?: boolean }) {
  const photo = photos[0];
  return (
    <>
      <div className="abs" style={{ left: 56, top: 88, width: 704 }}>
        <div className="eb">
          <Text slot={page.kicker} path="kicker" kind="Kicker" edit={edit} />
        </div>
        <div className="d pg-heading" style={{ fontSize: 42, lineHeight: 1.02, marginTop: 12, maxWidth: 640 }}>
          <Text slot={page.heading} path="heading" kind="Heading" as="h2" edit={edit} />
        </div>
        {page.body.map((slot, index) => (
          <Text
            key={`essay-${index}`}
            slot={slot}
            path={`body.${index}`}
            kind="Body"
            as="p"
            className="pg-body"
            style={{ margin: "14px 0 0", maxWidth: 640, fontSize: 14, lineHeight: 1.55, color: "var(--bmuted)" }}
            edit={edit}
          />
        ))}
      </div>
      {photo ? (
        <Photo
          photo={photo}
          index={page.photos.indexOf(photo)}
          className="ph"
          caption={!plan}
          edit={edit}
          style={{ left: 56, top: 300, width: 704, height: 620 }}
        />
      ) : null}
    </>
  );
}

function Duo({ page, photos, edit }: { page: EditorPage; photos: EditorPhoto[]; edit?: FlagshipEdit }) {
  return (
    <>
      <div className="abs" style={{ left: 56, top: 84, width: 704 }}>
        <div className="eb">
          <Text slot={page.kicker} path="kicker" kind="Kicker" edit={edit} />
        </div>
        <div className="d pg-heading" style={{ fontSize: 40, lineHeight: 1.02, marginTop: 10 }}>
          <Text slot={page.heading} path="heading" kind="Heading" as="h2" edit={edit} />
        </div>
      </div>
      {photos[0] ? (
        <Photo photo={photos[0]} index={page.photos.indexOf(photos[0])} className="ph" caption edit={edit} style={{ left: 56, top: 210, width: 344, height: 700 }} />
      ) : null}
      {photos[1] ? (
        <Photo photo={photos[1]} index={page.photos.indexOf(photos[1])} className="ph" caption edit={edit} style={{ left: 416, top: 210, width: 344, height: 700 }} />
      ) : null}
    </>
  );
}

function Trio({ page, photos, edit }: { page: EditorPage; photos: EditorPhoto[]; edit?: FlagshipEdit }) {
  return (
    <>
      <div className="abs" style={{ left: 56, top: 84, width: 704 }}>
        <div className="eb">
          <Text slot={page.kicker} path="kicker" kind="Kicker" edit={edit} />
        </div>
        <div className="d pg-heading" style={{ fontSize: 40, lineHeight: 1.02, marginTop: 10 }}>
          <Text slot={page.heading} path="heading" kind="Heading" as="h2" edit={edit} />
        </div>
      </div>
      {photos.slice(0, 3).map((photo, i) => (
        <Photo
          key={`trio-${photo.photoId}-${i}`}
          photo={photo}
          index={page.photos.indexOf(photo)}
          className="ph"
          caption
          edit={edit}
          style={{ left: 56 + i * 236, top: 250, width: 220, height: 640 }}
        />
      ))}
    </>
  );
}

function StatsOnly({ page, edit }: { page: EditorPage; edit?: FlagshipEdit }) {
  return (
    <div className="abs" style={{ left: 56, right: 56, top: 120 }}>
      <div className="eb">
        <Text slot={page.kicker} path="kicker" kind="Kicker" edit={edit} />
      </div>
      <div className="d pg-heading" style={{ fontSize: 42, marginTop: 12 }}>
        <Text slot={page.heading} path="heading" kind="Heading" as="h2" edit={edit} />
      </div>
      <div className="pg-stats" style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 16, marginTop: 36 }}>
        {page.stats.filter((stat) => realFact(stat.value.text)).map((stat, index) => (
          <div key={`stats-${index}`} className="fact pg-stat">
            <div className="v pg-stat-value">
              <Text slot={stat.value} path={`stats.${index}.value`} kind="Stat" as="b" edit={edit} />
            </div>
            <div className="l pg-stat-label">
              <Text slot={stat.label} path={`stats.${index}.label`} kind="Label" edit={edit} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Back({
  page,
  draft,
  photos,
  pageNumber,
  pageCount,
  sample,
  edit,
}: {
  page: EditorPage;
  draft: Pick<BrochureDraft, "brand" | "streetAddress" | "price">;
  photos: EditorPhoto[];
  pageNumber: number;
  pageCount: number;
  sample: boolean;
  edit?: FlagshipEdit;
}) {
  const strip = photos.find((photo) => photo.photoId !== "headshot" && photo.photoId !== "logo") ?? photos[0];
  const headshot =
    photos.find((photo) => photo.photoId === "headshot") ??
    (draft.brand.headshotSrc && allowedPhotoSrc(draft.brand.headshotSrc)
      ? {
          photoId: "headshot",
          src: draft.brand.headshotSrc,
          caption: page.heading,
          showCaption: false,
          cropX: 50,
          cropY: 50,
          cropZoom: 1,
        }
      : undefined);
  const name = draft.brand.contactName.trim() || identityName(draft.brand);
  return (
    <div className="abs dark" style={{ inset: 0 }}>
      <Header page={page} edit={edit} />
      <div className="abs eb" style={{ left: 56, top: 100 }}>
        <Text slot={page.kicker} path="kicker" kind="Kicker" edit={edit} />
      </div>
      <div className="abs d pg-heading" style={{ left: 56, top: 128, fontSize: 52, lineHeight: 1.02, width: 440 }}>
        <Text slot={page.heading} path="heading" kind="Heading" as="h2" edit={edit} />
      </div>
      <div className="abs" style={{ left: 56, top: 250, width: 420, fontSize: 14, lineHeight: 1.55, color: "rgba(245,243,238,.8)" }}>
        {page.body.slice(0, 2).map((slot, index) => (
          <Text key={`back-body-${index}`} slot={slot} path={`body.${index}`} kind="Body" as="p" edit={edit} />
        ))}
      </div>
      <div className="abs" style={{ left: 56, top: 330 }}>
        <span className="pill">Request a showing</span>
      </div>
      <div className="abs back-qr" style={{ right: 56, top: 100, width: 190, background: "#fff", borderRadius: 14, padding: 12, color: "#555" }}>
        <div style={{ width: 166, height: 166, background: "#fff" }} />
        <div style={{ textAlign: "center", font: "600 9.5px/1.3 var(--bt)", letterSpacing: ".12em", textTransform: "uppercase", marginTop: 4 }}>
          Scan for the listing
        </div>
      </div>
      <div
        className="abs"
        style={{
          left: 56,
          right: 56,
          top: 400,
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          gap: 28,
          paddingTop: 18,
          borderTop: "1px solid rgba(245,243,238,.22)",
        }}
      >
        <div>
          <div style={{ font: "600 10px/1 var(--bt)", letterSpacing: ".16em", textTransform: "uppercase", opacity: 0.6, marginBottom: 10 }}>
            {page.headerRight.text}
          </div>
          <ul className="ls" style={{ border: 0 }}>
            {page.body.slice(2).map((slot, index) => (
              <li key={`back-line-${index}`}>
                <Text slot={slot} path={`body.${index + 2}`} kind="Body" edit={edit} />
              </li>
            ))}
          </ul>
        </div>
        <div className="tbl" style={{ color: "#F5F3EE" }}>
          {page.stats.filter((stat) => realFact(stat.value.text)).map((stat, index) => (
            <div key={`back-stat-${index}`} style={{ display: "contents" }}>
              <div className="k">
                <Text slot={stat.label} path={`stats.${index}.label`} kind="Label" edit={edit} />
              </div>
              <div>
                <Text slot={stat.value} path={`stats.${index}.value`} kind="Stat" edit={edit} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div
        className="abs"
        style={{
          left: 56,
          right: 56,
          top: 640,
          display: "grid",
          gridTemplateColumns: "72px 1fr 1fr",
          gap: 20,
          paddingTop: 18,
          borderTop: "1px solid rgba(245,243,238,.22)",
        }}
      >
        {headshot ? (
          <img src={headshot.src} alt="" style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", objectPosition: "center 18%" }} />
        ) : (
          <span style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(245,243,238,.12)" }} />
        )}
        <div>
          <div style={{ font: "600 10px/1 var(--bt)", letterSpacing: ".16em", textTransform: "uppercase", opacity: 0.6 }}>Presented by</div>
          <div className="d" style={{ fontSize: 26, lineHeight: 1.15, marginTop: 8 }}>
            {name}
          </div>
          <div style={{ fontSize: 12.5, opacity: 0.8, marginTop: 2 }}>{draft.brand.companyName}</div>
        </div>
        <div style={{ fontSize: 13, lineHeight: 1.7 }}>
          <div style={{ font: "600 10px/1 var(--bt)", letterSpacing: ".16em", textTransform: "uppercase", opacity: 0.6, marginBottom: 6 }}>Contact</div>
          {draft.brand.contactPhone}
          {draft.brand.contactPhone && draft.brand.contactEmail ? <br /> : null}
          {draft.brand.contactEmail}
        </div>
      </div>
      {strip ? (
        <Photo photo={strip} index={page.photos.indexOf(strip)} className="ph" caption edit={edit} style={{ left: 56, top: 770, width: 704, height: 120 }} />
      ) : null}
      <p className="abs" style={{ left: 56, right: 56, top: 902, margin: 0, fontSize: 9.5, lineHeight: 1.45, color: "rgba(245,243,238,.62)" }}>
        {draft.streetAddress}
        {draft.price ? ` · ${draft.price}` : ""}
      </p>
      <Footer page={page} pageNumber={pageNumber} pageCount={pageCount} sample={sample} />
    </div>
  );
}
