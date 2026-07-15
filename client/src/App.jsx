import { useState, useEffect, useRef } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { FiSearch, FiPlus, FiUser, FiLogOut, FiLayout } from 'react-icons/fi'
import Login from './pages/Login'
import Signup from './pages/Signup'
import SocialCallback from './pages/SocialCallback'
import Home from './pages/Home'
import Explore from './pages/Explore'
import Profile from './pages/Profile'
import CreateProject from './pages/CreateProject'
import MyProjects from './pages/MyProjects'
import PublicProfile from './pages/PublicProfile'
import Onboarding from './pages/Onboarding'
import AdminDashboard from './pages/AdminDashboard';
import AdminProfile from './pages/AdminProfile';
import AdminLayout from './layouts/AdminLayout';
import AdminUsers from './pages/AdminUsers';
import AdminProjects from './pages/AdminProjects';
import VerifyEmail from './pages/VerifyEmail'
import Navbar from './components/Navbar'
import Toast from './components/Toast'
import Loader from './components/Loader'
import { AuthProvider, useAuth } from './context/AuthContext'
import { getSubdomain } from './utils/subdomain'
import './App.css'

import Breadcrumbs from './components/Breadcrumbs'
import ProjectDetails from './pages/ProjectDetails'
import BottomBar from './components/BottomBar'
import MobileNavbar from './components/MobileNavbar'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader />;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return children;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader />;
  }

  if (!user || !user.isAdmin) {
    return <Navigate to="/" />;
  }

  return children;
};



import NotFound from './pages/NotFound'
import SEO from './components/SEO'

// Default SEO Wrapper to handle route changes
const DefaultSEO = () => {
  const location = useLocation();
  const path = location.pathname;

  let title = 'ShowYourBuild';
  let description = 'Showcase your projects and connect with other builders.';

  if (path === '/') {
    title = 'Home - ShowYourBuild';
  } else if (path === '/explore') {
    title = 'Explore Projects - ShowYourBuild';
    description = 'Discover amazing projects built by the community.';
  } else if (path === '/login') {
    title = 'Login - ShowYourBuild';
  } else if (path === '/sign-up') {
    title = 'Sign Up - ShowYourBuild';
  } else if (path === '/create-project') {
    title = 'Create Project - ShowYourBuild';
  } else if (path === '/profile') {
    title = 'My Profile - ShowYourBuild';
  } else if (path === '/projects') {
    title = 'My Projects - ShowYourBuild';
  }

  // Only render SEO for known static routes or generic fallback
  // Dynamic routes (ProjectDetails, PublicProfile) will render their own SEO component
  if (getSubdomain()) {
    return null;
  }
  if (!path.match(/^\/explore\/[^/]+$/) && !path.match(/^\/profile\/[^/]+$/)) {
    return <SEO title={title} description={description} />;
  }
  return null;
};

const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader />;
  }

  if (user) {
    return <Navigate to="/" />;
  }

  return children;
};

const OnboardingRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader />;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  // If user already has a profession (proxy for being onboarded), redirect to home
  if (user.profession) {
    return <Navigate to="/" />;
  }

  return children;
};



function App() {
  return (
    <AuthProvider>
      <Router>
        <DefaultSEO />
        <div className="min-h-screen bg-white text-black font-sans">
          <Toast />
          <Navbar />
          <Breadcrumbs />
          <Routes>
            <Route path="/" element={getSubdomain() ? <PublicProfile /> : <Home />} />
            <Route path="/explore" element={<Explore />} />

            <Route
              path="/login"
              element={
                <GuestRoute>
                  <Login />
                </GuestRoute>
              }
            />
            <Route
              path="/sign-up"
              element={
                <GuestRoute>
                  <Signup />
                </GuestRoute>
              }
            />

            <Route path="/explore/:id" element={<ProjectDetails />} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="projects" element={<AdminProjects />} />
              <Route path="profile" element={<AdminProfile />} />
            </Route>
            <Route
              path="/create-project"
              element={
                <ProtectedRoute>
                  <CreateProject />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects"
              element={
                <ProtectedRoute>
                  <MyProjects />
                </ProtectedRoute>
              }
            />
            <Route path="/auth/callback/:provider" element={<SocialCallback />} />
            <Route path="/profile/:username" element={<PublicProfile />} />
            <Route
              path="/onboarding"
              element={
                <OnboardingRoute>
                  <Onboarding />
                </OnboardingRoute>
              }
            />
            <Route
              path="/verify-email"
              element={
                <GuestRoute>
                  <VerifyEmail />
                </GuestRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <BottomBar />
          <MobileNavbar />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App
