import { MapPin, Sparkles } from 'lucide-react';
import { ABOUT_PILLARS, PROFILE } from '../data/portfolioData';
import { useRevealRef } from '../hooks/useScrollReveal';
import styles from '../styles/Portfolio.module.css';

const AboutSection = () => {
  const [sectionRef, visible] = useRevealRef(0.12);

  return (
    <section
      id="about"
      data-surface="light"
      className={`py-24 sm:py-32 px-6 ${styles.sectionLight}`}
    >
      <div
        ref={sectionRef}
        className={`max-w-5xl mx-auto ${styles.reveal} ${visible ? styles.revealVisible : ''}`}
      >
        {/* Header */}
        <div className="max-w-3xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0071e3] mb-3">
            About Me
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold text-[#1d1d1f] leading-[1.1] mb-6">
            Engineering reliable systems from API to cloud.
          </h2>
        </div>

        {/* Two-column Apple editorial layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Bio Card */}
          <div className={`lg:col-span-6 rounded-3xl p-7 sm:p-9 ${styles.glassCardLight}`}>
            <div className="space-y-4 text-base sm:text-[17px] leading-[1.65] text-[#424245]">
              {PROFILE.intro.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-black/[0.08] flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-[#6e6e73]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} className="text-[#0071e3]" />
                {PROFILE.location}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#1d1d1f]">
                <Sparkles size={14} className="text-[#5e5ce6]" />
                B.Tech CSE Undergraduate
              </span>
            </div>
          </div>

          {/* Right Four Engineering Pillars */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ABOUT_PILLARS.map((pillar) => (
              <div
                key={pillar.id}
                className={`rounded-3xl p-6 flex flex-col justify-between ${styles.glassCardLight}`}
              >
                <div>
                  <span className={`text-[11px] font-medium text-[#0071e3] block mb-2 ${styles.monoTag}`}>
                    {pillar.eyebrow}
                  </span>
                  <h3 className="text-lg font-semibold text-[#1d1d1f] mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#6e6e73]">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
