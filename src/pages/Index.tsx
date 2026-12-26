import { useCallback, useRef, useState, type CSSProperties } from 'react';
import Clock from '@/components/Clock';
import Gallery from '@/components/Gallery';
import Hud from '@/components/Hud';
import IntroVideo from '@/components/IntroVideo';
import { ARCHIVE_ITEMS } from '@/data/archive-items';
import { PAGE_SLIDE_MS, usePageTransition, type Page } from '@/hooks/use-page-transition';
import { useTheme } from '@/hooks/use-theme';
import { EASE_OUT } from '@/lib/motion';
import About from '@/pages/About';

const slideStyle = (offset: number): CSSProperties => ({
  transform: `translateY(${offset}px)`,
  transition: `transform ${PAGE_SLIDE_MS}ms ${EASE_OUT}`,
  willChange: 'transform',
});

const Index = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  const { page, outgoing, sliding, goToPage } = usePageTransition('featured');
  const [showIntro, setShowIntro] = useState(true);
  const [entering, setEntering] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const [themeLocked, setThemeLocked] = useState(false);
  /** Closes the open item. Null while no item is open. */
  const closeItemRef = useRef<(() => void) | null>(null);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    // Two frames: the off-screen start position has to be painted before the entrance begins.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setEntering(false));
    });
  }, []);

  const handleCloseHandlerChange = useCallback((close: (() => void) | null) => {
    closeItemRef.current = close;
  }, []);

  const handleBack = () => {
    if (closeItemRef.current) closeItemRef.current();
    else goToPage('featured');
  };

  const renderPage = (target: Page, isExiting = false) => {
    switch (target) {
      case 'featured':
        return <Clock entering={entering} />;
      case 'archive':
        return (
          <Gallery
            items={ARCHIVE_ITEMS}
            isDarkMode={isDarkMode}
            isExiting={isExiting}
            onInspectChange={setInspecting}
            onCloseHandlerChange={handleCloseHandlerChange}
            onLockTheme={setThemeLocked}
          />
        );
      case 'about':
        return <About />;
    }
  };

  if (showIntro) {
    return <IntroVideo isDarkMode={isDarkMode} onComplete={handleIntroComplete} />;
  }

  return (
    <>
      <div aria-hidden className="fixed inset-0 -z-10 bg-background" />

      <Hud
        currentPage={page}
        menuOpen={menuOpen}
        inspecting={inspecting}
        entering={entering}
        onMenuOpenChange={setMenuOpen}
        onNavigate={goToPage}
        onBack={handleBack}
        onToggleTheme={() => {
          if (!themeLocked) toggleTheme();
        }}
      />

      <div key={page} style={outgoing ? slideStyle(sliding ? 0 : outgoing.distance) : undefined}>
        {renderPage(page)}
      </div>

      {outgoing && (
        <div
          aria-hidden
          className="fixed inset-x-0 top-0 z-30 overflow-hidden bg-background pointer-events-none"
          style={{ height: outgoing.distance, ...slideStyle(sliding ? -outgoing.distance : 0) }}
        >
          <div style={{ transform: `translateY(-${outgoing.scrollY}px)` }}>{renderPage(outgoing.page, true)}</div>
        </div>
      )}
    </>
  );
};

export default Index;
