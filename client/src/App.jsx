import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './modules/core/layout/Layout';
import BackToTop from './modules/core/components/ui/BackToTop';
const ReadingLayout = lazy(() => import('./modules/core/layout/ReadingLayout'));

// Every page is lazy-loaded so a visitor reading the blog or browsing
// chapters never downloads the rich-text editor bundle (BlockNote +
// Mantine) that only the admin pages actually need, and vice versa.
const Home = lazy(() => import('./modules/core/pages/Home'));
const LearnHome = lazy(() => import('./modules/learn/pages/LearnHome'));
const DocsPage = lazy(() => import('./modules/docs/pages/DocsPage'));
const TopicPage = lazy(() => import('./modules/learn/pages/TopicPage'));
const BlogList = lazy(() => import('./modules/blog/pages/BlogList'));
const BlogDetail = lazy(() => import('./modules/blog/pages/BlogDetail'));
const SeriesDetail = lazy(() => import('./modules/blog/pages/SeriesDetail'));
const NotFound = lazy(() => import('./modules/core/pages/NotFound'));
const PrivacyPolicy = lazy(() => import('./modules/core/pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./modules/core/pages/TermsOfService'));
const ContactPage = lazy(() => import('./modules/core/pages/ContactPage'));

// Forum
const ForumHome = lazy(() => import('./modules/forum/pages/ForumHome'));
const CreateTopicPage = lazy(() => import('./modules/forum/pages/CreateTopicPage'));
const CategoryPage = lazy(() => import('./modules/forum/pages/CategoryPage'));
const TopicDetail = lazy(() => import('./modules/forum/pages/TopicDetail'));
const AdminGuard = lazy(() => import('./modules/admin/components/AdminGuard'));
const AdminLayout = lazy(() => import('./modules/admin/components/AdminLayout'));
const AdminDashboard = lazy(() => import('./modules/admin/pages/AdminDashboard'));
const AdminBlogStudio = lazy(() => import('./modules/blog/pages/AdminBlogStudio'));
const AdminSeriesList = lazy(() => import('./modules/admin/pages/AdminSeriesList'));
const AdminContentStudio = lazy(() => import('./modules/admin/pages/AdminContentStudio'));
const MigrationTool = lazy(() => import('./modules/admin/pages/MigrationTool'));
const Subscribers = lazy(() => import('./modules/admin/pages/Subscribers'));
const ContactSubmissions = lazy(() => import('./modules/admin/pages/ContactSubmissions'));
const AdminDomainsPage = lazy(() => import('./modules/admin/pages/AdminDomainsPage'));
const AdminStudentOSUsers = lazy(() => import('./modules/admin/pages/AdminStudentOSUsers'));
// StudentOS — completely isolated module
const StudentOSRoutes = lazy(() => import('./modules/StudentOS/routes/StudentOSRoutes'));
// Personal Developer Portfolio — isolated module
const PortfolioPage = lazy(() => import('./modules/portfolio/pages/PortfolioPage'));
// MyStudy — private personal study tracker & learning hub (isolated module)
const MyStudyRoutes = lazy(() => import('./modules/mystudy/routes/MyStudyRoutes'));
const PublicProfilePage = lazy(() => import('./modules/mystudy/pages/PublicProfilePage'));
const PublicBadgePage = lazy(() => import('./modules/mystudy/pages/PublicBadgePage'));

const PageFallback = () => (
  <div className="min-h-[50vh] flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>
    Loading…
  </div>
);

function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Public site — with global header + footer */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/learn" element={<LearnHome />} />
          <Route path="/docs/:slug?" element={<DocsPage />} />
          <Route path="/blog" element={<BlogList />} />
          <Route path="/todos" element={<Navigate to="/student-os/tasks" replace />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/forum/*" element={<Navigate to="/contact" replace />} />
          <Route path="/forum" element={<Navigate to="/contact" replace />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
        </Route>

        {/* Topic reading — no header/footer (immersive reading layout) */}
        <Route element={<ReadingLayout />}>
          <Route path="/learn/:subjectSlug" element={<TopicPage />} />
        </Route>

        {/* Blog reading — no header/footer, only center pane scrolls */}
        <Route element={<ReadingLayout />}>
          <Route path="/blog/:slug" element={<BlogDetail />} />
        </Route>

        {/* Hidden admin portal - guarded server-side, 404s for non-admins */}
        <Route path="/admin-portal" element={<AdminGuard />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="blogs" element={<AdminBlogStudio />} />
            <Route path="blogs/:id" element={<AdminBlogStudio />} />
            <Route path="series" element={<AdminSeriesList />} />
            <Route path="content" element={<AdminContentStudio />} />
            <Route path="content/chapters/:id" element={<AdminContentStudio />} />
            <Route path="migration" element={<MigrationTool />} />
            <Route path="subscribers" element={<Subscribers />} />
            <Route path="contact" element={<ContactSubmissions />} />
            <Route path="domains" element={<AdminDomainsPage />} />
            <Route path="studentos-users" element={<AdminStudentOSUsers />} />
          </Route>
        </Route>

        {/* StudentOS — AI Academic Hub, completely isolated from the main site */}
        <Route path="/student-os/*" element={<StudentOSRoutes />} />

        {/* Personal Developer Portfolio — standalone Liquid Glass experience */}
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/tanish" element={<Navigate to="/portfolio" replace />} />

        {/* MyStudy — private personal study tracker & YouTube course hub */}
        <Route path="/mystudy/*" element={<MyStudyRoutes />} />
        <Route path="/u/:username" element={<PublicProfilePage />} />
        <Route path="/b/:token" element={<PublicBadgePage />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
      <BackToTop />
    </Suspense>
  );
}

export default App;
