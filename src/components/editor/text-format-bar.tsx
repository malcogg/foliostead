"use client";

import {
  AlignCenter,
  AlignLeft,
  Bold,
  GripVertical,
  Italic,
  Link2,
  Minus,
  Pin,
  PinOff,
  Plus,
  Sparkles,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  type SyntheticEvent,
} from "react";
import { IconButton } from "@/components/ui/icon-button";
import type { SlotColor, TextSlot } from "@/lib/editor-pages";

const MODE_KEY = "fs-formatbar-mode";
const MODE_EVENT = "fs-formatbar-mode";

type FormatBarMode = "docked" | "float";

function subscribeMode(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(MODE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(MODE_EVENT, onStoreChange);
  };
}

function readMode(): FormatBarMode {
  return localStorage.getItem(MODE_KEY) === "float" ? "float" : "docked";
}

function writeMode(mode: FormatBarMode) {
  localStorage.setItem(MODE_KEY, mode);
  window.dispatchEvent(new Event(MODE_EVENT));
}

function clamp(left: number, top: number, barW: number, barH: number, stageW: number, stageH: number, rightReserve: number) {
  const pad = 8;
  const leftMin = 56;
  const maxLeft = Math.max(leftMin, stageW - barW - Math.max(pad, rightReserve));
  const maxTop = Math.max(pad, stageH - barH - pad);
  return {
    left: Math.min(maxLeft, Math.max(leftMin, left)),
    top: Math.min(maxTop, Math.max(pad, top)),
  };
}

export function TextFormatBar({
  kind,
  slot,
  node,
  stageRef,
  phoneUi,
  inspectorOpen,
  rewriteLabel,
  colorsOpen,
  brand,
  onToggleColors,
  onFormat,
  onLink,
  onRewrite,
}: {
  kind: string;
  slot: TextSlot;
  node: HTMLElement;
  stageRef: RefObject<HTMLDivElement | null>;
  phoneUi: boolean;
  inspectorOpen: boolean;
  rewriteLabel: string;
  colorsOpen: boolean;
  brand: { ink: string; accent: string; muted: string };
  onToggleColors: () => void;
  onFormat: (partial: Partial<TextSlot>) => void;
  onLink: () => void;
  onRewrite: () => void;
}) {
  const barRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const floated = useRef(false);
  const mode = useSyncExternalStore(subscribeMode, readMode, () => "docked" as const);
  const [place, setPlace] = useState({ left: 56, top: 56 });

  const stop = (event: SyntheticEvent) => {
    event.stopPropagation();
  };

  const layout = useCallback(() => {
    const bar = barRef.current;
    const stage = stageRef.current;
    if (!stage || !bar || phoneUi) return;
    const stageBox = stage.getBoundingClientRect();
    const barBox = bar.getBoundingClientRect();
    const rightReserve = inspectorOpen ? 308 : 16;
    if (mode === "docked") {
      floated.current = false;
      setPlace(
        clamp((stageBox.width - barBox.width) / 2, 56, barBox.width, barBox.height, stageBox.width, stageBox.height, rightReserve),
      );
      return;
    }
    setPlace((current) => {
      const nextLeft = floated.current ? current.left : node.getBoundingClientRect().left - stageBox.left;
      const nextTop = floated.current ? current.top : node.getBoundingClientRect().top - stageBox.top - barBox.height - 8;
      floated.current = true;
      return clamp(nextLeft, nextTop, barBox.width, barBox.height, stageBox.width, stageBox.height, rightReserve);
    });
  }, [inspectorOpen, mode, node, phoneUi, stageRef]);

  useLayoutEffect(() => {
    layout();
  }, [layout, kind]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(() => layout());
    observer.observe(stage);
    return () => observer.disconnect();
  }, [layout, stageRef]);

  function onGripDown(event: ReactPointerEvent<HTMLButtonElement>) {
    event.stopPropagation();
    event.preventDefault();
    if (phoneUi || !stageRef.current || !barRef.current) return;
    const barBox = barRef.current.getBoundingClientRect();
    drag.current = { dx: event.clientX - barBox.left, dy: event.clientY - barBox.top };
    event.currentTarget.setPointerCapture(event.pointerId);
    floated.current = true;
    if (mode !== "float") writeMode("float");
  }

  function onGripMove(event: ReactPointerEvent<HTMLButtonElement>) {
    event.stopPropagation();
    const stage = stageRef.current;
    if (!drag.current || !stage || !barRef.current) return;
    const stageBox = stage.getBoundingClientRect();
    const barBox = barRef.current.getBoundingClientRect();
    const rightReserve = inspectorOpen ? 308 : 16;
    setPlace(
      clamp(
        event.clientX - stageBox.left - drag.current.dx,
        event.clientY - stageBox.top - drag.current.dy,
        barBox.width,
        barBox.height,
        stageBox.width,
        stageBox.height,
        rightReserve,
      ),
    );
  }

  function onGripUp(event: ReactPointerEvent<HTMLButtonElement>) {
    event.stopPropagation();
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  return (
    <div
      ref={barRef}
      role="toolbar"
      aria-label="Text format"
      data-fmtbar="true"
      className="absolute z-[95] flex items-center gap-0.5 rounded-[10px] bg-ink p-1 text-white shadow-[0_12px_30px_rgba(0,0,0,0.3)] max-[768px]:fixed max-[768px]:inset-x-3 max-[768px]:bottom-[calc(80px+env(safe-area-inset-bottom))] max-[768px]:top-auto"
      style={phoneUi ? undefined : { left: place.left, top: place.top }}
      onPointerDown={stop}
      onPointerMove={stop}
      onPointerUp={stop}
      onClick={stop}
      onMouseDown={stop}
    >
      {phoneUi ? null : (
        <button
          type="button"
          aria-label="Drag text toolbar"
          className="grid size-7 shrink-0 cursor-grab place-items-center rounded-[7px] text-white/80 hover:bg-white/15 hover:text-white active:cursor-grabbing"
          onPointerDown={onGripDown}
          onPointerMove={onGripMove}
          onPointerUp={onGripUp}
          onPointerCancel={onGripUp}
        >
          <GripVertical aria-hidden size={15} strokeWidth={1.8} />
        </button>
      )}
      <IconButton label="Bold (⌘B)" className="text-white hover:bg-white/15 hover:text-white" onClick={() => onFormat({ bold: !slot.bold })}>
        <Bold aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <IconButton label="Italic (⌘I)" className="text-white hover:bg-white/15 hover:text-white" onClick={() => onFormat({ italic: !slot.italic })}>
        <Italic aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <i className="mx-1 h-5 w-px bg-white/20" />
      <IconButton label="Smaller" className="text-white hover:bg-white/15 hover:text-white" onClick={() => onFormat({ size: Math.max(-2, slot.size - 1) })}>
        <Minus aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <span className="min-w-[52px] px-1 text-center text-[11px] font-semibold">{kind}</span>
      <IconButton label="Bigger" className="text-white hover:bg-white/15 hover:text-white" onClick={() => onFormat({ size: Math.min(2, slot.size + 1) })}>
        <Plus aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <i className="mx-1 h-5 w-px bg-white/20" />
      <IconButton label="Align left" className="text-white hover:bg-white/15 hover:text-white" onClick={() => onFormat({ align: "left" })}>
        <AlignLeft aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <IconButton label="Align center" className="text-white hover:bg-white/15 hover:text-white" onClick={() => onFormat({ align: "center" })}>
        <AlignCenter aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <IconButton label="Text color" className="text-white hover:bg-white/15 hover:text-white" onClick={onToggleColors}>
        <span className="block size-3.5 rounded-full border-2 border-white bg-navy" />
      </IconButton>
      <IconButton label="Link" className="text-white hover:bg-white/15 hover:text-white" onClick={onLink}>
        <Link2 aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      <i className="mx-1 h-5 w-px bg-white/20" />
      <IconButton label={rewriteLabel} className="text-white hover:bg-white/15 hover:text-white" onClick={onRewrite}>
        <Sparkles aria-hidden size={16} strokeWidth={1.8} />
      </IconButton>
      {phoneUi ? null : (
        <IconButton
          label={mode === "docked" ? "Float freely" : "Dock to top"}
          className="text-white hover:bg-white/15 hover:text-white"
          onClick={() => writeMode(mode === "docked" ? "float" : "docked")}
        >
          {mode === "docked" ? <PinOff aria-hidden size={15} strokeWidth={1.8} /> : <Pin aria-hidden size={15} strokeWidth={1.8} />}
        </IconButton>
      )}
      {colorsOpen ? (
        <div className="absolute right-11 top-[calc(100%+6px)] flex gap-1.5 rounded-[9px] bg-ink p-1.5">
          {(["ink", "accent", "muted", "orange"] as SlotColor[]).map((color) => (
            <button
              key={color}
              type="button"
              aria-label={color}
              className="size-[22px] rounded-full border-2 border-white"
              style={{ background: color === "ink" ? brand.ink : color === "accent" ? brand.accent : color === "muted" ? brand.muted : "#FF5A1F" }}
              onClick={() => onFormat({ color })}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
