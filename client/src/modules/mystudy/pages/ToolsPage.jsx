import { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Flag,
  FolderGit2,
  Lock,
  Plus,
  Trash2,
  Unlock,
} from 'lucide-react';
import { useMyStudy } from '../context/MyStudyContext';
import { getDomainFavicon, sanitizeUrl } from '../data/exports';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import SegmentedControl from '../components/ui/SegmentedControl';
import { useToast } from '../components/ui/Toast';

export function ToolsPage() {
  const {
    state,
    addSnippet,
    deleteSnippet,
    addResource,
    deleteResource,
    addProject,
    updateProject,
    deleteProject,
    toggleDoubtResolved,
    deleteDoubt,
  } = useMyStudy();
  const { showToast } = useToast();

  const [tab, setTab] = useState('roadmap');
  const [snipTitle, setSnipTitle] = useState('');
  const [snipLang, setSnipLang] = useState('javascript');
  const [snipCode, setSnipCode] = useState('');

  const [resTitle, setResTitle] = useState('');
  const [resUrl, setResUrl] = useState('');
  const [resCourse, setResCourse] = useState('');

  const [projTitle, setProjTitle] = useState('');
  const [projGithub, setProjGithub] = useState('');
  const [projCourse, setProjCourse] = useState('');

  if (!state) return null;

  const handleAddSnippet = (e) => {
    e.preventDefault();
    if (!snipTitle.trim() || !snipCode.trim()) return;
    addSnippet({ title: snipTitle, language: snipLang, code: snipCode });
    setSnipTitle('');
    setSnipCode('');
    showToast({ type: 'success', message: 'Snippet saved!' });
  };

  const handleAddResource = (e) => {
    e.preventDefault();
    const safe = sanitizeUrl(resUrl);
    if (!safe) {
      showToast({ type: 'error', message: 'Enter a valid http(s) URL.' });
      return;
    }
    addResource({
      title: resTitle.trim() || safe,
      url: safe,
      courseId: resCourse,
    });
    setResTitle('');
    setResUrl('');
    showToast({ type: 'success', message: 'Resource saved!' });
  };

  const handleAddProject = (e) => {
    e.preventDefault();
    if (!projTitle.trim()) return;
    addProject({
      title: projTitle,
      githubUrl: sanitizeUrl(projGithub),
      courseId: projCourse,
      status: 'todo',
    });
    setProjTitle('');
    setProjGithub('');
    showToast({ type: 'success', message: 'Project added!' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight">Learning Tools</h1>
          <p className="text-[15px] mt-1" style={{ color: 'var(--text-secondary)' }}>
            Roadmaps, projects, resources, code snippets, and unresolved doubts.
          </p>
        </div>

        <SegmentedControl
          layoutId="ms-tools-tab"
          size="sm"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'roadmap', label: 'Roadmap' },
            { value: 'snippets', label: 'Snippets' },
            { value: 'resources', label: 'Resources' },
            { value: 'projects', label: 'Projects' },
            { value: 'doubts', label: 'Doubts' },
          ]}
        />
      </div>

      {/* Course Roadmap with sequential prerequisite unlocks */}
      {tab === 'roadmap' && (
        <div className="space-y-5">
          {state.courses.map((course) => {
            const topics = state.topics
              .filter((t) => t.courseId === course.id)
              .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
            return (
              <Card key={course.id} tintColor={course.color} className="p-6 space-y-4">
                <h2 className="text-[20px] font-semibold">
                  {course.emoji} {course.title}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {topics.map((t, idx) => {
                    const prevDone = idx === 0 || topics[idx - 1].status === 'done';
                    const isDone = t.status === 'done';
                    const unlocked = prevDone || isDone;
                    return (
                      <div
                        key={t.id}
                        className="p-4 rounded-[16px] flex items-start gap-3 transition-all"
                        style={{
                          background: 'var(--bg-elevated)',
                          opacity: unlocked ? 1 : 0.55,
                          boxShadow: isDone ? `0 0 0 1.5px var(--green)` : 'var(--shadow-sm)',
                        }}
                      >
                        <div className="mt-0.5 shrink-0">
                          {isDone ? (
                            <Check size={16} style={{ color: 'var(--green)' }} />
                          ) : unlocked ? (
                            <Unlock size={15} style={{ color: course.color }} />
                          ) : (
                            <Lock size={15} style={{ color: 'var(--text-tertiary)' }} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[14px] font-medium leading-snug">{t.name}</p>
                          <p className="text-[11px] mt-1" style={{ color: 'var(--text-tertiary)' }}>
                            {isDone ? 'Completed' : unlocked ? 'Unlocked' : 'Complete previous topic'}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Code Snippet Vault */}
      {tab === 'snippets' && (
        <div className="space-y-5">
          <Card className="p-5">
            <form onSubmit={handleAddSnippet} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  required
                  value={snipTitle}
                  onChange={(e) => setSnipTitle(e.target.value)}
                  placeholder="Snippet title"
                  className="ms-input sm:col-span-2"
                />
                <select
                  value={snipLang}
                  onChange={(e) => setSnipLang(e.target.value)}
                  className="ms-input"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="sql">SQL</option>
                  <option value="bash">Bash</option>
                </select>
              </div>
              <textarea
                required
                rows={4}
                value={snipCode}
                onChange={(e) => setSnipCode(e.target.value)}
                placeholder="Paste code snippet…"
                className="ms-input font-mono text-[13px]"
              />
              <Button type="submit" size="sm">
                <Plus size={14} /> Save Snippet
              </Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(state.snippets || []).map((s) => (
              <Card key={s.id} className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Code2 size={16} style={{ color: 'var(--blue)' }} />
                    <p className="font-semibold text-[15px] truncate">{s.title}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label="Copy snippet"
                      onClick={() => {
                        navigator.clipboard?.writeText(s.code);
                        showToast({ type: 'success', message: 'Copied snippet!' });
                      }}
                      className="p-1.5 rounded-full hover:bg-[var(--fill)] cursor-pointer"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete snippet"
                      onClick={() => deleteSnippet(s.id)}
                      className="p-1.5 rounded-full hover:bg-[var(--fill)] cursor-pointer"
                      style={{ color: 'var(--red)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <pre
                  className="p-3 rounded-[12px] text-[12px] overflow-x-auto ms-scroll font-mono"
                  style={{ background: 'var(--fill)', color: 'var(--text)' }}
                >
                  <code>{s.code}</code>
                </pre>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Resource Library */}
      {tab === 'resources' && (
        <div className="space-y-5">
          <Card className="p-5">
            <form onSubmit={handleAddResource} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                required
                value={resUrl}
                onChange={(e) => setResUrl(e.target.value)}
                placeholder="https://..."
                className="ms-input sm:col-span-5"
              />
              <input
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                placeholder="Title (optional)"
                className="ms-input sm:col-span-4"
              />
              <select
                value={resCourse}
                onChange={(e) => setResCourse(e.target.value)}
                className="ms-input sm:col-span-2"
              >
                <option value="">Course</option>
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <Button type="submit" size="sm" className="sm:col-span-1">
                <Plus size={16} />
              </Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(state.resources || []).map((r) => {
              const favicon = getDomainFavicon(r.url);
              const safe = sanitizeUrl(r.url);
              return (
                <Card key={r.id} className="p-4 flex items-center gap-3">
                  {favicon && (
                    <img src={favicon} alt="" className="w-7 h-7 rounded-[6px] shrink-0" />
                  )}
                  <a
                    href={safe}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-0 hover:opacity-80"
                  >
                    <p className="text-[14px] font-semibold truncate">{r.title}</p>
                    <p className="text-[12px] truncate" style={{ color: 'var(--text-tertiary)' }}>{r.url}</p>
                  </a>
                  <ExternalLink size={14} style={{ color: 'var(--text-tertiary)' }} />
                  <button
                    type="button"
                    aria-label="Delete resource"
                    onClick={() => deleteResource(r.id)}
                    className="opacity-50 hover:opacity-100 cursor-pointer"
                    style={{ color: 'var(--red)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Project Tracker */}
      {tab === 'projects' && (
        <div className="space-y-5">
          <Card className="p-5">
            <form onSubmit={handleAddProject} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                required
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                placeholder="Project name"
                className="ms-input sm:col-span-4"
              />
              <input
                value={projGithub}
                onChange={(e) => setProjGithub(e.target.value)}
                placeholder="GitHub URL (optional)"
                className="ms-input sm:col-span-4"
              />
              <select
                value={projCourse}
                onChange={(e) => setProjCourse(e.target.value)}
                className="ms-input sm:col-span-3"
              >
                <option value="">Course</option>
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <Button type="submit" size="sm" className="sm:col-span-1">
                <Plus size={16} />
              </Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(state.projects || []).map((p) => (
              <Card key={p.id} className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FolderGit2 size={17} style={{ color: 'var(--purple)' }} />
                    <h3 className="font-semibold text-[16px]">{p.title}</h3>
                  </div>
                  <select
                    value={p.status}
                    onChange={(e) => updateProject(p.id, { status: e.target.value })}
                    className="ms-input max-w-[130px] text-[12px] py-1.5 min-h-[34px]"
                  >
                    <option value="todo">To do</option>
                    <option value="learning">Building</option>
                    <option value="revising">Reviewing</option>
                    <option value="done">Done</option>
                  </select>
                </div>
                {p.notes && (
                  <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>{p.notes}</p>
                )}
                <div className="flex items-center justify-between pt-2" style={{ borderTop: '1px solid var(--separator)' }}>
                  {p.githubUrl ? (
                    <a
                      href={sanitizeUrl(p.githubUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[12px] font-medium"
                      style={{ color: 'var(--blue)' }}
                    >
                      Open GitHub →
                    </a>
                  ) : (
                    <span className="text-[12px]" style={{ color: 'var(--text-tertiary)' }}>No repo linked</span>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteProject(p.id)}
                    className="text-[12px] cursor-pointer"
                    style={{ color: 'var(--red)' }}
                  >
                    Remove
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Doubts Resolver */}
      {tab === 'doubts' && (
        <div className="space-y-2.5">
          {(state.doubts || []).length === 0 ? (
            <Card className="p-10 text-center">
              <Flag size={26} className="mx-auto mb-2" style={{ color: 'var(--orange)' }} />
              <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                No doubts flagged yet. Press D while watching a lesson to flag one.
              </p>
            </Card>
          ) : (
            (state.doubts || []).map((d) => (
              <Card key={d.id} className="p-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleDoubtResolved(d.id)}
                  className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
                  style={{
                    background: d.resolved ? 'var(--green)' : 'transparent',
                    border: d.resolved ? 'none' : '2px solid var(--orange)',
                    color: '#fff',
                  }}
                >
                  {d.resolved && <Check size={13} strokeWidth={3} />}
                </button>
                <span className={`flex-1 text-[14px] ${d.resolved ? 'line-through opacity-55' : ''}`}>
                  {d.text}
                </span>
                <button
                  type="button"
                  onClick={() => deleteDoubt(d.id)}
                  className="opacity-50 hover:opacity-100 cursor-pointer"
                  style={{ color: 'var(--red)' }}
                >
                  <Trash2 size={14} />
                </button>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default ToolsPage;
