import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Flame,
  Lock,
  MapPin,
  Pin,
  Share2,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import '../styles/tokens.css';
import '../styles/mystudy.css';
import api from '../../core/api/client';
import { formatShortDate } from '../data/dateUtils';
import { exportProfileCardPng, PRESET_AVATARS } from '../data/profile';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Heatmap from '../components/ui/Heatmap';
import Sheet from '../components/ui/Sheet';
import { ProgressRing } from '../components/ui/ProgressRing';
import { TelegramEmoji } from '../components/ui/TelegramEmoji';
import { MemojiAvatar } from '../components/ui/MemojiAvatar';
import { BadgeArt, MonthlyBadgeArt } from '../components/ui/BadgeArt';
import { ShareBadgeSheet } from '../components/ui/ShareBadgeSheet';
import mystudyLogo from '../assets/mystudy-logo.svg';

function setMeta(attr, name, content) {
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Polished Apple-style read-only public profile page (/u/:username).
 * Imports MyStudy tokens directly so CSS variables & heatmap always render crisply.
 */
export function PublicProfilePage() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState(null);
  const [shareBadge, setShareBadge] = useState(null);

  useEffect(() => {
    let active = true;
    setError(false);
    setData(null);
    api
      .get(`/mystudy/public/${encodeURIComponent(username || '')}`)
      .then(({ data: payload }) => {
        if (!active) return;
        setData(payload);
        const name = payload.displayName || payload.username;
        const streak = payload.stats?.currentStreak || 0;
        const badgesCount = payload.stats?.badgesEarned || 0;
        document.title = `${name} (@${payload.username}) on MyStudy`;
        setMeta('name', 'description', `${name}'s study profile on MyStudy: ${streak}-day streak, ${badgesCount} badges earned.`);
        setMeta('property', 'og:title', `${name} (@${payload.username}) on MyStudy`);
        setMeta('property', 'og:description', `${streak}-day streak · ${badgesCount} badges earned · Built on HttpTechNex MyStudy`);
        setMeta('name', 'robots', payload.allowIndexing ? 'index,follow' : 'noindex,nofollow');
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [username]);

  const themeAttr = data?.theme === 'light' || data?.theme === 'dark' ? data.theme : undefined;
  const stats = data?.stats || {};
  const earnedBadges = useMemo(() => data?.earnedBadges || [], [data?.earnedBadges]);
  const monthlyBadges = useMemo(() => data?.monthlyBadges || [], [data?.monthlyBadges]);
  const pinnedIds = useMemo(() => data?.pinnedBadgeIds || [], [data?.pinnedBadgeIds]);

  const sortedBadges = useMemo(() => {
    return [...earnedBadges].sort((a, b) => {
      const ap = pinnedIds.includes(a.id) ? 1 : 0;
      const bp = pinnedIds.includes(b.id) ? 1 : 0;
      if (ap !== bp) return bp - ap;
      return String(b.unlockedAt || '').localeCompare(String(a.unlockedAt || ''));
    });
  }, [earnedBadges, pinnedIds]);

  const totalHours = ((stats.totalMinutes || 0) / 60).toFixed(1);
  const currentUrl = typeof window !== 'undefined' ? window.location.href : `https://httptechnex.online/u/${username}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadCard = () => {
    if (!data) return;
    exportProfileCardPng({
      displayName: data.displayName || data.username,
      username: data.username,
      bio: data.bio || '',
      streak: stats.currentStreak || 0,
      longestStreak: stats.longestStreak || 0,
      totalHours,
      unlockedBadges: stats.badgesEarned || earnedBadges.length,
      totalBadges: Math.max(earnedBadges.length, 20),
      topicsCompleted: stats.topicsCompleted || 0,
    });
  };

  // Error / Private state
  if (error) {
    return (
      <div className="ms-scope min-h-screen flex items-center justify-center p-6">
        <Card className="max-w-md w-full p-10 text-center space-y-4">
          <div
            className="ms-squircle w-16 h-16 mx-auto"
            style={{ background: 'var(--fill)', color: 'var(--text-secondary)' }}
          >
            <Lock size={26} />
          </div>
          <h1 className="text-[24px] font-bold">Profile Not Available</h1>
          <p className="text-[14px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            This profile is private or does not exist. Want to track your own courses, streaks, and badges?
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <Link to="/">
              <Button variant="secondary">HttpTechNex</Button>
            </Link>
            <Link to="/mystudy">
              <Button>Open MyStudy</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // Instant skeleton loader (never blank!)
  if (!data) {
    return (
      <div className="ms-scope min-h-screen px-4 sm:px-6 py-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="h-56 rounded-[28px] ms-skeleton" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-24 rounded-[20px] ms-skeleton" />
            ))}
          </div>
          <div className="h-56 rounded-[22px] ms-skeleton" />
          <div className="h-52 rounded-[22px] ms-skeleton" />
        </div>
      </div>
    );
  }

  const preset = PRESET_AVATARS.find((p) => p.id === data.avatarPreset) || PRESET_AVATARS[0];
  const links = data.links || {};
  const hasLinks = Boolean(links.github || links.linkedin || links.portfolio);

  const statTiles = [
    { label: 'Current Streak', value: `${stats.currentStreak || 0}d`, icon: Flame, color: 'var(--orange)' },
    { label: 'Longest Streak', value: `${stats.longestStreak || 0}d`, icon: Trophy, color: 'var(--purple)' },
    { label: 'Total Hours', value: `${totalHours}h`, icon: Clock, color: 'var(--blue)' },
    { label: 'Topics Done', value: `${stats.topicsCompleted || 0}`, icon: Target, color: 'var(--green)' },
    { label: 'Courses Done', value: `${stats.coursesCompleted || 0}`, icon: BookOpen, color: 'var(--teal)' },
    { label: 'Badges Earned', value: `${stats.badgesEarned || 0}`, icon: Award, color: 'var(--pink)' },
  ];

  return (
    <div className="ms-scope min-h-screen flex flex-col" data-ms-theme={themeAttr}>
      {/* Sticky Minimal Top Navigation */}
      <header
        className="sticky top-0 z-30 ms-glass px-4 sm:px-6 h-14 flex items-center justify-between"
        style={{ borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}
      >
        <Link to="/mystudy" className="flex items-center gap-2.5">
          <img
            src={mystudyLogo}
            alt="MyStudy"
            className="w-7 h-7 rounded-[8px] object-contain"
          />
          <span className="text-[15px] font-bold tracking-tight">MyStudy</span>
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleCopyLink}>
            <Copy size={13} /> {copiedLink ? 'Copied!' : 'Share'}
          </Button>
          <Link to="/mystudy">
            <Button size="sm">
              Start Your Streak <ArrowRight size={13} />
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        {/* 1. Full-Width Hero Header */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
          className="relative overflow-hidden rounded-[28px] p-6 sm:p-9"
          style={{
            background:
              'linear-gradient(135deg, color-mix(in srgb, var(--blue) 22%, var(--bg-elevated)) 0%, color-mix(in srgb, var(--indigo) 18%, var(--bg-elevated)) 55%, color-mix(in srgb, var(--purple) 14%, var(--bg-elevated)) 100%)',
            border: '1px solid var(--glass-border)',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {/* Ambient glow orb */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-35 blur-3xl"
            style={{ background: 'var(--blue)' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full opacity-25 blur-3xl"
            style={{ background: 'var(--purple)' }}
          />

          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
              {data.publicFields?.avatar && (
                <div
                  className="rounded-[26px] p-1 shrink-0 self-start"
                  style={{
                    background: 'linear-gradient(135deg, var(--blue), var(--purple))',
                    boxShadow: '0 10px 28px color-mix(in srgb, var(--blue) 35%, transparent)',
                  }}
                >
                  {data.avatarType === 'upload' && data.avatarDataUrl ? (
                    <img
                      src={data.avatarDataUrl}
                      alt={data.displayName || data.username}
                      className="w-24 h-24 rounded-[22px] object-cover"
                    />
                  ) : preset.kind === 'memoji' ? (
                    <MemojiAvatar id={preset.id} size={96} className="rounded-[22px]" />
                  ) : (
                    <div className="ms-squircle w-24 h-24" style={{ background: preset.bg }}>
                      <TelegramEmoji char={preset.emoji} size={54} animated interactive={false} />
                    </div>
                  )}
                </div>
              )}

              <div className="min-w-0 space-y-2">
                <div>
                  {data.publicFields?.name && (
                    <h1 className="text-[30px] sm:text-[38px] font-bold tracking-tight leading-tight truncate">
                      {data.displayName || data.username}
                    </h1>
                  )}
                  <p className="text-[15px] font-semibold" style={{ color: 'var(--blue)' }}>
                    @{data.username}
                  </p>
                </div>

                {data.publicFields?.bio && data.bio && (
                  <p className="text-[15px] max-w-xl leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {data.bio}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                  {data.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={14} /> {data.location}
                    </span>
                  )}
                  {data.joinedAt && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={14} /> Member since {formatShortDate(String(data.joinedAt).slice(0, 10))}
                    </span>
                  )}
                </div>

                {hasLinks && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {Object.entries(links).map(([k, v]) =>
                      v ? (
                        <a
                          key={k}
                          href={v}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[12px] font-semibold capitalize ms-glass hover:opacity-85 transition-opacity"
                          style={{ color: 'var(--text)' }}
                        >
                          {k} <ExternalLink size={11} />
                        </a>
                      ) : null
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
              <Button size="sm" onClick={handleDownloadCard}>
                <Download size={14} /> Download Card
              </Button>
              <Button variant="secondary" size="sm" onClick={handleCopyLink}>
                <Share2 size={14} /> {copiedLink ? 'Link Copied' : 'Share Profile'}
              </Button>
            </div>
          </div>
        </motion.section>

        {/* 2. Stats Strip (6 glass tiles) */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {statTiles.map((s, idx) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.28 }}
              >
                <Card className="p-4 h-full flex flex-col justify-between gap-2">
                  <div
                    className="w-8 h-8 rounded-[10px] flex items-center justify-center"
                    style={{ background: `color-mix(in srgb, ${s.color} 16%, transparent)`, color: s.color }}
                  >
                    <Icon size={16} />
                  </div>
                  <div>
                    <p className="text-[22px] font-bold ms-tabular leading-tight">{s.value}</p>
                    <p className="text-[11px] font-medium" style={{ color: 'var(--text-tertiary)' }}>
                      {s.label}
                    </p>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </section>

        {/* 3. Badges Section (Headline + Monthly Shelf) */}
        {data.publicFields?.badges && (
          <Card className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Trophy size={20} style={{ color: 'var(--orange)' }} />
                <h2 className="text-[20px] font-bold">Badges</h2>
              </div>
              <span
                className="text-[12px] font-semibold px-3 py-1 rounded-full ms-tabular"
                style={{ background: 'var(--fill)', color: 'var(--text-secondary)' }}
              >
                {earnedBadges.length + monthlyBadges.length} earned
              </span>
            </div>

            {sortedBadges.length === 0 && monthlyBadges.length === 0 ? (
              <div
                className="rounded-[18px] p-8 text-center space-y-2"
                style={{ background: 'var(--fill)' }}
              >
                <Award size={28} className="mx-auto" style={{ color: 'var(--text-tertiary)' }} />
                <p className="text-[14px] font-semibold">No badges earned yet</p>
                <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                  Check back soon as this scholar hits streak and learning milestones!
                </p>
              </div>
            ) : (
              <>
                {sortedBadges.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {sortedBadges.map((b) => {
                      const isPinned = pinnedIds.includes(b.id);
                      return (
                        <motion.button
                          key={b.id}
                          type="button"
                          whileHover={{ y: -3, scale: 1.02 }}
                          onClick={() => setSelectedBadge(b)}
                          className="relative rounded-[18px] p-3.5 text-center space-y-2 cursor-pointer"
                          style={{
                            background: 'var(--fill)',
                            boxShadow: isPinned ? '0 0 0 2px var(--orange)' : 'none',
                          }}
                        >
                          {isPinned && (
                            <span
                              className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                              style={{ background: 'var(--orange)', color: '#fff' }}
                              title="Pinned badge"
                            >
                              <Pin size={10} />
                            </span>
                          )}
                          <div className="mx-auto flex justify-center">
                            <BadgeArt id={b.id} tier={b.tier} size={58} unlocked label={b.title} />
                          </div>
                          <p className="text-[12px] font-semibold truncate">{b.title}</p>
                          {b.unlockedAt && (
                            <p className="text-[10px] ms-tabular" style={{ color: 'var(--text-tertiary)' }}>
                              {formatShortDate(String(b.unlockedAt).slice(0, 10))}
                            </p>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                )}

                {monthlyBadges.length > 0 && (
                  <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--separator)' }}>
                    <h3 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
                      Monthly Badges (20+ Active Days)
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                      {monthlyBadges.map((mb) => (
                        <motion.button
                          key={mb.id}
                          type="button"
                          whileHover={{ y: -2 }}
                          onClick={() => setSelectedBadge(mb)}
                          className="rounded-[16px] p-3 text-center space-y-1.5 cursor-pointer"
                          style={{ background: 'var(--fill)' }}
                        >
                          <div className="mx-auto flex justify-center">
                            <MonthlyBadgeArt monthShort={mb.monthShort} year={mb.year} size={56} unlocked />
                          </div>
                          <p className="text-[11px] font-semibold truncate">{mb.title}</p>
                          <p className="text-[10px] ms-tabular" style={{ color: 'var(--text-tertiary)' }}>
                            {mb.daysStudied} days
                          </p>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </Card>
        )}

        {/* 4. Study Activity Heatmap */}
        {data.publicFields?.heatmap && (
          <Card className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[20px] font-bold flex items-center gap-2">
                <Flame size={20} style={{ color: 'var(--orange)' }} />
                <span>Study Activity</span>
              </h2>
              <p className="text-[12px] font-medium ms-tabular" style={{ color: 'var(--text-secondary)' }}>
                {stats.activeDays || 0} active days · Max streak {stats.longestStreak || 0} · Current {stats.currentStreak || 0}
              </p>
            </div>
            <Heatmap
              minutesByDay={data.minutesByDay || {}}
              weeks={36}
              timeZone={data.timeZone || 'Asia/Kolkata'}
            />
          </Card>
        )}

        {/* 5. Courses Progress (2-col desktop, 1-col mobile, sorted by progress) */}
        {data.publicFields?.courses && (
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[20px] font-bold flex items-center gap-2">
                <BookOpen size={20} style={{ color: 'var(--blue)' }} />
                <span>Courses Progress</span>
              </h2>
              <span className="text-[12px] font-medium ms-tabular" style={{ color: 'var(--text-tertiary)' }}>
                {(data.courses || []).length} courses
              </span>
            </div>

            {(data.courses || []).length === 0 ? (
              <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
                No public courses added yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {data.courses.map((c) => {
                  const pct = c.totalTopics ? Math.round((c.doneTopics / c.totalTopics) * 100) : 0;
                  const ringColor = c.color || 'var(--blue)';
                  return (
                    <div
                      key={c.id}
                      className="flex items-center gap-4 p-4 rounded-[18px]"
                      style={{ background: 'var(--fill)' }}
                    >
                      <ProgressRing progress={pct} size={52} strokeWidth={5} color={ringColor}>
                        <span className="text-[11px] font-bold ms-tabular">{pct}%</span>
                      </ProgressRing>
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          {c.emoji && <TelegramEmoji char={c.emoji} size={16} animated={false} interactive={false} />}
                          <p className="text-[15px] font-semibold truncate">{c.title}</p>
                        </div>
                        <div className="flex items-center justify-between text-[12px] ms-tabular" style={{ color: 'var(--text-secondary)' }}>
                          <span>{c.doneTopics}/{c.totalTopics} lessons</span>
                          <span className="font-semibold" style={{ color: ringColor }}>{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: 'var(--bg-elevated)' }}>
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%`, background: ringColor }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        )}

        {/* 6. Recent Achievements Timeline */}
        {(data.recentActivity || []).length > 0 && (
          <Card className="p-6 space-y-3">
            <h2 className="text-[18px] font-bold flex items-center gap-2">
              <Sparkles size={18} style={{ color: 'var(--purple)' }} />
              <span>Recent Achievements</span>
            </h2>
            <ul className="space-y-2">
              {data.recentActivity.map((ev) => (
                <li
                  key={ev.id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-[14px]"
                  style={{ background: 'var(--fill)' }}
                >
                  <span className="text-[13px] font-medium truncate">{ev.label}</span>
                  {ev.date && (
                    <span className="text-[11px] ms-tabular shrink-0" style={{ color: 'var(--text-tertiary)' }}>
                      {formatShortDate(String(ev.date).slice(0, 10))}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </main>

      {/* 7. Footer */}
      <footer
        className="px-4 sm:px-6 py-8 mt-8"
        style={{ borderTop: '1px solid var(--separator)' }}
      >
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
          <div className="flex items-center gap-2.5">
            <img src={mystudyLogo} alt="MyStudy" className="w-6 h-6 rounded-[7px]" />
            <span>
              Built with <strong>MyStudy</strong> on HttpTechNex
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1 text-[12px]" style={{ color: 'var(--text-tertiary)' }}>
              <ShieldCheck size={13} /> Only owner-approved fields are shown
            </span>
            <Link to="/mystudy" className="font-semibold" style={{ color: 'var(--blue)' }}>
              Build your own →
            </Link>
          </div>
        </div>
      </footer>

      {/* Badge Detail Sheet */}
      <Sheet
        isOpen={Boolean(selectedBadge)}
        onClose={() => setSelectedBadge(null)}
        title={selectedBadge?.title || ''}
        subtitle={selectedBadge ? `${selectedBadge.category || 'Monthly'} · ${(selectedBadge.tier || 'special').toUpperCase()}` : ''}
      >
        {selectedBadge && (
          <div className="space-y-4 text-center py-2">
            <div className="mx-auto flex justify-center">
              {selectedBadge.isMonthly ? (
                <MonthlyBadgeArt monthShort={selectedBadge.monthShort} year={selectedBadge.year} size={108} unlocked />
              ) : (
                <BadgeArt id={selectedBadge.id} tier={selectedBadge.tier} size={108} unlocked label={selectedBadge.title} />
              )}
            </div>
            <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
              {selectedBadge.desc}
            </p>
            {selectedBadge.unlockedAt && (
              <p className="text-[13px] font-semibold ms-tabular">
                Earned on {formatShortDate(String(selectedBadge.unlockedAt).slice(0, 10))}
              </p>
            )}
            <div className="flex justify-center gap-2 pt-2">
              <Button variant="secondary" onClick={() => setSelectedBadge(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  const b = selectedBadge;
                  setSelectedBadge(null);
                  setShareBadge({
                    ...b,
                    dateLabel: b.unlockedAt ? formatShortDate(String(b.unlockedAt).slice(0, 10)) : '',
                  });
                }}
              >
                <Share2 size={14} /> Share Badge
              </Button>
            </div>
          </div>
        )}
      </Sheet>

      {/* Social Share Image Sheet */}
      <ShareBadgeSheet
        isOpen={Boolean(shareBadge)}
        onClose={() => setShareBadge(null)}
        badge={shareBadge}
        ownerName={data.displayName || data.username}
        shareUrl={
          shareBadge && typeof window !== 'undefined'
            ? `${window.location.origin}/b/${data.username}--${shareBadge.id}`
            : currentUrl
        }
      />
    </div>
  );
}

export default PublicProfilePage;
