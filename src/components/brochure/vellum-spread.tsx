import { cleanCity } from "@/lib/brochure-facts";
import type { BrochureDraft } from "@/lib/brochure-draft";
import type { EditorPage } from "@/lib/editor-pages";
import { allowedPhotoSrc } from "@/lib/editor-pages";
import { vellumMapFacts } from "@/lib/vellum-map";

function nearbyFacts(page: EditorPage, draft: Pick<BrochureDraft, "streetAddress" | "city">) {
  const city = cleanCity(draft.city) || cleanCity(page.headerMid.text);
  const address = draft.streetAddress.trim() || page.heading.text.trim();
  const nearby = page.body.map((slot) => slot.text.trim()).filter(Boolean);
  return vellumMapFacts({ address, city, nearby });
}

function VellumMap({ address, city, nearby }: { address: string; city: string; nearby: string[] }) {
  return (
    <svg viewBox="0 0 700 840" width="100%" height="100%" aria-label={[address, city].filter(Boolean).join(", ") || "Street map"}>
      <path d="M 0 0 L 165 0 C 185 180, 145 340, 168 520 C 184 650, 152 750, 142 840 L 0 840 Z" fill="rgba(16,27,58,0.05)" />
      <path d="M 548 0 L 700 0 L 700 840 L 520 840 C 538 660, 560 440, 540 220 C 534 140, 542 60, 548 0 Z" fill="rgba(16,27,58,0.06)" />
      <path d="M 165 0 C 185 180, 145 340, 168 520 C 184 650, 152 750, 142 840" fill="none" stroke="var(--vellum-major)" strokeWidth="1.6" strokeDasharray="4 4" />
      <path d="M 548 0 C 542 60, 534 140, 540 220 C 560 440, 538 660, 520 840" fill="none" stroke="var(--vellum-major)" strokeWidth="2" />
      <path d="M 272 0 C 282 220, 268 480, 258 840" fill="none" stroke="var(--vellum-major)" strokeWidth="1.5" />
      <path d="M 382 0 C 392 220, 386 500, 372 840" fill="none" stroke="var(--vellum-major)" strokeWidth="2.2" />
      <path d="M 486 0 C 492 220, 496 490, 476 840" fill="none" stroke="var(--vellum-major)" strokeWidth="2.8" />
      <g stroke="var(--vellum-stroke)" strokeWidth="1.1" fill="none">
        <line x1="168" y1="112" x2="540" y2="112" />
        <line x1="170" y1="196" x2="541" y2="196" stroke="var(--vellum-major)" strokeWidth="1.8" />
        <line x1="164" y1="286" x2="546" y2="286" />
        <line x1="160" y1="378" x2="550" y2="378" stroke="var(--vellum-major)" strokeWidth="1.8" />
        <line x1="164" y1="468" x2="550" y2="468" />
        <line x1="168" y1="556" x2="542" y2="556" />
        <line x1="166" y1="648" x2="534" y2="648" />
        <line x1="154" y1="736" x2="526" y2="736" />
      </g>
      {city ? (
        <text x="58" y="450" transform="rotate(-90 58 450)" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="3.5" fill="var(--bmuted,#5E6B66)">
          {city.toUpperCase()}
        </text>
      ) : null}
      {address ? (
        <text x="292" y="188" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.6" fill="var(--bink,#101B3A)">
          {address.toUpperCase()}
        </text>
      ) : null}
      {nearby.map((item, index) => {
        const y = 268 + index * 86;
        return (
          <g key={item}>
            <circle cx="176" cy={y} r="5" fill="var(--bink,#101B3A)" />
            <rect x="190" y={y - 18} width="168" height="28" rx="3" fill="var(--bpaper,#FBFAF7)" stroke="var(--brule,#DCD8CC)" strokeWidth="1" />
            <text x="200" y={y + 2} fontFamily="IBM Plex Mono, monospace" fontSize="9" letterSpacing="1" fill="var(--bink,#101B3A)">
              {item}
            </text>
          </g>
        );
      })}
      {address ? (
        <g>
          <circle cx="490" cy="492" r="24" fill="var(--baccent,#B08D4C)" opacity="0.22" />
          <circle cx="490" cy="492" r="11" fill="var(--baccent,#B08D4C)" stroke="#FAF8F2" strokeWidth="2.5" />
          <rect x="242" y="472" width="218" height="44" rx="4" fill="var(--bpanel,#101B3A)" />
          <line x1="479" y1="492" x2="460" y2="492" stroke="var(--baccent,#B08D4C)" strokeWidth="1.8" />
          <text x="256" y="491" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" letterSpacing="1.4" fill="#FAF8F2">
            {address.toUpperCase()}
          </text>
          {city ? (
            <text x="256" y="506" fontFamily="IBM Plex Mono, monospace" fontSize="9" letterSpacing="1.1" fill="var(--baccent,#B08D4C)">
              {city.toUpperCase()}
            </text>
          ) : null}
        </g>
      ) : null}
      <g transform="translate(625, 765)">
        <circle cx="0" cy="0" r="24" fill="none" stroke="var(--vellum-major)" strokeWidth="1" />
        <line x1="0" y1="-20" x2="0" y2="20" stroke="var(--vellum-major)" strokeWidth="1" />
        <line x1="-14" y1="0" x2="14" y2="0" stroke="var(--vellum-stroke)" strokeWidth="1" />
        <polygon points="0,-22 -4,-10 4,-10" fill="var(--baccent,#B08D4C)" />
        <text x="-4" y="-28" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="var(--bink,#101B3A)">
          N
        </text>
      </g>
    </svg>
  );
}

export function VellumSpread({
  page,
  draft,
  print = false,
}: {
  page: EditorPage;
  draft: Pick<BrochureDraft, "streetAddress" | "city">;
  print?: boolean;
}) {
  const photo = page.photos.find((item) => item.src && allowedPhotoSrc(item.src));
  if (!photo) return null;
  const facts = nearbyFacts(page, draft);
  const caption = photo.caption.text.trim() || facts.city || facts.address;
  return (
    <div className="vellum-stage" data-vellum="1" data-print={print ? "1" : "0"}>
      <img
        className="vellum-photo"
        src={photo.src}
        alt={caption}
        style={{ objectPosition: `${photo.cropX}% ${photo.cropY}%`, transform: `scale(${photo.cropZoom})` }}
      />
      {print ? null : (
        <button className="vellum-toggle-btn" type="button" data-vellum-toggle="">
          Peel / Lift
        </button>
      )}
      {caption ? (
        <div className="vellum-photo-caption">
          <span>{caption}</span>
          {facts.city ? <span>{facts.city}</span> : null}
        </div>
      ) : null}
      <div className="vellum-sheet" data-vellum-sheet="">
        <div className="vellum-head">
          <span>{facts.address || facts.city || "Street map"}</span>
          {facts.city ? <span>{facts.city}</span> : null}
        </div>
        <div className="vellum-map">
          <VellumMap address={facts.address} city={facts.city} nearby={facts.nearby} />
        </div>
        <div className="vellum-foot">
          <span>Street map</span>
          {facts.address ? <span>{facts.address}</span> : null}
        </div>
      </div>
    </div>
  );
}
