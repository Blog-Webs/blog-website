import { Award, GraduationCap, Trophy } from 'lucide-react';
import { ACHIEVEMENTS, CERTIFICATIONS, EDUCATION } from '../data/portfolioData';
import { useRevealRef } from '../hooks/useScrollReveal';
import styles from '../styles/Portfolio.module.css';

const EducationAndCredentials = () => {
  const [sectionRef, visible] = useRevealRef(0.1);

  return (
    <section
      id="education"
      data-surface="light"
      className={`py-24 sm:py-32 px-6 ${styles.sectionLight}`}
    >
      <div
        ref={sectionRef}
        className={`max-w-5xl mx-auto space-y-20 ${styles.reveal} ${visible ? styles.revealVisible : ''}`}
      >
        {/* Section 6: Education */}
        <div>
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0071e3] mb-3">
              Education
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold text-[#1d1d1f] leading-[1.1]">
              Academic foundation in Computer Science.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {EDUCATION.map((edu) => (
              <div
                key={edu.id}
                className={`rounded-3xl p-7 sm:p-8 flex flex-col justify-between ${styles.glassCardLight}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="w-10 h-10 rounded-2xl bg-[#0071e3]/10 text-[#0071e3] flex items-center justify-center">
                      <GraduationCap size={20} />
                    </span>
                    <span className={`text-xs font-medium text-[#6e6e73] ${styles.monoTag}`}>
                      {edu.period}
                    </span>
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0071e3] mb-1.5">
                    {edu.type}
                  </p>
                  <h3 className="text-xl font-semibold text-[#1d1d1f] mb-2">
                    {edu.degree}
                  </h3>
                  <p className="text-sm sm:text-base text-[#6e6e73] leading-relaxed">
                    {edu.institution}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 7: Certifications & Achievements */}
        <div>
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0071e3] mb-3">
              Certifications &amp; Achievements
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#1d1d1f] leading-[1.15]">
              Continuous learning and measurable delivery.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Certifications */}
            <div className={`lg:col-span-5 rounded-3xl p-7 ${styles.glassCardLight}`}>
              <div className="flex items-center gap-2.5 mb-5">
                <Award size={18} className="text-[#0071e3]" />
                <h3 className="text-lg font-semibold text-[#1d1d1f]">Certifications</h3>
              </div>
              <div className="space-y-4">
                {CERTIFICATIONS.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-4 rounded-2xl bg-black/[0.03] border border-black/[0.06]"
                  >
                    <p className="text-sm font-semibold text-[#1d1d1f]">{cert.title}</p>
                    <p className="text-xs text-[#6e6e73] mt-1">{cert.issuer}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Achievements */}
            <div className={`lg:col-span-7 rounded-3xl p-7 ${styles.glassCardLight}`}>
              <div className="flex items-center gap-2.5 mb-5">
                <Trophy size={18} className="text-[#5e5ce6]" />
                <h3 className="text-lg font-semibold text-[#1d1d1f]">Achievements</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {ACHIEVEMENTS.map((ach) => (
                  <div
                    key={ach.id}
                    className="p-5 rounded-2xl bg-gradient-to-br from-white to-[#f5f5f7] border border-black/[0.07] flex flex-col justify-between"
                  >
                    <p className="text-2xl font-semibold text-[#1d1d1f] tracking-tight mb-2">
                      {ach.metric}
                    </p>
                    <div>
                      <p className="text-sm font-medium text-[#1d1d1f]">{ach.label}</p>
                      <p className="text-xs text-[#6e6e73] mt-1">{ach.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EducationAndCredentials;
