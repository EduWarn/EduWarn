import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from './contexts/AuthContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import ScrollToTop from './components/ScrollToTop';
import RouteFallback from './components/RouteFallback';
import ErrorBoundary from './components/ErrorBoundary';
import AdminLayout from './components/layouts/AdminLayout';
import Index from './pages/Index';

const About = lazy(() => import('./pages/About'));
const Library = lazy(() => import('./pages/Library'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const Career = lazy(() => import('./pages/Career'));
const Profile = lazy(() => import('./pages/Profile'));
const Courses = lazy(() => import('./pages/Courses'));
const Programs = lazy(() => import('./pages/Programs'));
const CourseDetail = lazy(() => import('./pages/CourseDetail'));
const InstructorDirectory = lazy(() => import('./pages/InstructorDirectory'));
const InstructorProfile = lazy(() => import('./pages/InstructorProfile'));
const InstructorDashboard = lazy(() => import('./pages/InstructorDashboard'));
const Contact = lazy(() => import('./pages/Contact'));
const PartnershipForm = lazy(() => import('./pages/PartnershipForm'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Unauthorized = lazy(() => import('./pages/Unauthorized'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminCourses = lazy(() => import('./pages/AdminCourses'));
const AdminYouTube = lazy(() => import('./pages/AdminYouTube'));
const AdminBlog = lazy(() => import('./pages/AdminBlog'));
const AdminContacts = lazy(() => import('./pages/AdminContacts'));
const AdminSubmissions = lazy(() => import('./pages/AdminSubmissions'));
const AdminInsights = lazy(() => import('./pages/AdminInsights'));
const AdminUsers = lazy(() => import('./pages/AdminUsers'));
const AdminPrograms = lazy(() => import('./pages/AdminPrograms'));
const AdminCourseContent = lazy(() => import('./pages/AdminCourseContent'));
const AdminInstructors = lazy(() => import('./pages/AdminInstructors'));
const AdminResources = lazy(() => import('./pages/AdminResources'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const CookiePolicy = lazy(() => import('./pages/CookiePolicy'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
    },
  },
});

const App: React.FC = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <ErrorBoundary>
            <div className="min-h-screen bg-background font-sans antialiased">
              <Toaster />
              <PWAInstallPrompt />
              <ScrollToTop />
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/library" element={<Library />} />
                  <Route path="/resources" element={<Navigate to="/library" replace />} />
                  <Route path="/explore" element={<Navigate to="/courses" replace />} />
                  <Route path="/search" element={<Navigate to="/library" replace />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/blog" element={<Blog />} />
                  <Route path="/articles" element={<Blog />} />
                  <Route path="/articles/:slug" element={<BlogPost />} />
                  <Route path="/article/:slug" element={<BlogPost />} />
                  <Route path="/blog/:slug" element={<BlogPost />} />
                  <Route path="/career" element={<Career />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/courses" element={<Courses />} />
                  <Route path="/programs" element={<Programs />} />
                  <Route path="/course/:courseId" element={<CourseDetail />} />
                  <Route path="/instructors" element={<InstructorDirectory />} />
                  <Route path="/instructors/:instructorId" element={<InstructorProfile />} />
                  <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
                  <Route path="/instructor/apply" element={<Navigate to="/profile" replace />} />
                  <Route path="/instructor/:instructorId" element={<InstructorProfile />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/partnership" element={<PartnershipForm />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/privacy" element={<PrivacyPolicy />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="/terms" element={<TermsOfService />} />
                  <Route path="/terms-of-service" element={<TermsOfService />} />
                  <Route path="/cookies" element={<CookiePolicy />} />
                  <Route path="/cookie-policy" element={<CookiePolicy />} />
                  <Route path="/unauthorized" element={<Unauthorized />} />
                  <Route path="/admin/setup" element={<Navigate to="/admin/users" replace />} />
                  <Route path="/admin" element={<AdminLayout allowedRoles={['super_admin', 'content_editor', 'analytics_viewer']}><AdminDashboard /></AdminLayout>} />
                  <Route path="/admin/courses" element={<AdminLayout allowedRoles={['super_admin', 'content_editor']}><AdminCourses /></AdminLayout>} />
                  <Route path="/admin/instructors" element={<AdminLayout allowedRoles={['super_admin']}><AdminInstructors /></AdminLayout>} />
                  <Route path="/admin/youtube" element={<AdminLayout allowedRoles={['super_admin', 'content_editor']}><AdminYouTube /></AdminLayout>} />
                  <Route path="/admin/blog" element={<AdminLayout allowedRoles={['super_admin', 'content_editor']}><AdminBlog /></AdminLayout>} />
                  <Route path="/admin/resources" element={<AdminLayout allowedRoles={['super_admin', 'content_editor']}><AdminResources /></AdminLayout>} />
                  <Route path="/admin/contacts" element={<AdminLayout allowedRoles={['super_admin']}><AdminContacts /></AdminLayout>} />
                  <Route path="/admin/submissions" element={<AdminLayout allowedRoles={['super_admin']}><AdminSubmissions /></AdminLayout>} />
                  <Route path="/admin/insights" element={<AdminLayout allowedRoles={['super_admin', 'analytics_viewer']}><AdminInsights /></AdminLayout>} />
                  <Route path="/admin/users" element={<AdminLayout allowedRoles={['super_admin']}><AdminUsers /></AdminLayout>} />
                  <Route path="/admin/programs" element={<AdminLayout allowedRoles={['super_admin', 'content_editor']}><AdminPrograms /></AdminLayout>} />
                  <Route path="/admin/courses/:courseId/content" element={<AdminLayout allowedRoles={['super_admin', 'content_editor']}><AdminCourseContent /></AdminLayout>} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </div>
          </ErrorBoundary>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
