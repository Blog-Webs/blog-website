import { useState } from 'react';
import { Check, Copy, Mail, Send } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from './SocialIcons';
import { PROFILE } from '../data/portfolioData';
import { useRevealRef } from '../hooks/useScrollReveal';
import styles from '../styles/Portfolio.module.css';

const ContactSection = () => {
  const [sectionRef, visible] = useRevealRef(0.12);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback safely if clipboard permissions are restricted
      window.location.href = `mailto:${PROFILE.contact.email}`;
    }
  };

  const mailtoHref = `mailto:${PROFILE.contact.email}?subject=${encodeURIComponent(
    'Opportunity / Project Inquiry — Tanish Dewase'
  )}`;

  return (
    <section
      id="contact"
      data-surface="dark"
      className={`py-24 sm:py-32 px-6 relative overflow-hidden ${styles.sectionDark}`}
    >
      {/* Subtle ambient light bloom */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[680px] h-[360px] rounded-full opacity-25 blur-[130px] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(41,151,255,0.5) 0%, rgba(94,92,230,0.3) 50%, transparent 75%)',
        }}
      />

      <div
        ref={sectionRef}
        className={`max-w-4xl mx-auto relative z-10 ${styles.reveal} ${visible ? styles.revealVisible : ''}`}
      >
        <div className={`rounded-[36px] p-8 sm:p-14 text-center ${styles.glassCardDark}`}>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2997ff] mb-4">
            Get In Touch
          </p>

          <h2 className="text-3xl sm:text-5xl font-semibold text-white leading-[1.1] mb-4">
            Have an interesting project in mind?
          </h2>

          <p className="text-base sm:text-xl text-[#a1a1a6] max-w-xl mx-auto mb-10">
            Let&apos;s connect and build something meaningful together.
          </p>

          {/* Primary Email Draft CTA + Copy Email */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 mb-10">
            <a
              href={mailtoHref}
              className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-medium ${styles.glassButtonPrimary}`}
            >
              <Send size={15} />
              <span>Compose Email</span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium cursor-pointer ${styles.glassButtonSecondary}`}
            >
              {copied ? <Check size={15} className="text-[#30d158]" /> : <Copy size={15} />}
              <span>{copied ? 'Email Copied' : PROFILE.contact.email}</span>
            </button>
          </div>

          {/* Direct Channels */}
          <div className="pt-8 border-t border-white/10 flex flex-wrap items-center justify-center gap-4">
            <a
              href={`mailto:${PROFILE.contact.email}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-xs sm:text-sm text-white/85 transition-colors"
            >
              <Mail size={15} className="text-[#2997ff]" />
              <span>Email</span>
            </a>

            <a
              href={PROFILE.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-xs sm:text-sm text-white/85 transition-colors"
            >
              <LinkedInIcon size={15} className="text-[#2997ff]" />
              <span>LinkedIn</span>
            </a>

            <a
              href={PROFILE.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-xs sm:text-sm text-white/85 transition-colors"
            >
              <GitHubIcon size={15} />
              <span>GitHub</span>
            </a>
          </div>
        </div>

        {/* Minimal Footer */}
        <footer className="mt-12 text-center text-xs text-white/45">
          <p>
            © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}
          </p>
        </footer>
      </div>
    </section>
  );
};

export default ContactSection;
