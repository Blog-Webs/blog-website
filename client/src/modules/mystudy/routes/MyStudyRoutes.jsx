import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import '../styles/tokens.css';
import '../styles/mystudy.css';
import { ToastProvider } from '../components/ui/Toast';
import { MyStudyAuthGate } from '../components/auth/MyStudyAuthGate';
import { MyStudyErrorBoundary } from '../components/ui/MyStudyErrorBoundary';
import { MyStudyProvider } from '../context/MyStudyContext';
import MyStudyLayout from '../components/layout/MyStudyLayout';

const TodayDashboard = lazy(() => import('../pages/TodayDashboard'));
const CoursesPage = lazy(() => import('../pages/CoursesPage'));
const CourseDetailPage = lazy(() => import('../pages/CourseDetailPage'));
const LessonPlayerPage = lazy(() => import('../pages/LessonPlayerPage'));
const PlaylistsPage = lazy(() => import('../pages/PlaylistsPage'));
const NotesPage = lazy(() => import('../pages/NotesPage'));
const CalendarPage = lazy(() => import('../pages/CalendarPage'));
const RemindersPage = lazy(() => import('../pages/RemindersPage'));
const SettingsPage = lazy(() => import('../pages/SettingsPage'));
const FlashcardsPage = lazy(() => import('../pages/FlashcardsPage'));
const WeeklyRecapPage = lazy(() => import('../pages/WeeklyRecapPage'));
const AnalyticsPage = lazy(() => import('../pages/AnalyticsPage'));
const ToolsPage = lazy(() => import('../pages/ToolsPage'));
const MotivationPage = lazy(() => import('../pages/MotivationPage'));
const KanbanPage = lazy(() => import('../pages/KanbanPage'));
const PublicShowcasePage = lazy(() => import('../pages/PublicShowcasePage'));
const ProfilePage = lazy(() => import('../pages/ProfilePage'));

const PageSkeleton = () => (
  <div className="space-y-5 py-4">
    <div className="h-10 w-64 ms-skeleton" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="h-44 rounded-[22px] ms-skeleton" />
      <div className="h-44 rounded-[22px] ms-skeleton" />
    </div>
  </div>
);

export function MyStudyRoutes() {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'MyStudy — Personal Study Tracker';

    // Register PWA manifest link dynamically only while inside /mystudy
    const manifestLink = document.createElement('link');
    manifestLink.rel = 'manifest';
    manifestLink.href = '/mystudy-manifest.webmanifest';
    document.head.appendChild(manifestLink);

    // Register lightweight service worker for notification click handling
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/mystudy-sw.js').catch(() => {});
    }

    return () => {
      document.title = prevTitle;
      manifestLink.remove();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <MyStudyErrorBoundary>
          <MyStudyAuthGate>
            <MyStudyProvider>
              <Suspense fallback={<div className="ms-scope p-8"><PageSkeleton /></div>}>
                <Routes>
                  <Route element={<MyStudyLayout />}>
                    <Route index element={<TodayDashboard />} />
                    <Route path="courses" element={<CoursesPage />} />
                    <Route path="course/:courseId" element={<CourseDetailPage />} />
                    <Route path="course/:courseId/lesson/:topicId" element={<LessonPlayerPage />} />
                    <Route path="playlists" element={<PlaylistsPage />} />
                    <Route path="notes" element={<NotesPage />} />
                    <Route path="calendar" element={<CalendarPage />} />
                    <Route path="reminders" element={<RemindersPage />} />
                    <Route path="flashcards" element={<FlashcardsPage />} />
                    <Route path="recap" element={<WeeklyRecapPage />} />
                    <Route path="analytics" element={<AnalyticsPage />} />
                    <Route path="tools" element={<ToolsPage />} />
                    <Route path="badges" element={<MotivationPage />} />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="kanban" element={<KanbanPage />} />
                    <Route path="public" element={<PublicShowcasePage />} />
                    <Route path="settings" element={<SettingsPage />} />
                    <Route path="*" element={<Navigate to="/mystudy" replace />} />
                  </Route>
                </Routes>
              </Suspense>
            </MyStudyProvider>
          </MyStudyAuthGate>
        </MyStudyErrorBoundary>
      </ToastProvider>
    </MotionConfig>
  );
}

export default MyStudyRoutes;
