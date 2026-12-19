import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, Menu, X } from 'lucide-react';
import { NAV_SECTIONS, PROFILE } from '../data/portfolioData';
import styles from '../styles/Portfolio.module.css';

const GlassNavbar = ({ activeId, navTheme, onOpenResume }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const navContainerRef = useRef(null);
  const linkRefs = useRef({});

  const isLight = navTheme === 'light';

  // Update animated sliding pill position whenever activeId changes
  useEffect(() => {
    const updatePill = () => {
      const container = navContainerRef.current;
      const activeBtn = linkRefs.current[activeId];
      if (!container || !activeBtn) return;

      const containerRect = container.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      setPillStyle({
        left: btnRect.left - containerRect.left,
        width: btnRect.width,
        opacity: 1,
      });
    };

    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [activeId]);

  const scrollToSection = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className={`fixed top-4 left-0 right-0 z-50 px-4 sm:px-6 ${styles.noPrint}`}>
      <div className="max-w-6xl mx-auto">
        <div
          className={`rounded-full px-3 sm:px-5 h-14 flex items-center justify-between transition-all duration-300 ${
            isLight ? styles.glassNavLight : styles.glassNavDark
          }`}
        >
          {/* Brand + subtle return to HttpTechNex */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              to="/"
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-full transition-colors ${
                isLight
                  ? 'text-[#6e6e73] hover:text-[#1d1d1f] hover:bg-black/5'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
              title="Back to HttpTechNex"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">HttpTechNex</span>
            </Link>

            <span
              className={`h-4 w-px ${isLight ? 'bg-black/10' : 'bg-white/15'}`}
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={() => scrollToSection('hero')}
              className={`text-sm font-semibold tracking-tight truncate cursor-pointer ${
                isLight ? 'text-[#1d1d1f]' : 'text-white'
              }`}
            >
              {PROFILE.name}
            </button>
          </div>

          {/* Desktop Section Pills with Animated Indicator */}
          <nav
            ref={navContainerRef}
            aria-label="Portfolio sections"
            className="hidden lg:flex items-center relative p-1 rounded-full"
          >
            {/* Animated glass pill */}
            <span
              aria-hidden="true"
              className={`absolute top-1 bottom-1 rounded-full transition-all duration-300 ease-out pointer-events-none ${
                isLight
                  ? 'bg-black/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]'
                  : 'bg-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]'
              }`}
              style={{
                left: `${pillStyle.left}px`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.opacity,
              }}
            />

            {NAV_SECTIONS.map((sec) => {
              const isActive = activeId === sec.id;
              return (
                <button
                  key={sec.id}
                  ref={(el) => {
                    linkRefs.current[sec.id] = el;
                  }}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className={`relative z-10 px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                    isActive
                      ? isLight
                        ? 'text-[#1d1d1f]'
                        : 'text-white'
                      : isLight
                        ? 'text-[#6e6e73] hover:text-[#1d1d1f]'
                        : 'text-white/65 hover:text-white'
                  }`}
                >
                  {sec.label}
                </button>
              );
            })}
          </nav>

          {/* Right CTA & Mobile Menu Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenResume}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${styles.glassButtonPrimary}`}
            >
              <Download size={13} />
              <span>Resume</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className={`lg:hidden p-2 rounded-full transition-colors cursor-pointer ${
                isLight
                  ? 'text-[#1d1d1f] hover:bg-black/5'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Glass Drawer */}
        {mobileOpen && (
          <div
            className={`lg:hidden mt-2 rounded-3xl p-3 transition-all ${
              isLight ? styles.glassNavLight : styles.glassNavDark
            }`}
          >
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_SECTIONS.map((sec) => {
                const isActive = activeId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className={`px-4 py-2.5 rounded-2xl text-left text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? isLight
                          ? 'bg-black/10 text-[#1d1d1f]'
                          : 'bg-white/15 text-white'
                        : isLight
                          ? 'text-[#6e6e73] hover:bg-black/5 hover:text-[#1d1d1f]'
                          : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {sec.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default GlassNavbar;
