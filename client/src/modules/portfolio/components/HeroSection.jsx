import { useEffect, useState } from 'react';
import { ArrowDownRight, Download, Mail, MapPin } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from './SocialIcons';
import { PROFILE } from '../data/portfolioData';
import { usePrefersReducedMotion } from '../hooks/useScrollReveal';
import styles from '../styles/Portfolio.module.css';

const HeroSection = ({ onOpenResume }) => {
  const reducedMotion = usePrefersReducedMotion();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const onScroll = () => {
      // Subtle GPU parallax strictly for the top 900px
      if (window.scrollY < 900) {
        setScrollY(window.scrollY);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [reducedMotion]);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="hero"
      data-surface="dark"
      className={`relative min-h-screen flex items-center pt-28 pb-20 px-6 overflow-hidden ${styles.sectionDark}`}
    >
      {/* Subtle Apple-inspired ambient floating glass gradients */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden"
      >
        <div
          className={`absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[460px] rounded-full opacity-35 blur-[130px] ${styles.orbOne}`}
          style={{
            background: 'radial-gradient(circle, rgba(41,151,255,0.55) 0%, rgba(94,92,230,0.28) 55%, transparent 75%)',
            transform: reducedMotion ? undefined : `translate3d(-50%, ${scrollY * 0.14}px, 0)`,
          }}
        />
        <div
          className={`absolute bottom-0 right-[-10%] w-[520px] h-[420px] rounded-full opacity-25 blur-[120px] ${styles.orbTwo}`}
          style={{
            background: 'radial-gradient(circle, rgba(90,200,250,0.45) 0%, rgba(0,113,227,0.2) 60%, transparent 80%)',
          }}
        />
        {/* Crisp ultra-faint hairline grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '72px 72px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto w-full">
        {/* Top glass status pills */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-xl text-xs font-medium text-white/90">
            <span className="w-2 h-2 rounded-full bg-[#30d158] shadow-[0_0_10px_#30d158]" />
            <span>{PROFILE.availability}</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-xl text-xs text-white/70">
            <MapPin size={13} className="text-[#2997ff]" />
            <span>{PROFILE.shortLocation}</span>
          </div>
        </div>

        {/* Typography-led Hero Identity */}
        <p className="text-sm sm:text-base font-medium tracking-wide text-[#2997ff] mb-3">
          {PROFILE.professionalTitle}
        </p>

        <h1 className={`text-5xl sm:text-7xl lg:text-[84px] font-semibold leading-[1.03] mb-6 ${styles.heroTitleGradient}`}>
          {PROFILE.name}
        </h1>

        <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-medium text-white/95 leading-[1.15] max-w-3xl mb-6">
          {PROFILE.headline}
        </h2>

        <p className="text-base sm:text-xl text-[#a1a1a6] leading-relaxed max-w-2xl mb-10 font-normal">
          {PROFILE.supportingText}
        </p>

        {/* Primary Action Row */}
        <div className="flex flex-wrap items-center gap-3.5 mb-12">
          <button
            type="button"
            onClick={() => scrollTo('projects')}
            className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium cursor-pointer ${styles.glassButtonPrimary}`}
          >
            <span>View My Work</span>
            <ArrowDownRight size={16} />
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium cursor-pointer ${styles.glassButtonSecondary}`}
          >
            <Download size={15} />
            <span>Download Resume</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo('contact')}
            className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium cursor-pointer ${styles.glassButtonSecondary}`}
          >
            <Mail size={15} />
            <span>Contact Me</span>
          </button>
        </div>

        {/* Floating Liquid Glass Quick-Overview Strip */}
        <div className={`rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 ${styles.glassCardDark}`}>
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-widest text-white/50 font-medium">
              Core Engineering Focus
            </p>
            <p className="text-sm sm:text-base text-white/90">
              Java &amp; Spring Boot · Python &amp; Django · React.js · Docker, Kubernetes &amp; AWS · RAG &amp; AI Agents
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={PROFILE.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Tanish Dewase on GitHub"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/12 text-xs font-medium text-white transition-colors"
            >
              <GitHubIcon size={15} />
              <span>GitHub</span>
            </a>

            <a
              href={PROFILE.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Tanish Dewase on LinkedIn"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/12 text-xs font-medium text-white transition-colors"
            >
              <LinkedInIcon size={15} className="text-[#2997ff]" />
              <span>LinkedIn</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
