import { Briefcase, Calendar } from 'lucide-react';
import { EXPERIENCES } from '../data/portfolioData';
import { useRevealRef } from '../hooks/useScrollReveal';
import styles from '../styles/Portfolio.module.css';

const ExperienceSection = () => {
  const [sectionRef, visible] = useRevealRef(0.1);

  return (
    <section
      id="experience"
      data-surface="dark"
      className={`py-24 sm:py-32 px-6 relative overflow-hidden ${styles.sectionElevatedDark}`}
    >
      <div
        ref={sectionRef}
        className={`max-w-5xl mx-auto ${styles.reveal} ${visible ? styles.revealVisible : ''}`}
      >
        <div className="max-w-3xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2997ff] mb-3">
            Professional Experience
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold text-white leading-[1.1] mb-4">
            Hands-on engineering across backend, mobile, and Python.
          </h2>
        </div>

        {/* Vertical Glass Timeline */}
        <div className="relative pl-6 sm:pl-10 space-y-8">
          {/* Vertical hairline */}
          <div
            aria-hidden="true"
            className="absolute left-2 sm:left-3.5 top-3 bottom-3 w-px bg-gradient-to-b from-[#2997ff] via-white/20 to-transparent"
          />

          {EXPERIENCES.map((exp, idx) => (
            <div key={exp.id} className="relative">
              {/* Timeline glass node */}
              <div
                aria-hidden="true"
                className={`absolute -left-[22px] sm:-left-[34px] top-8 w-4 h-4 rounded-full border-2 ${
                  idx === 0
                    ? 'bg-[#2997ff] border-white shadow-[0_0_16px_rgba(41,151,255,0.75)]'
                    : 'bg-[#1c1c20] border-white/40'
                }`}
              />

              <article className={`rounded-3xl p-6 sm:p-8 ${styles.glassCardDark}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-[#2997ff] mb-1.5">
                      <Briefcase size={13} />
                      <span>{exp.focus}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-semibold text-white">
                      {exp.role}
                    </h3>
                    <p className="text-sm sm:text-base text-white/75 mt-0.5">
                      {exp.company}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/12 text-xs font-medium text-white/85 self-start sm:self-center shrink-0">
                    <Calendar size={13} className="text-[#5ac8fa]" />
                    <span>{exp.period}</span>
                  </div>
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-white/10">
                  {exp.points.map((point, pIdx) => (
                    <li
                      key={pIdx}
                      className="flex items-start gap-3 text-sm sm:text-[15px] text-[#c7c7cc] leading-relaxed"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2997ff] mt-2 shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;
