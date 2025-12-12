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
import VerifyEmail from './pages/VerifyEmail'
import Navbar from './components/Navbar'
import Toast from './components/Toast'
import Loader from './components/Loader'
import { AuthProvider, useAuth } from './context/AuthContext'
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



function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-white text-black font-sans">
          <Toast />
          <Navbar />
          <Breadcrumbs />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/login" element={<Login />} />
            <Route path="/sign-up" element={<Signup />} />
            <Route path="/explore/:id" element={<ProjectDetails />} />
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
            <Route path="/profile/:id" element={<PublicProfile />} />
            <Route
              path="/onboarding"
              element={
                <ProtectedRoute>
                  <Onboarding />
                </ProtectedRoute>
              }
            />
            <Route path="/verify-email" element={<VerifyEmail />} />
          </Routes>
          <BottomBar />
          <MobileNavbar />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App
