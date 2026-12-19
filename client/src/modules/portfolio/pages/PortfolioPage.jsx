import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { NAV_SECTIONS, PROFILE } from '../data/portfolioData';
import { useActiveSection } from '../hooks/useScrollReveal';
import GlassNavbar from '../components/GlassNavbar';
import HeroSection from '../components/HeroSection';
import AboutSection from '../components/AboutSection';
import ResumeModal from '../components/ResumeModal';
import styles from '../styles/Portfolio.module.css';

// Lazy-load non-critical below-the-fold sections to keep initial hero paint fast
const SkillsSection = lazy(() => import('../components/SkillsSection'));
const ProjectsSection = lazy(() => import('../components/ProjectsSection'));
const ExperienceSection = lazy(() => import('../components/ExperienceSection'));
const EducationAndCredentials = lazy(() => import('../components/EducationAndCredentials'));
const ContactSection = lazy(() => import('../components/ContactSection'));

const SectionLoader = () => (
  <div className="py-24 flex items-center justify-center text-xs text-white/40">
    Loading section…
  </div>
);

const PortfolioPage = () => {
  const [resumeOpen, setResumeOpen] = useState(false);

  const sectionIds = useMemo(() => NAV_SECTIONS.map((s) => s.id), []);
  const { activeId, navTheme } = useActiveSection(sectionIds);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${PROFILE.name} — ${PROFILE.shortTitle}`;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className={styles.portfolioRoot}>
      <GlassNavbar
        activeId={activeId}
        navTheme={navTheme}
        onOpenResume={() => setResumeOpen(true)}
      />

      <main className={resumeOpen ? styles.noPrint : undefined}>
        <HeroSection onOpenResume={() => setResumeOpen(true)} />
        <AboutSection />

        <Suspense fallback={<SectionLoader />}>
          <SkillsSection />
          <ProjectsSection />
          <ExperienceSection />
          <EducationAndCredentials />
          <ContactSection />
        </Suspense>
      </main>

      <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
};

export default PortfolioPage;
