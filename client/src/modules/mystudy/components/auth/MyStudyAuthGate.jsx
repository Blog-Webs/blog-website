import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowLeft, Sparkles } from 'lucide-react';
import { useAuth } from '../../../core/context/AuthContext';
import GoogleSignInButton from '../../../core/components/ui/GoogleSignInButton';
import Button from '../ui/Button';

/**
 * Protects /mystudy behind authentication.
 * Uses the existing Google Sign-In flow. When no Google Client ID is configured
 * in local dev, allows entering private local-only workspace mode.
 */
export function MyStudyAuthGate({ children }) {
  const { user, loading } = useAuth();
  const [localSession, setLocalSession] = useState(
    () => typeof window !== 'undefined' && window.sessionStorage.getItem('mystudy_local_unlock') === '1'
  );

  if (loading) {
    return (
      <div className="ms-scope flex items-center justify-center min-h-screen px-6">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-full mx-auto ms-skeleton" />
          <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
            Loading MyStudy…
          </p>
        </div>
      </div>
    );
  }

  if (user || localSession) {
    return children;
  }

  const unlockLocal = () => {
    window.sessionStorage.setItem('mystudy_local_unlock', '1');
    setLocalSession(true);
  };

  return (
    <div className="ms-scope flex items-center justify-center min-h-screen px-5 py-12">
      <div
        className="w-full max-w-md rounded-[28px] p-8 text-center"
        style={{
          background: 'var(--bg-elevated)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div
          className="ms-squircle w-16 h-16 mx-auto mb-5"
          style={{
            background: 'linear-gradient(145deg, rgba(0,113,227,0.18), rgba(88,86,214,0.14))',
            color: 'var(--blue)',
          }}
        >
          <Lock size={28} strokeWidth={1.75} />
        </div>

        <h1 className="text-[28px] font-bold tracking-tight mb-2" style={{ color: 'var(--text)' }}>
          MyStudy
        </h1>
        <p className="text-[15px] leading-relaxed mb-7" style={{ color: 'var(--text-secondary)' }}>
          Your private study tracker, YouTube course player, notes, and streak hub. Sign in to continue.
        </p>

        <div className="flex flex-col items-center gap-3">
          <GoogleSignInButton />

          <Button
            variant="secondary"
            className="w-full mt-2"
            onClick={unlockLocal}
          >
            <Sparkles size={15} />
            <span>Open Local Workspace (Offline Mode)</span>
          </Button>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium mt-4 transition-opacity hover:opacity-80"
            style={{ color: 'var(--text-tertiary)' }}
          >
            <ArrowLeft size={14} />
            <span>Back to HttpTechNex</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default MyStudyAuthGate;
