import { useEffect } from 'react';
import { Download, Printer, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from '../data/portfolioData';
import styles from '../styles/Portfolio.module.css';

const ResumeModal = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadText = () => {
    const lines = [
      PROFILE.name.toUpperCase(),
      PROFILE.professionalTitle,
      `${PROFILE.location} | ${PROFILE.contact.email}`,
      `GitHub: ${PROFILE.contact.github} | LinkedIn: ${PROFILE.contact.linkedin}`,
      '',
      'SUMMARY',
      ...PROFILE.intro,
      '',
      'TECHNICAL SKILLS',
      ...SKILL_CATEGORIES.map((c) => `${c.title}: ${c.items.join(', ')}`),
      '',
      'EXPERIENCE',
      ...EXPERIENCES.flatMap((e) => [
        `${e.role} — ${e.company} (${e.period})`,
        ...e.points.map((p) => `  - ${p}`),
        '',
      ]),
      'FEATURED PROJECTS',
      ...PROJECTS.flatMap((p) => [
        `${p.title}`,
        `Tech Stack: ${p.techStack.join(', ')}`,
        ...p.highlights.map((h) => `  - ${h}`),
        p.links.live ? `Live: ${p.links.live}` : '',
        p.links.github ? `GitHub: ${p.links.github}` : '',
        '',
      ]),
      'EDUCATION',
      ...EDUCATION.map((ed) => `${ed.degree} — ${ed.institution} (${ed.period})`),
      '',
      'CERTIFICATIONS & ACHIEVEMENTS',
      ...CERTIFICATIONS.map((c) => `  - ${c.title} — ${c.issuer}`),
      ...ACHIEVEMENTS.map((a) => `  - ${a.label}: ${a.metric} (${a.detail})`),
    ].filter((line) => line !== undefined);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Tanish_Dewase_Resume.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
    >
      <div className="w-full max-w-3xl my-auto">
        {/* Controls (hidden when printing) */}
        <div className={`flex flex-wrap items-center justify-between gap-3 mb-3 px-4 py-3 rounded-2xl bg-[#16161a]/95 border border-white/15 text-white ${styles.noPrint}`}>
          <div>
            <h3 id="resume-modal-title" className="text-sm font-semibold">
              Resume Preview — {PROFILE.name}
            </h3>
            <p className="text-xs text-white/60">
              Use &ldquo;Save as PDF&rdquo; via system print dialog or download plain text.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadText}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors cursor-pointer"
            >
              <Download size={14} />
              <span>TXT</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium cursor-pointer ${styles.glassButtonPrimary}`}
            >
              <Printer size={14} />
              <span>Save as PDF / Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="p-2 rounded-full hover:bg-white/10 text-white/75 hover:text-white transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable ATS Resume Sheet */}
        <div className={`bg-white text-[#1d1d1f] rounded-2xl p-6 sm:p-10 shadow-2xl max-h-[78vh] overflow-y-auto ${styles.printSheet}`}>
          <div className="border-b border-gray-200 pb-4 mb-5">
            <h1 className="text-2xl font-bold text-gray-900">{PROFILE.name}</h1>
            <p className="text-sm font-medium text-[#0071e3] mt-0.5">{PROFILE.professionalTitle}</p>
            <p className="text-xs text-gray-600 mt-1.5">
              {PROFILE.location} · {PROFILE.contact.email} · {PROFILE.contact.github} · {PROFILE.contact.linkedin}
            </p>
          </div>

          <section className="mb-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Profile</h2>
            <p className="text-xs leading-relaxed text-gray-700">{PROFILE.intro.join(' ')}</p>
          </section>

          <section className="mb-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Technical Skills</h2>
            <div className="space-y-1 text-xs text-gray-700">
              {SKILL_CATEGORIES.map((cat) => (
                <p key={cat.id}>
                  <strong className="text-gray-900">{cat.title}:</strong> {cat.items.join(', ')}
                </p>
              ))}
            </div>
          </section>

          <section className="mb-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Experience</h2>
            <div className="space-y-3">
              {EXPERIENCES.map((exp) => (
                <div key={exp.id}>
                  <div className="flex justify-between items-baseline text-xs">
                    <strong className="text-gray-900">{exp.role} — {exp.company}</strong>
                    <span className="text-gray-500">{exp.period}</span>
                  </div>
                  <ul className="list-disc list-inside text-xs text-gray-700 mt-1 space-y-0.5">
                    {exp.points.map((pt, idx) => <li key={idx}>{pt}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Projects</h2>
            <div className="space-y-3">
              {PROJECTS.map((proj) => (
                <div key={proj.id}>
                  <p className="text-xs font-semibold text-gray-900">{proj.title}</p>
                  <p className="text-[11px] text-gray-500">{proj.techStack.join(' · ')}</p>
                  <ul className="list-disc list-inside text-xs text-gray-700 mt-1 space-y-0.5">
                    {proj.highlights.map((h, idx) => <li key={idx}>{h}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Education</h2>
              <div className="space-y-2 text-xs text-gray-700">
                {EDUCATION.map((ed) => (
                  <div key={ed.id}>
                    <p className="font-semibold text-gray-900">{ed.degree}</p>
                    <p>{ed.institution}</p>
                    <p className="text-gray-500">{ed.period}</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">Certifications &amp; Achievements</h2>
              <ul className="list-disc list-inside text-xs text-gray-700 space-y-1">
                {CERTIFICATIONS.map((c) => (
                  <li key={c.id}>{c.title} — {c.issuer}</li>
                ))}
                {ACHIEVEMENTS.map((a) => (
                  <li key={a.id}>{a.label}: {a.metric} ({a.detail})</li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ResumeModal;
