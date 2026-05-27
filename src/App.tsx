import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Scholarships from './pages/Scholarships';
import AdminPanel from './pages/AdminPanel';
import OfflineCenters from './pages/OfflineCenters';
import Deadlines from './pages/Deadlines';
import CompleteProfile from './pages/CompleteProfile';
import Applications from './pages/Applications';
import Notifications from './pages/Notifications';
import Sidebar from './components/Sidebar';
import { motion, AnimatePresence } from 'motion/react';

const ProtectedRoute = ({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" />;
  
  // Redirect to complete profile if not done
  if (user.role === 'student' && !user.profileCompleted && window.location.pathname !== '/complete-profile') {
    return <Navigate to="/complete-profile" />;
  }

  return <>{children}</>;
};

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-[#FDFCFE] p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={window.location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <AppLayout>
                <Dashboard />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/complete-profile" element={
            <ProtectedRoute>
              <CompleteProfile />
            </ProtectedRoute>
          } />

          <Route path="/scholarships" element={
            <ProtectedRoute>
              <AppLayout>
                <Scholarships />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/applications" element={
            <ProtectedRoute>
              <AppLayout>
                <Applications />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/deadlines" element={
            <ProtectedRoute>
              <AppLayout>
                <Deadlines />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/centers" element={
            <ProtectedRoute>
              <AppLayout>
                <OfflineCenters />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/notifications" element={
            <ProtectedRoute>
              <AppLayout>
                <Notifications />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute adminOnly>
              <AppLayout>
                <AdminPanel />
              </AppLayout>
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
