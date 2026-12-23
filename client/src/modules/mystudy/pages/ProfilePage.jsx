import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  Flame,
  Globe,
  Lock,
  MapPin,
  Pencil,
  Pin,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { formatShortDate } from '../data/dateUtils';
import {
  AVATAR_CATEGORIES,
  compressAvatarFile,
  DEFAULT_PROFILE,
  exportProfileCardPng,
  getBadgeTier,
  PRESET_AVATARS,
  validateUrl,
  validateUsername,
} from '../data/profile';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Sheet from '../components/ui/Sheet';
import Toggle from '../components/ui/Toggle';
import Heatmap from '../components/ui/Heatmap';
import { ProgressRing } from '../components/ui/ProgressRing';
import { TelegramEmoji } from '../components/ui/TelegramEmoji';
import { BadgeArt } from '../components/ui/BadgeArt';
import { MemojiAvatar } from '../components/ui/MemojiAvatar';
import { useToast } from '../components/ui/Toast';

export function ProfilePage() {
  const { state, stats, user, updateProfile } = useMyStudy();
  const { showToast } = useToast();
  const fileRef = useRef(null);

  const [badgeCategory, setBadgeCategory] = useState('All');
  const [avatarCategory, setAvatarCategory] = useState('All');
  const [selectedBadge, setSelectedBadge] = useState(null);
  const [editOpen, setEditOpen] = useState(false);

  // Edit form draft
  const [draft, setDraft] = useState(DEFAULT_PROFILE);
  const [usernameErr, setUsernameErr] = useState('');
  const [linkErr, setLinkErr] = useState('');

  const profile = useMemo(
    () => ({
      ...DEFAULT_PROFILE,
      ...(state?.profile || {}),
      displayName: state?.profile?.displayName || user?.name || 'Scholar',
      links: { ...DEFAULT_PROFILE.links, ...(state?.profile?.links || {}) },
      publicFields: { ...DEFAULT_PROFILE.publicFields, ...(state?.profile?.publicFields || {}) },
    }),
    [state?.profile, user?.name]
  );

  const badges = useMemo(() => stats?.badges || [], [stats?.badges]);
  const unlockedBadges = useMemo(() => badges.filter((b) => b.unlocked), [badges]);
  const latestBadge = unlockedBadges[unlockedBadges.length - 1] || null;
  const pinnedIds = useMemo(
    () => (profile.pinnedBadgeIds || []).slice(0, 3),
    [profile.pinnedBadgeIds]
  );
  const pinnedBadges = useMemo(
    () => pinnedIds.map((id) => badges.find((b) => b.id === id)).filter(Boolean),
    [pinnedIds, badges]
  );

  const categories = useMemo(() => {
    const set = new Set(unlockedBadges.map((b) => b.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [unlockedBadges]);

  const filteredBadges = useMemo(() => {
    return unlockedBadges
      .filter((b) => badgeCategory === 'All' || b.category === badgeCategory)
      .sort((a, b) => (b.unlockedAt || '').localeCompare(a.unlockedAt || ''));
  }, [unlockedBadges, badgeCategory]);

  // Recent activity timeline from earned badges & done topics
  const timeline = useMemo(() => {
    const items = [];
    for (const b of unlockedBadges) {
      items.push({
        id: `badge-${b.id}`,
        label: `Earned badge "${b.title}"`,
        date: b.unlockedAt || '',
        emoji: b.emoji,
      });
    }
    for (const t of (state?.topics || []).filter((x) => x.status === 'done').slice(-5)) {
      items.push({
        id: `topic-${t.id}`,
        label: `Completed "${t.name}"`,
        date: t.updatedAt || '',
        emoji: '✅',
      });
    }
    return items
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 6);
  }, [unlockedBadges, state?.topics]);

  const activeDaysCount = useMemo(
    () => Object.values(stats?.minutesByDay || {}).filter((m) => m > 0).length,
    [stats?.minutesByDay]
  );

  const completedCourses = useMemo(
    () =>
      (state?.courses || []).filter((c) => {
        const ct = (state?.topics || []).filter((t) => t.courseId === c.id);
        return ct.length > 0 && ct.every((t) => t.status === 'done');
      }).length,
    [state?.courses, state?.topics]
  );

  if (!state || !stats) return null;

  const presetObj = PRESET_AVATARS.find((p) => p.id === profile.avatarPreset) || PRESET_AVATARS[0];
  const publicUrl =
    profile.isPublic && profile.username
      ? `${window.location.origin}/u/${profile.username}`
      : '';

  const openEdit = () => {
    setDraft(profile);
    setUsernameErr('');
    setLinkErr('');
    setEditOpen(true);
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressAvatarFile(file, 256);
      setDraft((d) => ({ ...d, avatarType: 'upload', avatarDataUrl: dataUrl }));
      showToast({ type: 'success', message: 'Avatar ready!' });
    } catch (err) {
      showToast({ type: 'error', message: err.message });
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const uCheck = validateUsername(draft.username);
    if (!uCheck.ok) {
      setUsernameErr(uCheck.error);
      return;
    }
    for (const key of ['github', 'linkedin', 'portfolio']) {
      const check = validateUrl(draft.links?.[key] || '');
      if (!check.ok) {
        setLinkErr(`${key}: ${check.error}`);
        return;
      }
    }
    if (draft.isPublic && !uCheck.value) {
      setUsernameErr('Choose a username before making your profile public.');
      return;
    }
    updateProfile({
      ...draft,
      username: uCheck.value,
      displayName: (draft.displayName || '').trim() || user?.name || 'Scholar',
      bio: (draft.bio || '').slice(0, 160),
    });
    setEditOpen(false);
    showToast({ type: 'success', message: 'Profile saved!' });
  };

  const handleTogglePin = (badgeId) => {
    const exists = pinnedIds.includes(badgeId);
    const next = exists
      ? pinnedIds.filter((id) => id !== badgeId)
      : [...pinnedIds, badgeId].slice(0, 3);
    updateProfile({ pinnedBadgeIds: next });
    showToast({
      type: 'success',
      message: exists ? 'Badge unpinned' : pinnedIds.length >= 3 ? 'Replaced pin (max 3)' : 'Badge pinned to profile!',
    });
  };

  const handleCopyShareLink = async () => {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      showToast({ type: 'success', message: 'Public profile link copied!' });
    } catch {
      showToast({ type: 'info', message: publicUrl });
    }
  };

  const handleDownloadCard = () => {
    exportProfileCardPng({
      displayName: profile.displayName,
      username: profile.username,
      bio: profile.bio,
      streak: stats.currentStreak,
      longestStreak: stats.longestStreak,
      totalHours: ((stats.totalMinutes || 0) / 60).toFixed(1),
      unlockedBadges: unlockedBadges.length,
      totalBadges: badges.length,
      topicsCompleted: stats.topicsCompleted || 0,
    });
    showToast({ type: 'success', message: 'Profile card PNG downloaded!' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight">Profile</h1>
          <p className="text-[15px] mt-1" style={{ color: 'var(--text-secondary)' }}>
            Your badges, streaks, study heatmap, and progress in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleDownloadCard}>
            <Download size={14} /> Download Card
          </Button>
          {publicUrl && (
            <Button variant="secondary" size="sm" onClick={handleCopyShareLink}>
              <Copy size={14} /> Share Link
            </Button>
          )}
          <Button size="sm" onClick={openEdit}>
            <Pencil size={14} /> Edit Profile
          </Button>
        </div>
      </div>

      {/* LeetCode-style Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ── Left Column: Identity Card ───────────────────────────────── */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          <Card className="p-6 space-y-5">
            <div className="flex items-center gap-4">
              {profile.avatarType === 'upload' && profile.avatarDataUrl ? (
                <img
                  src={profile.avatarDataUrl}
                  alt={profile.displayName}
                  className="w-20 h-20 rounded-[22px] object-cover shrink-0"
                  style={{ boxShadow: 'var(--shadow-md)' }}
                />
              ) : presetObj.kind === 'memoji' ? (
                <MemojiAvatar
                  id={presetObj.id}
                  size={80}
                  className="rounded-[22px] shadow-md"
                />
              ) : (
                <div
                  className="ms-squircle w-20 h-20 shrink-0"
                  style={{ background: presetObj.bg, boxShadow: 'var(--shadow-md)' }}
                >
                  <TelegramEmoji char={presetObj.emoji} size={46} animated interactive={false} />
                </div>
              )}

              <div className="min-w-0">
                <h2 className="text-[22px] font-bold truncate leading-tight">
                  {profile.displayName}
                </h2>
                {profile.username && (
                  <p className="text-[13px] font-medium truncate" style={{ color: 'var(--blue)' }}>
                    @{profile.username}
                  </p>
                )}
                <span
                  className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    background: profile.isPublic ? 'rgba(52,199,89,0.14)' : 'var(--fill)',
                    color: profile.isPublic ? 'var(--green)' : 'var(--text-secondary)',
                  }}
                >
                  {profile.isPublic ? <Globe size={11} /> : <Lock size={11} />}
                  {profile.isPublic ? 'Public Profile' : 'Private Profile'}
                </span>
              </div>
            </div>

            {profile.bio && (
              <p className="text-[14px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {profile.bio}
              </p>
            )}

            <div className="space-y-1.5 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              {profile.location && (
                <p className="flex items-center gap-2">
                  <MapPin size={14} /> {profile.location}
                </p>
              )}
              <p className="flex items-center gap-2">
                <Calendar size={14} />
                Member since {profile.joinedAt ? formatShortDate(profile.joinedAt.slice(0, 10)) : 'Today'}
              </p>
            </div>

            {/* Social Links */}
            {(profile.links?.github || profile.links?.linkedin || profile.links?.portfolio) && (
              <div className="flex flex-wrap gap-2 pt-1">
                {Object.entries(profile.links).map(([k, v]) =>
                  v ? (
                    <a
                      key={k}
                      href={v}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-medium capitalize"
                      style={{ background: 'var(--fill)', color: 'var(--text)' }}
                    >
                      {k} <ExternalLink size={11} />
                    </a>
                  ) : null
                )}
              </div>
            )}

            {/* Pinned Badges Strip */}
            {pinnedBadges.length > 0 && (
              <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--separator)' }}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
                  Pinned Badges
                </p>
                <div className="flex flex-wrap gap-2">
                  {pinnedBadges.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBadge(b)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-medium cursor-pointer"
                      style={{ background: 'var(--fill)', color: 'var(--text)' }}
                    >
                      <TelegramEmoji char={b.emoji} size={16} animated={b.unlocked} interactive={false} />
                      <span>{b.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-2.5 pt-3 border-t" style={{ borderColor: 'var(--separator)' }}>
              {[
                { label: 'Streak', value: `${stats.currentStreak}d`, color: 'var(--orange)' },
                { label: 'Max Streak', value: `${stats.longestStreak}d`, color: 'var(--green)' },
                { label: 'Study Time', value: `${((stats.totalMinutes || 0) / 60).toFixed(1)}h`, color: 'var(--blue)' },
                { label: 'Lessons', value: stats.topicsCompleted || 0, color: 'var(--purple)' },
                { label: 'Courses Done', value: completedCourses, color: 'var(--teal)' },
                { label: 'Reviews', value: (state.reviews || []).length, color: 'var(--pink)' },
              ].map((s) => (
                <div key={s.label} className="rounded-[14px] p-3" style={{ background: 'var(--fill)' }}>
                  <p className="text-[18px] font-bold ms-tabular" style={{ color: s.color }}>
                    {s.value}
                  </p>
                  <p className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Course Skills Chips */}
            {state.courses.length > 0 && (
              <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--separator)' }}>
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
                  Learning Tracks
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {state.courses.map((c) => (
                    <span
                      key={c.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-medium"
                      style={{
                        background: `color-mix(in srgb, ${c.color} 16%, transparent)`,
                        color: c.color,
                      }}
                    >
                      <TelegramEmoji char={c.emoji} size={14} animated={false} interactive={false} />
                      {c.title}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* ── Right Column: Badges, Heatmap, Progress, Timeline ────────── */}
        <div className="lg:col-span-8 space-y-5">
          {/* Headline Badges Card */}
          <Card className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
                  Badges
                </p>
                <p className="text-[30px] font-bold ms-tabular leading-tight">
                  {unlockedBadges.length}{' '}
                  <span className="text-[16px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                    / {badges.length}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                {latestBadge && (
                  <div
                    className="hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-[16px]"
                    style={{ background: 'var(--fill)' }}
                  >
                    <BadgeArt
                      id={latestBadge.id}
                      rarity={latestBadge.rarity}
                      size={38}
                      unlocked={latestBadge.unlocked}
                      label={latestBadge.title}
                    />
                    <div>
                      <p className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
                        Most Recent
                      </p>
                      <p className="text-[13px] font-semibold">{latestBadge.title}</p>
                    </div>
                  </div>
                )}
                <Link
                  to="/mystudy/badges"
                  className="inline-flex items-center gap-1 text-[13px] font-semibold"
                  style={{ color: 'var(--blue)' }}
                >
                  View all <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            {unlockedBadges.length > 0 && categories.length > 2 && (
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setBadgeCategory(cat)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer"
                    style={{
                      background: badgeCategory === cat ? 'var(--text)' : 'var(--fill)',
                      color: badgeCategory === cat ? 'var(--bg-elevated)' : 'var(--text-secondary)',
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {unlockedBadges.length === 0 ? (
              <div
                className="rounded-[18px] p-6 text-center space-y-2.5"
                style={{ background: 'var(--fill)' }}
              >
                <Award size={28} className="mx-auto" style={{ color: 'var(--text-tertiary)' }} />
                <p className="text-[14px] font-semibold">No badges earned yet</p>
                <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                  Keep studying to unlock your first badge. You can view all available badges on the Badges page.
                </p>
                <Link
                  to="/mystudy/badges"
                  className="inline-flex items-center gap-1 text-[13px] font-semibold pt-1"
                  style={{ color: 'var(--blue)' }}
                >
                  Browse all badges <ArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {filteredBadges.map((b) => {
                  const tier = getBadgeTier(b.rarity);
                  const pinned = pinnedIds.includes(b.id);
                  return (
                    <motion.button
                      key={b.id}
                      type="button"
                      whileHover={{ y: -2 }}
                      onClick={() => setSelectedBadge(b)}
                      className="rounded-[18px] p-3.5 text-center space-y-2 cursor-pointer transition-shadow"
                      style={{
                        background: 'var(--fill)',
                        boxShadow: pinned ? `0 0 0 2px ${tier.color}` : 'none',
                      }}
                    >
                      <div className="mx-auto flex justify-center">
                        <BadgeArt
                          id={b.id}
                          rarity={b.rarity}
                          size={52}
                          unlocked
                          label={b.title}
                        />
                      </div>
                      <p className="text-[12px] font-semibold truncate">{b.title}</p>
                      <p className="text-[10px] font-semibold uppercase" style={{ color: tier.color }}>
                        {tier.label}
                      </p>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Activity Heatmap Card */}
          <Card className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[18px] font-semibold flex items-center gap-2">
                <Flame size={18} style={{ color: 'var(--orange)' }} />
                <span>Activity</span>
              </h2>
              <p className="text-[12px] ms-tabular" style={{ color: 'var(--text-secondary)' }}>
                {activeDaysCount} active days · Max streak {stats.longestStreak} · Current {stats.currentStreak}
              </p>
            </div>
            <Heatmap
              minutesByDay={stats.minutesByDay}
              weeks={32}
              timeZone={state.settings.timezone}
            />
          </Card>

          {/* Course Progress Card */}
          <Card className="p-6 space-y-4">
            <h2 className="text-[18px] font-semibold">Course Progress</h2>
            {state.courses.length === 0 ? (
              <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
                No courses added yet. Create a course to track progress here.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {state.courses.map((c) => {
                  const ct = state.topics.filter((t) => t.courseId === c.id);
                  const done = ct.filter((t) => t.status === 'done').length;
                  const pct = ct.length ? Math.round((done / ct.length) * 100) : 0;
                  return (
                    <Link
                      key={c.id}
                      to={`/mystudy/course/${c.id}`}
                      className="flex items-center gap-3.5 p-3.5 rounded-[16px]"
                      style={{ background: 'var(--fill)' }}
                    >
                      <ProgressRing progress={pct} size={46} strokeWidth={4.5} color={c.color}>
                        <span className="text-[11px] font-bold">{pct}%</span>
                      </ProgressRing>
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold truncate">{c.title}</p>
                        <p className="text-[12px] ms-tabular" style={{ color: 'var(--text-secondary)' }}>
                          {done}/{ct.length} lessons
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Recent Activity Timeline */}
          <Card className="p-6 space-y-3">
            <h2 className="text-[18px] font-semibold flex items-center gap-2">
              <Sparkles size={17} style={{ color: 'var(--blue)' }} />
              <span>Recent Activity</span>
            </h2>
            {timeline.length === 0 ? (
              <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
                Complete lessons or earn badges to populate your timeline.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {timeline.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[14px]"
                    style={{ background: 'var(--fill)' }}
                  >
                    <span className="inline-flex items-center gap-2 text-[13px] font-medium truncate">
                      <TelegramEmoji char={item.emoji} size={18} animated={false} interactive={false} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.date && (
                      <span className="text-[11px] ms-tabular shrink-0" style={{ color: 'var(--text-tertiary)' }}>
                        {formatShortDate(item.date.slice(0, 10))}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {/* Badge Detail Sheet */}
      <Sheet
        isOpen={Boolean(selectedBadge)}
        onClose={() => setSelectedBadge(null)}
        title={selectedBadge?.title || ''}
        subtitle={selectedBadge ? `${selectedBadge.category} · ${getBadgeTier(selectedBadge.rarity).label} Tier` : ''}
      >
        {selectedBadge && (
          <div className="space-y-4 text-center py-2">
            <div className="mx-auto flex justify-center">
              <BadgeArt
                id={selectedBadge.id}
                rarity={selectedBadge.rarity}
                size={96}
                unlocked={selectedBadge.unlocked}
                label={selectedBadge.title}
              />
            </div>
            <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
              {selectedBadge.desc}
            </p>
            <p className="text-[13px] font-semibold ms-tabular">
              {selectedBadge.unlocked
                ? selectedBadge.unlockedAt
                  ? `Earned on ${formatShortDate(selectedBadge.unlockedAt.slice(0, 10))}`
                  : 'Earned!'
                : `${selectedBadge.currentClamped} / ${selectedBadge.target} ${selectedBadge.unit}`}
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <Button variant="secondary" onClick={() => setSelectedBadge(null)}>
                Close
              </Button>
              <Button onClick={() => handleTogglePin(selectedBadge.id)}>
                <Pin size={14} />
                {pinnedIds.includes(selectedBadge.id) ? 'Unpin' : 'Pin to Profile'}
              </Button>
            </div>
          </div>
        )}
      </Sheet>

      {/* Edit Profile Sheet */}
      <Sheet
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Profile"
        subtitle="Changes sync to your account across devices."
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          {/* Avatar chooser */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Avatar
              </p>
              <div className="flex flex-wrap gap-1">
                {AVATAR_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setAvatarCategory(cat)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors"
                    style={{
                      background: avatarCategory === cat ? 'var(--text)' : 'var(--fill)',
                      color: avatarCategory === cat ? 'var(--bg-elevated)' : 'var(--text-secondary)',
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
              {PRESET_AVATARS.filter((p) => avatarCategory === 'All' || p.category === avatarCategory).map((p) => {
                const active = draft.avatarType === 'preset' && draft.avatarPreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, avatarType: 'preset', avatarPreset: p.id }))}
                    className="group relative flex flex-col items-center gap-1 cursor-pointer"
                    title={p.label}
                  >
                    <div
                      className="rounded-[15px] overflow-hidden transition-transform group-hover:scale-105"
                      style={{
                        width: 48,
                        height: 48,
                        boxShadow: active ? '0 0 0 2.5px var(--blue)' : 'none',
                      }}
                    >
                      {p.kind === 'memoji' ? (
                        <MemojiAvatar id={p.id} size={48} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center" style={{ background: p.bg }}>
                          <TelegramEmoji char={p.emoji} size={26} animated={false} interactive={false} />
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] font-medium truncate max-w-[52px]" style={{ color: active ? 'var(--blue)' : 'var(--text-tertiary)' }}>
                      {p.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="pt-1">
              <Button type="button" size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>
                <Upload size={13} /> Upload Custom Photo
              </Button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                Display Name
              </label>
              <input
                value={draft.displayName}
                onChange={(e) => setDraft((d) => ({ ...d, displayName: e.target.value }))}
                className="ms-input"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                Username
              </label>
              <input
                value={draft.username}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, username: e.target.value.toLowerCase() }));
                  setUsernameErr('');
                }}
                placeholder="tanish_dev"
                className="ms-input"
              />
              {usernameErr && <p className="text-[11px] mt-1" style={{ color: 'var(--red)' }}>{usernameErr}</p>}
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
              Bio ({(draft.bio || '').length}/160)
            </label>
            <textarea
              rows={2}
              maxLength={160}
              value={draft.bio}
              onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))}
              placeholder="Backend engineer learning system design & cloud…"
              className="ms-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                Location
              </label>
              <input
                value={draft.location}
                onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value }))}
                placeholder="Nagpur, India"
                className="ms-input"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                GitHub URL
              </label>
              <input
                value={draft.links?.github || ''}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, links: { ...d.links, github: e.target.value } }));
                  setLinkErr('');
                }}
                placeholder="https://github.com/..."
                className="ms-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                LinkedIn URL
              </label>
              <input
                value={draft.links?.linkedin || ''}
                onChange={(e) => setDraft((d) => ({ ...d, links: { ...d.links, linkedin: e.target.value } }))}
                placeholder="https://linkedin.com/in/..."
                className="ms-input"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                Portfolio URL
              </label>
              <input
                value={draft.links?.portfolio || ''}
                onChange={(e) => setDraft((d) => ({ ...d, links: { ...d.links, portfolio: e.target.value } }))}
                placeholder="https://..."
                className="ms-input"
              />
            </div>
          </div>
          {linkErr && <p className="text-[11px]" style={{ color: 'var(--red)' }}>{linkErr}</p>}

          {/* Privacy Controls */}
          <div className="rounded-[16px] p-4 space-y-3" style={{ background: 'var(--fill)' }}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[13px] font-semibold flex items-center gap-1.5">
                  <Award size={14} /> Make my profile public
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  Enables read-only page at /u/{draft.username || 'username'}
                </p>
              </div>
              <Toggle
                checked={Boolean(draft.isPublic)}
                onChange={(isPublic) => setDraft((d) => ({ ...d, isPublic }))}
                ariaLabel="Make profile public"
              />
            </div>

            {draft.isPublic && (
              <div className="flex flex-wrap gap-2 pt-1">
                {Object.entries(draft.publicFields || {}).map(([field, on]) => (
                  <button
                    key={field}
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        publicFields: { ...d.publicFields, [field]: !on },
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize cursor-pointer"
                    style={{
                      background: on ? 'var(--blue)' : 'var(--bg-elevated)',
                      color: on ? '#fff' : 'var(--text-secondary)',
                    }}
                  >
                    {on && <Check size={11} />}
                    {field}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Profile</Button>
          </div>
        </form>
      </Sheet>
    </div>
  );
}

export default ProfilePage;
