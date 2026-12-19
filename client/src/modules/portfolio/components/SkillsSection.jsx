import { Cloud, Code2, Cpu, Database } from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/portfolioData';
import { useRevealRef } from '../hooks/useScrollReveal';
import styles from '../styles/Portfolio.module.css';

const CATEGORY_META = {
  programming: {
    Icon: Code2,
    glow: 'from-[#2997ff]/20 to-transparent',
    iconColor: 'text-[#2997ff]',
  },
  'cloud-devops': {
    Icon: Cloud,
    glow: 'from-[#5ac8fa]/20 to-transparent',
    iconColor: 'text-[#5ac8fa]',
  },
  databases: {
    Icon: Database,
    glow: 'from-[#5e5ce6]/20 to-transparent',
    iconColor: 'text-[#a78bfa]',
  },
  concepts: {
    Icon: Cpu,
    glow: 'from-[#30d158]/20 to-transparent',
    iconColor: 'text-[#30d158]',
  },
};

const SkillsSection = () => {
  const [sectionRef, visible] = useRevealRef(0.12);

  return (
    <section
      id="skills"
      data-surface="dark"
      className={`py-24 sm:py-32 px-6 relative overflow-hidden ${styles.sectionElevatedDark}`}
    >
      <div
        ref={sectionRef}
        className={`max-w-5xl mx-auto relative z-10 ${styles.reveal} ${visible ? styles.revealVisible : ''}`}
      >
        <div className="max-w-3xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2997ff] mb-3">
            Technical Skills
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold text-white leading-[1.1] mb-4">
            A balanced stack built for production.
          </h2>
          <p className="text-base sm:text-lg text-[#a1a1a6]">
            Core languages, frameworks, infrastructure tooling, and distributed system principles used across real-world projects and internships.
          </p>
        </div>

        {/* 2x2 Interactive Liquid Glass Category Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SKILL_CATEGORIES.map((category) => {
            const meta = CATEGORY_META[category.id] || CATEGORY_META.programming;
            const Icon = meta.Icon;

            return (
              <div
                key={category.id}
                className={`rounded-3xl p-7 sm:p-8 overflow-hidden ${styles.glassCardDark}`}
              >
                {/* Soft inner ambient sheen */}
                <div
                  aria-hidden="true"
                  className={`absolute -top-20 -right-20 w-52 h-52 rounded-full bg-gradient-to-br ${meta.glow} blur-2xl pointer-events-none`}
                />

                <div className="relative z-10">
                  <div className="flex items-center gap-3.5 mb-3">
                    <div className="w-10 h-10 rounded-2xl bg-white/[0.08] border border-white/12 flex items-center justify-center">
                      <Icon size={20} className={meta.iconColor} />
                    </div>
                    <h3 className="text-xl font-semibold text-white">
                      {category.title}
                    </h3>
                  </div>

                  <p className="text-sm text-[#a1a1a6] mb-6 leading-relaxed">
                    {category.subtitle}
                  </p>

                  <div className="flex flex-wrap gap-2.5">
                    {category.items.map((skill) => (
                      <span
                        key={skill}
                        className="px-3.5 py-1.5 rounded-full text-[13px] font-medium bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 hover:border-white/25 text-white/90 transition-all duration-200 cursor-default"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
