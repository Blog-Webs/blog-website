import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Lock, Share2 } from 'lucide-react';
import '../styles/tokens.css';
import '../styles/mystudy.css';
import api from '../../core/api/client';
import { formatShortDate } from '../data/dateUtils';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { BadgeArt, MonthlyBadgeArt } from '../components/ui/BadgeArt';
import { ShareBadgeSheet } from '../components/ui/ShareBadgeSheet';
import mystudyLogo from '../assets/mystudy-logo.svg';

/**
 * Opt-in public single-badge page (/b/:token).
 * Exposes ONLY that badge, the owner's display name, and earned date.
 */
export function PublicBadgePage() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get(`/mystudy/public-badge/${encodeURIComponent(token || '')}`)
      .then(({ data: payload }) => {
        if (!active) return;
        setData(payload);
        document.title = `${payload.badge.title} — ${payload.ownerName} on MyStudy`;
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [token]);

  if (error) {
    return (
      <div className="ms-scope min-h-screen flex items-center justify-center p-6">
        <Card className="max-w-md w-full p-10 text-center space-y-4">
          <div className="ms-squircle w-14 h-14 mx-auto" style={{ background: 'var(--fill)' }}>
            <Lock size={22} />
          </div>
          <h1 className="text-[22px] font-bold">Badge Not Available</h1>
          <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
            This badge link is private or does not exist.
          </p>
          <Link to="/mystudy">
            <Button variant="secondary">Open MyStudy</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="ms-scope min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md h-80 rounded-[28px] ms-skeleton" />
      </div>
    );
  }

  const { badge, ownerName, username, theme } = data;
  const dateLabel = badge.unlockedAt ? formatShortDate(String(badge.unlockedAt).slice(0, 10)) : '';

  return (
    <div
      className="ms-scope min-h-screen flex flex-col items-center justify-center p-6"
      data-ms-theme={theme === 'light' || theme === 'dark' ? theme : undefined}
    >
      <Card className="max-w-md w-full p-8 sm:p-10 text-center space-y-5">
        <div className="flex items-center justify-center gap-2">
          <img src={mystudyLogo} alt="MyStudy" className="w-7 h-7 rounded-[8px]" />
          <span className="text-[14px] font-bold" style={{ color: 'var(--text-secondary)' }}>
            MyStudy Achievement
          </span>
        </div>

        <div className="mx-auto flex justify-center py-2">
          {badge.isMonthly ? (
            <MonthlyBadgeArt monthShort={badge.monthShort} year={badge.year} size={140} unlocked />
          ) : (
            <BadgeArt id={badge.id} tier={badge.tier} size={140} unlocked label={badge.title} />
          )}
        </div>

        <div className="space-y-1.5">
          <h1 className="text-[28px] font-bold tracking-tight">{badge.title}</h1>
          <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
            {badge.desc}
          </p>
          <p className="text-[13px] font-semibold pt-1" style={{ color: 'var(--blue)' }}>
            Earned by {ownerName}{dateLabel ? ` on ${dateLabel}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Button onClick={() => setShareOpen(true)}>
            <Share2 size={14} /> Share
          </Button>
          <Link to={`/u/${username}`}>
            <Button variant="secondary">
              View Profile <ArrowRight size={14} />
            </Button>
          </Link>
        </div>
      </Card>

      <ShareBadgeSheet
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        badge={{ ...badge, dateLabel }}
        ownerName={ownerName}
        shareUrl={typeof window !== 'undefined' ? window.location.href : ''}
      />
    </div>
  );
}

export default PublicBadgePage;
