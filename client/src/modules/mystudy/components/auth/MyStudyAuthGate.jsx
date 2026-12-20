import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowLeft, Sparkles } from 'lucide-react';
import { useAuth } from '../../../core/context/AuthContext';
import { getToken } from '../../../core/api/client';
import GoogleSignInButton from '../../../core/components/ui/GoogleSignInButton';
import Button from '../ui/Button';

/**
 * Protects /mystudy behind authentication WITHOUT blocking cold first paint.
 * If a cached JWT token exists while AuthContext verifies /api/auth/me in the
 * background, renders children optimistically; redirects to login only if
 * verification fails.
 */
export function MyStudyAuthGate({ children }) {
  const { user, loading } = useAuth();
  const [localSession, setLocalSession] = useState(
    () => typeof window !== 'undefined' && window.sessionStorage.getItem('mystudy_local_unlock') === '1'
  );
  const hasCachedToken = typeof window !== 'undefined' && Boolean(getToken());

  // Never block first paint when a cached token exists — verify in background
  if (user || localSession || (loading && hasCachedToken)) {
    return children;
  }

  // Only show a minimal shell skeleton briefly if there is no cached token AND still loading
  if (loading) {
    return (
      <div className="ms-scope flex min-h-screen">
        <div className="hidden lg:block w-[240px] shrink-0 ms-glass" />
        <div className="flex-1 p-8 space-y-5">
          <div className="h-10 w-56 ms-skeleton" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="h-44 rounded-[22px] ms-skeleton" />
            <div className="h-44 rounded-[22px] ms-skeleton" />
          </div>
        </div>
      </div>
    );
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
