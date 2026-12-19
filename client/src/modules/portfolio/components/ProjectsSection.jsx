import { ArrowUpRight, CheckCircle2, Layers } from 'lucide-react';
import { GitHubIcon } from './SocialIcons';
import { PROJECTS } from '../data/portfolioData';
import { useRevealRef } from '../hooks/useScrollReveal';
import styles from '../styles/Portfolio.module.css';

const ProjectsSection = () => {
  const [sectionRef, visible] = useRevealRef(0.1);

  return (
    <section
      id="projects"
      data-surface="light"
      className={`py-24 sm:py-32 px-6 ${styles.sectionLight}`}
    >
      <div
        ref={sectionRef}
        className={`max-w-5xl mx-auto ${styles.reveal} ${visible ? styles.revealVisible : ''}`}
      >
        <div className="max-w-3xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0071e3] mb-3">
            Featured Projects
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold text-[#1d1d1f] leading-[1.1] mb-4">
            Software designed with scale and clarity in mind.
          </h2>
          <p className="text-base sm:text-lg text-[#6e6e73]">
            Production full-stack platforms combining resilient REST APIs, intelligent retrieval pipelines, and containerized deployment.
          </p>
        </div>

        <div className="space-y-8">
          {PROJECTS.map((project, index) => {
            const isPrimary = index === 0;
            return (
              <article
                key={project.id}
                className={`rounded-[32px] p-7 sm:p-10 overflow-hidden ${styles.glassCardLight}`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-7">
                  <div className="max-w-2xl">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#0071e3]/10 text-[#0071e3] mb-4">
                      <Layers size={13} />
                      <span>{project.badge}</span>
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-semibold text-[#1d1d1f] leading-tight mb-2.5">
                      {project.title}
                    </h3>
                    <p className="text-base text-[#424245] leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  {/* Verified Action Links only */}
                  {(project.links.live || project.links.github) && (
                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      {project.links.live && (
                        <a
                          href={project.links.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-medium ${styles.glassButtonPrimary}`}
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight size={15} />
                        </a>
                      )}
                      {project.links.github && (
                        <a
                          href={project.links.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-medium ${styles.glassButtonLight}`}
                        >
                          <GitHubIcon size={15} />
                          <span>GitHub</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Highlights */}
                <div
                  className={`rounded-2xl p-5 sm:p-6 mb-7 border ${
                    isPrimary
                      ? 'bg-gradient-to-br from-[#eef4ff]/90 to-white/80 border-[#0071e3]/15'
                      : 'bg-black/[0.025] border-black/[0.06]'
                  }`}
                >
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#6e6e73] mb-4">
                    Key Engineering Highlights
                  </p>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {project.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#1d1d1f] leading-relaxed">
                        <CheckCircle2 size={16} className="text-[#0071e3] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tech Stack Chips */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#6e6e73] mb-3">
                    Technology Stack
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className={`px-3 py-1 rounded-full text-xs font-medium bg-black/[0.04] border border-black/[0.08] text-[#1d1d1f] ${styles.monoTag}`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
