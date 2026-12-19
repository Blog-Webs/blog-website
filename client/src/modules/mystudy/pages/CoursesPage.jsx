import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Plus, Trash2 } from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { COURSE_COLORS, COURSE_EMOJIS } from '../data/defaults';
import { formatShortDate } from '../data/dateUtils';
import { listItemVariants } from '../config/motion';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Sheet from '../components/ui/Sheet';
import { ProgressRing } from '../components/ui/ProgressRing';
import { useToast } from '../components/ui/Toast';

export function CoursesPage() {
  const { state, addCourse, deleteCourse } = useMyStudy();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState(COURSE_EMOJIS[0]);
  const [color, setColor] = useState(COURSE_COLORS[0].value);
  const [targetDate, setTargetDate] = useState('');

  if (!state) return null;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const created = addCourse({ title, emoji, color, targetDate });
    setTitle('');
    setTargetDate('');
    setSheetOpen(false);
    showToast({ type: 'success', message: `Created "${created.title}"` });
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight leading-tight">Courses</h1>
          <p className="text-[15px] mt-1" style={{ color: 'var(--text-secondary)' }}>
            Organize your YouTube playlists, lectures, and notes by subject.
          </p>
        </div>
        <Button onClick={() => setSheetOpen(true)}>
          <Plus size={18} />
          <span>New Course</span>
        </Button>
      </div>

      {state.courses.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-[17px] font-medium mb-2">No courses yet.</p>
          <p className="text-[14px] mb-5" style={{ color: 'var(--text-secondary)' }}>
            Create your first course to start organizing lessons and tracking progress.
          </p>
          <Button onClick={() => setSheetOpen(true)}>
            <Plus size={16} /> Create Course
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {state.courses.map((course, idx) => {
            const topics = state.topics.filter((t) => t.courseId === course.id);
            const done = topics.filter((t) => t.status === 'done').length;
            const pct = topics.length ? Math.round((done / topics.length) * 100) : 0;

            return (
              <motion.div
                key={course.id}
                variants={listItemVariants}
                initial="hidden"
                animate="visible"
                custom={idx}
              >
                <Card
                  interactive
                  tintColor={course.color}
                  onClick={() => navigate(`/mystudy/course/${course.id}`)}
                  className="p-6 h-full flex flex-col justify-between gap-6 relative group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="ms-squircle w-14 h-14 text-[26px]"
                      style={{
                        background: `color-mix(in srgb, ${course.color} 18%, transparent)`,
                      }}
                    >
                      {course.emoji}
                    </div>

                    <ProgressRing progress={pct} size={52} strokeWidth={5} color={course.color}>
                      <span className="text-[12px] font-bold">{pct}%</span>
                    </ProgressRing>
                  </div>

                  <div>
                    <h2 className="text-[20px] font-semibold leading-snug mb-1">
                      {course.title}
                    </h2>
                    <p className="text-[14px] ms-tabular" style={{ color: 'var(--text-secondary)' }}>
                      {done} of {topics.length} lessons completed
                    </p>
                    {course.targetDate && (
                      <p className="text-[12px] mt-2" style={{ color: 'var(--text-tertiary)' }}>
                        Target: {formatShortDate(course.targetDate)}
                      </p>
                    )}
                  </div>

                  {/* Subtle progress bar */}
                  <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--fill)' }}>
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: pct / 100 }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        transformOrigin: 'left',
                        background: course.color,
                      }}
                      className="h-full w-full rounded-full"
                    />
                  </div>

                  <button
                    type="button"
                    aria-label={`Delete course ${course.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteCourse(course.id);
                      showToast({ type: 'info', message: `Deleted "${course.title}"` });
                    }}
                    className="absolute top-4 right-16 opacity-0 group-hover:opacity-100 w-8 h-8 rounded-full flex items-center justify-center transition-opacity cursor-pointer"
                    style={{ background: 'var(--fill)', color: 'var(--red)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Create Course Bottom Sheet */}
      <Sheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="New Course"
        subtitle="Pick a name, emoji, accent color, and optional target date."
      >
        <form onSubmit={handleCreate} className="space-y-5">
          <div>
            <label className="block text-[13px] font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
              Course Title
            </label>
            <input
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. System Design, Networking, React"
              className="ms-input"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
              Icon Emoji
            </label>
            <div className="flex flex-wrap gap-2">
              {COURSE_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmoji(em)}
                  className="ms-squircle w-11 h-11 text-[20px] cursor-pointer transition-transform hover:scale-105"
                  style={{
                    background: emoji === em ? `color-mix(in srgb, ${color} 22%, var(--fill))` : 'var(--fill)',
                    boxShadow: emoji === em ? `0 0 0 2px ${color}` : 'none',
                  }}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
              Accent Color
            </label>
            <div className="flex flex-wrap gap-3">
              {COURSE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={c.name}
                  onClick={() => setColor(c.value)}
                  className="w-9 h-9 rounded-full cursor-pointer transition-transform hover:scale-110"
                  style={{
                    background: c.value,
                    boxShadow: color === c.value ? '0 0 0 3px var(--bg-elevated), 0 0 0 5px var(--text)' : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
              Target Date (optional)
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="ms-input"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setSheetOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Course</Button>
          </div>
        </form>
      </Sheet>
    </div>
  );
}

export default CoursesPage;
