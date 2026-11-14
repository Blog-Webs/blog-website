import React, { useState, useEffect } from 'react';
import { Brain, Sparkles, CheckCircle2, XCircle, RotateCcw, Trophy, ArrowRight, Loader2 } from 'lucide-react';
import api from '../../core/api/client';
import { useAuth } from '../../core/context/AuthContext';

export default function ChapterQuiz({ chapter, subjectName }) {
  const { user } = useAuth();
  const [phase, setPhase] = useState('idle'); // 'idle' | 'generating' | 'quiz' | 'result'
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [savedScore, setSavedScore] = useState(null);

  // Load previously saved score from localStorage
  useEffect(() => {
    if (!chapter?._id) return;
    try {
      const stored = localStorage.getItem(`chapter_quiz_${chapter._id}`);
      if (stored) {
        setSavedScore(JSON.parse(stored));
      } else {
        setSavedScore(null);
      }
    } catch {}
    setPhase('idle');
    setQuestions([]);
  }, [chapter?._id]);

  const handleStartQuiz = async () => {
    setPhase('generating');
    try {
      const res = await api.post('/student-os/ai/quiz', {
        content: chapter.content?.slice(0, 3000) || '',
        topic: `${subjectName}: ${chapter.title}`,
        count: 5,
        difficulty: 'medium',
      });

      const fetchedQuiz = res.data?.quiz || [];
      if (fetchedQuiz.length > 0) {
        setQuestions(fetchedQuiz);
        setAnswers(new Array(fetchedQuiz.length).fill(null));
        setCurrentIdx(0);
        setSelectedOpt(null);
        setPhase('quiz');
      } else {
        // Fallback default questions based on chapter content if AI is rate-limited
        const fallbackQuiz = generateFallbackQuiz(chapter.title);
        setQuestions(fallbackQuiz);
        setAnswers(new Array(fallbackQuiz.length).fill(null));
        setCurrentIdx(0);
        setSelectedOpt(null);
        setPhase('quiz');
      }
    } catch (err) {
      console.warn('AI quiz generation falling back to local questions:', err);
      const fallbackQuiz = generateFallbackQuiz(chapter.title);
      setQuestions(fallbackQuiz);
      setAnswers(new Array(fallbackQuiz.length).fill(null));
      setCurrentIdx(0);
      setSelectedOpt(null);
      setPhase('quiz');
    }
  };

  const handleSelectOption = (index) => {
    if (answers[currentIdx] !== null) return; // already answered this question
    setSelectedOpt(index);
    const updated = [...answers];
    updated[currentIdx] = index;
    setAnswers(updated);
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOpt(answers[currentIdx + 1] ?? null);
    } else {
      // Calculate and save score
      let correct = 0;
      questions.forEach((q, i) => {
        if (answers[i] === q.correctAnswer) correct++;
      });
      const pct = Math.round((correct / questions.length) * 100);
      const scoreRecord = {
        score: correct,
        total: questions.length,
        percentage: pct,
        date: new Date().toISOString(),
        chapterTitle: chapter.title
      };

      try {
        localStorage.setItem(`chapter_quiz_${chapter._id}`, JSON.stringify(scoreRecord));
        setSavedScore(scoreRecord);
      } catch {}

      // If user logged in, persist to backend assessment API
      if (user) {
        api.post('/roadmap/assessment/submit', {
          skill: chapter.title.slice(0, 40),
          domain: subjectName || 'Engineering',
          questions: questions.map((q, i) => ({
            question: q.question,
            selected: q.options[answers[i]] || '',
            correct: q.options[q.correctAnswer] || '',
            difficulty: 'medium',
            explanation: q.explanation || ''
          })),
          timeTakenSeconds: 60
        }).catch(() => {});
      }

      setPhase('result');
    }
  };

  const generateFallbackQuiz = (title) => [
    {
      question: `What is the primary objective of understanding "${title}" in React?`,
      options: [
        'A. To write predictable, declarative, and maintainable user interfaces',
        'B. To replace the HTML specification completely',
        'C. To execute server binaries directly in the browser',
        'D. To bypass browser security boundaries'
      ],
      correctAnswer: 0,
      explanation: 'React emphasizes declarative state management and predictable component lifecycles.'
    },
    {
      question: 'Why does React require state and props to be treated as immutable?',
      options: [
        'A. JavaScript arrays and objects cannot be changed in memory',
        'B. To allow React to perform fast reference checks and schedule accurate re-renders',
        'C. To reduce the bundle size of CSS stylesheets',
        'D. Because the browser will throw a fatal syntax error'
      ],
      correctAnswer: 1,
      explanation: 'Shallow reference equality allows React reconciliation to know precisely when to update without deep comparisons.'
    },
    {
      question: 'Which of the following is considered a best practice when building components in this topic?',
      options: [
        'A. Mutating global window variables directly inside render',
        'B. Using unique and stable keys for dynamic lists and keeping components pure',
        'C. Using random Math.random() values as list item keys',
        'D. Hardcoding all state in global scope'
      ],
      correctAnswer: 1,
      explanation: 'Stable keys ensure the diffing algorithm correctly tracks elements across renders.'
    }
  ];

  return (
    <div className="mt-14 pt-8 border-t border-outline-variant/15 select-none">
      {/* ── Idle / Prompt Card ── */}
      {phase === 'idle' && (
        <div className="p-6 sm:p-8 rounded-2xl bg-[#141824] border border-cyan-500/20 shadow-xl relative overflow-hidden group">
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                <Brain size={24} />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-cyan-400 uppercase tracking-wider mb-1">
                  <Sparkles size={13} />
                  <span>AI Knowledge Check</span>
                </div>
                <h3 className="text-lg font-bold text-white">Finished this chapter? Test your understanding!</h3>
                <p className="text-xs text-neutral-400 mt-1 max-w-lg">
                  AI will auto-generate 5 questions based directly on what you just read. Your score will be saved to your profile.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
              <button
                onClick={handleStartQuiz}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-95"
              >
                <span>{savedScore ? 'Retake Quiz' : 'Start Quick AI Quiz'}</span>
                <ArrowRight size={14} />
              </button>

              {savedScore && (
                <span className="text-[11px] font-mono text-neutral-400 flex items-center gap-1.5">
                  <Trophy size={13} className="text-amber-400" />
                  Last Score: <strong className="text-white">{savedScore.score}/{savedScore.total}</strong> ({savedScore.percentage}%)
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Generating State ── */}
      {phase === 'generating' && (
        <div className="p-8 rounded-2xl bg-[#141824] border border-cyan-500/20 text-center space-y-4">
          <Loader2 size={32} className="mx-auto text-cyan-400 animate-spin" />
          <h4 className="text-sm font-bold text-white font-display">Generating Questions from Chapter Content...</h4>
          <p className="text-xs text-neutral-400 max-w-md mx-auto">
            Analyzing "{chapter.title}" to synthesize targeted conceptual and interview questions.
          </p>
        </div>
      )}

      {/* ── Active Quiz State ── */}
      {phase === 'quiz' && questions.length > 0 && (
        <div className="p-6 sm:p-8 rounded-2xl bg-[#141824] border border-cyan-500/30 shadow-2xl space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Brain size={16} className="text-cyan-400" />
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                Question {currentIdx + 1} of {questions.length}
              </span>
            </div>
            <span className="text-xs font-mono text-neutral-400">
              Topic: {chapter.title}
            </span>
          </div>

          {/* Question Text */}
          <p className="text-base sm:text-lg font-medium text-white leading-relaxed">
            {questions[currentIdx]?.question}
          </p>

          {/* Options List */}
          <div className="space-y-2.5">
            {questions[currentIdx]?.options.map((opt, oIdx) => {
              const isSelected = selectedOpt === oIdx;
              const hasAnswered = answers[currentIdx] !== null;
              const isCorrect = oIdx === questions[currentIdx]?.correctAnswer;

              let btnStyle = "bg-[#0E1015] border-white/10 text-neutral-300 hover:border-cyan-500/40 hover:bg-white/[0.02]";
              if (hasAnswered) {
                if (isCorrect) {
                  btnStyle = "bg-emerald-500/15 border-emerald-500 text-emerald-300 font-medium";
                } else if (isSelected) {
                  btnStyle = "bg-rose-500/15 border-rose-500 text-rose-300";
                } else {
                  btnStyle = "bg-[#0E1015]/60 border-white/5 text-neutral-500 opacity-60";
                }
              }

              return (
                <button
                  key={oIdx}
                  onClick={() => handleSelectOption(oIdx)}
                  disabled={hasAnswered}
                  className={`w-full text-left p-4 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-3 ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {hasAnswered && isCorrect && <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />}
                  {hasAnswered && isSelected && !isCorrect && <XCircle size={16} className="text-rose-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Explanation if answered */}
          {answers[currentIdx] !== null && questions[currentIdx]?.explanation && (
            <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-xs text-neutral-300 leading-relaxed animate-in fade-in">
              <strong className="text-cyan-400 block mb-1">Explanation:</strong>
              {questions[currentIdx].explanation}
            </div>
          )}

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-white/5">
            <span className="text-[11px] font-mono text-neutral-500">
              {answers[currentIdx] !== null ? 'Answer locked' : 'Select an answer to proceed'}
            </span>
            <button
              onClick={handleNext}
              disabled={answers[currentIdx] === null}
              className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-30 disabled:pointer-events-none text-slate-950 font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>{currentIdx + 1 < questions.length ? 'Next Question' : 'View Results'}</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}

      {/* ── Result State ── */}
      {phase === 'result' && (
        <div className="p-8 rounded-2xl bg-[#141824] border border-cyan-500/30 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mx-auto">
            <Trophy size={32} />
          </div>

          <div>
            <h3 className="text-2xl font-bold font-display text-white">Quiz Completed!</h3>
            <p className="text-xs text-neutral-400 mt-1">
              Here is your score for <strong className="text-white">"{chapter.title}"</strong>:
            </p>
          </div>

          <div className="text-4xl font-extrabold font-mono text-cyan-400">
            {savedScore?.score} / {savedScore?.total}
            <span className="text-lg text-neutral-400 ml-2 font-medium">({savedScore?.percentage}%)</span>
          </div>

          <p className="text-xs text-neutral-300 max-w-sm mx-auto leading-relaxed">
            {savedScore?.percentage >= 80 
              ? '🎉 Excellent work! You have strong conceptual clarity on this chapter.' 
              : 'Keep practicing! Review the key concepts above and retake the quiz anytime.'}
          </p>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={handleStartQuiz}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium text-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw size={14} />
              <span>Retake Quiz</span>
            </button>
            <button
              onClick={() => setPhase('idle')}
              className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

