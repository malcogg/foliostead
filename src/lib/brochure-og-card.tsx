import type { BrochureOgCard } from "./brochure-og";

const PAPER = "#F6F5F1";
const INK = "#0C0D0F";
const MUTED = "#6B6E73";

export function BrochureOgCardView({
  card,
  cover,
  peek,
  mark,
}: {
  card: BrochureOgCard;
  cover: string;
  peek: string;
  mark: string;
}) {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        backgroundColor: PAPER,
        padding: "56px",
        color: INK,
        fontFamily: "DM Sans",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "620px",
          paddingRight: "28px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              color: card.accent,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.14em",
            }}
          >
            {card.eyebrow}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 22,
              fontFamily: "Fraunces",
              fontSize: 54,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            {card.title}
          </div>
          {card.detail ? (
            <div style={{ display: "flex", marginTop: 18, fontSize: 26, color: MUTED }}>{card.detail}</div>
          ) : null}
          {card.byline ? (
            <div style={{ display: "flex", marginTop: 14, fontSize: 22, color: INK }}>{card.byline}</div>
          ) : null}
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          {mark ? (
            // ImageResponse uses a raw img; next/image is not available here.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mark} width={28} height={28} alt="" style={{ marginRight: 10 }} />
          ) : null}
          <div style={{ display: "flex", fontSize: 18, color: MUTED }}>Powered by Foliostead</div>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "468px",
          height: "518px",
        }}
      >
        {peek ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={peek}
            alt=""
            width={300}
            height={400}
            style={{
              position: "absolute",
              right: 8,
              top: 58,
              objectFit: "cover",
              transform: "rotate(8deg)",
              boxShadow: "0 24px 50px rgba(12,13,15,0.18)",
              backgroundColor: "#fff",
            }}
          />
        ) : null}
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt=""
            width={320}
            height={426}
            style={{
              position: "absolute",
              left: 18,
              top: 42,
              objectFit: "cover",
              transform: "rotate(-3deg)",
              boxShadow: "0 28px 60px rgba(12,13,15,0.22)",
              backgroundColor: "#fff",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
