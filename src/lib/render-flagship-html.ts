import { Fragment, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";

const VOID = new Set(["img", "br", "hr", "input", "meta", "link"]);
const UNITLESS = new Set([
  "opacity",
  "zIndex",
  "fontWeight",
  "lineHeight",
  "flex",
  "flexGrow",
  "flexShrink",
  "order",
  "zoom",
]);

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function cssName(key: string) {
  if (key.startsWith("--")) return key;
  return key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function styleAttr(style: CSSProperties | undefined) {
  if (!style) return "";
  const parts: string[] = [];
  for (const [key, raw] of Object.entries(style)) {
    if (raw == null || raw === false) continue;
    const value = typeof raw === "number" && !UNITLESS.has(key) ? `${raw}px` : String(raw);
    parts.push(`${cssName(key)}:${value}`);
  }
  return parts.join(";");
}

function attrName(key: string) {
  if (key === "className") return "class";
  if (key === "htmlFor") return "for";
  return key;
}

function renderAttrs(props: Record<string, unknown>) {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(props)) {
    if (key === "children" || key === "dangerouslySetInnerHTML" || key.startsWith("on")) continue;
    if (value == null || value === false) continue;
    if (key === "style") {
      const css = styleAttr(value as CSSProperties);
      if (css) parts.push(`style="${escapeHtml(css)}"`);
      continue;
    }
    if (value === true) {
      parts.push(attrName(key));
      continue;
    }
    parts.push(`${attrName(key)}="${escapeHtml(String(value))}"`);
  }
  return parts.length ? ` ${parts.join(" ")}` : "";
}

function renderNode(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return escapeHtml(String(node));
  if (Array.isArray(node)) return node.map(renderNode).join("");
  if (!isValidElement(node)) return "";
  const element = node as ReactElement<Record<string, unknown>>;
  if (element.type === Fragment) return renderNode(element.props.children as ReactNode);
  if (typeof element.type === "function") {
    const rendered = (element.type as (props: Record<string, unknown>) => ReactNode)(element.props);
    return renderNode(rendered);
  }
  if (typeof element.type !== "string") return renderNode(element.props.children as ReactNode);
  const tag = element.type;
  const open = `<${tag}${renderAttrs(element.props)}>`;
  if (VOID.has(tag)) return open;
  return `${open}${renderNode(element.props.children as ReactNode)}</${tag}>`;
}

/** Serialize a Flagship page tree to HTML without react-dom/server. */
export function renderFlagshipHtml(node: ReactNode) {
  return renderNode(node);
}
