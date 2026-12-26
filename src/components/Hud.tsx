import { EASE_OUT } from '@/lib/motion';
import type { Page } from '@/hooks/use-page-transition';

interface HudProps {
  currentPage: Page;
  menuOpen: boolean;
  /** An item is open in the viewer: the menu hides and its glyph becomes a back arrow. */
  inspecting: boolean;
  entering: boolean;
  onMenuOpenChange: (open: boolean) => void;
  onNavigate: (page: Page) => void;
  onBack: () => void;
  onToggleTheme: () => void;
}

/** Items without a page are shown but can't be opened yet. */
const NAV_ITEMS: { label: string; page?: Page }[] = [
  { label: 'FEATURED', page: 'featured' },
  { label: 'ARCHIVE', page: 'archive' },
  { label: 'MEDIA' },
  { label: 'ABOUT', page: 'about' },
];

const MORPH_MS = 180;
const ENTER_MS = 600;
const ITEM_STAGGER_MS = 100;
const OFFSCREEN_LEFT = 'translateX(calc(-100% - 24px))';
const OFFSCREEN_RIGHT = 'translateX(calc(100% + 24px))';

const navItemClass = (isCurrent: boolean, isLink: boolean) => {
  const base = 'ease-in-out whitespace-nowrap w-fit';
  if (isCurrent) return `${base} text-foreground cursor-default font-normal transition-transform`;
  if (isLink) {
    return `${base} text-muted-foreground cursor-pointer hover:text-foreground hover:font-bold transition-[transform,color,font-weight]`;
  }
  return `${base} text-muted-foreground cursor-default transition-transform`;
};

const Hud = ({
  currentPage,
  menuOpen,
  inspecting,
  entering,
  onMenuOpenChange,
  onNavigate,
  onBack,
  onToggleTheme,
}: HudProps) => {
  const showMenu = menuOpen && !inspecting;
  const glyphStyle = (visible: boolean) => ({
    opacity: visible ? 1 : 0,
    transitionDuration: `${MORPH_MS}ms`,
  });

  return (
    <>
      <div className="fixed top-[9px] md:top-[15px] left-[18px] md:left-[24px] z-50 isolate">
        <div
          className="relative text-xl cursor-pointer hover:font-bold w-[0.6em]"
          onClick={() => (inspecting ? onBack() : onMenuOpenChange(!menuOpen))}
          style={{
            transform: entering ? OFFSCREEN_LEFT : 'translateX(0)',
            transition: `transform ${ENTER_MS}ms ${EASE_OUT}`,
          }}
        >
          {/* Three glyphs stacked in place, crossfading between states */}
          <span className="transition-opacity" style={glyphStyle(!inspecting && !menuOpen)}>
            +
          </span>
          <span className="absolute left-0 top-0 transition-opacity" style={glyphStyle(showMenu)}>
            −
          </span>
          <span className="absolute left-0 top-0 transition-opacity" style={glyphStyle(inspecting)}>
            &lt;
          </span>
        </div>

        <div className="flex flex-col gap-0.5 tracking-wider uppercase">
          {NAV_ITEMS.map(({ label, page }, i) => {
            const isCurrent = page === currentPage;
            return (
              <span
                key={label}
                className={navItemClass(isCurrent, page !== undefined)}
                style={{
                  transform: showMenu ? 'translateX(0)' : OFFSCREEN_LEFT,
                  transitionDuration: isCurrent ? '300ms' : '300ms, 200ms',
                  transitionDelay: `${(showMenu ? i + 1 : NAV_ITEMS.length - i) * ITEM_STAGGER_MS}ms`,
                }}
                onClick={() => {
                  if (page && !isCurrent && !inspecting) onNavigate(page);
                }}
              >
                {label}
              </span>
            );
          })}
        </div>
      </div>

      <div
        className="fixed top-[18px] md:top-[24px] right-[18px] md:right-[24px] w-3 h-3 bg-foreground rounded-full cursor-pointer hover:scale-110 transition-transform z-50"
        style={{
          transform: entering ? OFFSCREEN_RIGHT : undefined,
          transitionDuration: `${ENTER_MS}ms`,
          transitionTimingFunction: EASE_OUT,
        }}
        onClick={onToggleTheme}
      />
    </>
  );
};

export default Hud;
