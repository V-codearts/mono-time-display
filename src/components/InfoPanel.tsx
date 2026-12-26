import { useEffect, useRef, useState } from 'react';
import { EASE_OUT } from '@/lib/motion';
import { ROW_GAP } from '@/lib/viewer-layout';

/** Slide duration of the plus/minus. The image moves with it, so the viewer shares it. */
export const GLYPH_SLIDE_MS = 300;
export const PANEL_FADE_MS = 220;
const GLYPH_MORPH_MS = 180;
const ROW_SLIDE_MS = 400;
const ROW_STAGGER_MS = 80;
// Each step starts before the previous one has fully finished.
const EXPAND_OVERLAP_MS = 120;
const COLLAPSE_OVERLAP_MS = 320;

interface InfoPanelProps {
  rows: string[];
  plusY: number;
  minusY: number;
  /** False slides the glyph and rows below the screen. */
  visible: boolean;
  expanded: boolean;
  /** Fades everything out in place. */
  fadingOut: boolean;
  onExpandedChange: (expanded: boolean) => void;
}

const centeredAt = (y: number) => `translate(-50%, -50%) translateY(${y}px)`;

/** The plus/minus below the image and the info rows it opens. */
const InfoPanel = ({ rows, plusY, minusY, visible, expanded, fadingOut, onExpandedChange }: InfoPanelProps) => {
  const [rowsVisible, setRowsVisible] = useState(false);
  const timerRef = useRef<number>();

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleToggle = () => {
    window.clearTimeout(timerRef.current);
    if (expanded) {
      // The rows start sliding out; the minus follows shortly after.
      setRowsVisible(false);
      timerRef.current = window.setTimeout(() => onExpandedChange(false), COLLAPSE_OVERLAP_MS);
    } else {
      // The minus starts sliding up; the rows follow shortly after.
      onExpandedChange(true);
      timerRef.current = window.setTimeout(() => setRowsVisible(true), EXPAND_OVERLAP_MS);
    }
  };

  const opacity = fadingOut ? 0 : 1;
  const fade = `opacity ${PANEL_FADE_MS}ms ease-out`;
  const showRows = rowsVisible && visible;
  const glyphStyle = (shown: boolean) => ({
    opacity: shown ? 1 : 0,
    transitionDuration: `${GLYPH_MORPH_MS}ms`,
  });

  return (
    <>
      <span
        className="fixed left-1/2 top-0 text-xl text-foreground select-none cursor-pointer hover:font-bold"
        style={{
          transform: centeredAt(visible ? (expanded ? minusY : plusY) : window.innerHeight + 40),
          opacity,
          transition: fadingOut
            ? fade
            : `transform ${GLYPH_SLIDE_MS}ms ${EASE_OUT}, font-weight 200ms ease-in-out`,
        }}
        onClick={handleToggle}
      >
        <span className="transition-opacity" style={glyphStyle(!expanded)}>
          +
        </span>
        <span className="absolute left-0 top-0 transition-opacity" style={glyphStyle(expanded)}>
          −
        </span>
      </span>

      {rows.map((row, i) => (
        <span
          key={i}
          className="fixed left-1/2 top-0 uppercase tracking-wider text-foreground select-none pointer-events-none whitespace-nowrap"
          style={{
            transform: centeredAt(
              showRows || fadingOut ? minusY + ROW_GAP * (i + 1) : window.innerHeight + 80,
            ),
            opacity,
            transition: fadingOut ? fade : `transform ${ROW_SLIDE_MS}ms ${EASE_OUT}`,
            // In from the first row, out from the last.
            transitionDelay: fadingOut ? '0ms' : `${(showRows ? i : rows.length - 1 - i) * ROW_STAGGER_MS}ms`,
          }}
        >
          {row}
        </span>
      ))}
    </>
  );
};

export default InfoPanel;
