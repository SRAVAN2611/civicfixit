import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';

// Dashboard Layout & Pages
import DashboardLayout from './pages/dashboard/DashboardLayout';
import Overview from './pages/dashboard/Overview';
import ReportIssue from './pages/dashboard/ReportIssue';
import ResolutionCenter from './pages/dashboard/ResolutionCenter';
import MyComplaints from './pages/dashboard/MyComplaints';
import Leaderboard from './pages/dashboard/Leaderboard';

// Wrap routes to provide location for AnimatePresence
function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* We use a universal transition wrapper for root pages */}
        <Route path="/" element={<PageTransition><Landing /></PageTransition>} />
        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        <Route path="/register" element={<PageTransition><Register /></PageTransition>} />
        
        {/* Layout wrapper itself should anim in once, but nested don't need full page tear down */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<PageTransition><DashboardLayout /></PageTransition>}>
            <Route index element={<Overview />} />
            <Route path="report" element={<ReportIssue />} />
            <Route path="resolutions" element={<ResolutionCenter />} />
            <Route path="my-complaints" element={<MyComplaints />} />
            <Route path="leaderboard" element={<Leaderboard />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Route>
      </Routes>
    </AnimatePresence>
  );
}

// Reusable transition component
function PageTransition({ children }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            style={{ width: '100%', height: '100%' }}
        >
            {children}
        </motion.div>
    );
}

function App() {
  return (
    <ThemeProvider>
      <Router>
        {/* Upgraded notifications via Toaster */}
        <Toaster 
            position="top-right" 
            toastOptions={{
                duration: 4000,
                style: {
                    background: 'rgba(255,255,255,0.9)',
                    backdropFilter: 'blur(10px)',
                    color: '#1f2937',
                    padding: '16px',
                    borderRadius: '16px',
                    boxShadow: '0 10px 30px -5px rgba(0,0,0,0.1)',
                    fontWeight: '600'
                },
                success: {
                    style: { border: '1px solid rgba(16,185,129,0.3)', boxShadow: '0 0 20px rgba(16,185,129,0.2)' },
                    iconTheme: { primary: '#10b981', secondary: '#fff' }
                },
                error: {
                    style: { border: '1px solid rgba(239,68,68,0.3)', boxShadow: '0 0 20px rgba(239,68,68,0.2)' },
                    iconTheme: { primary: '#ef4444', secondary: '#fff' }
                }
            }} 
        />
        <AnimatedRoutes />
      </Router>
    </ThemeProvider>
  );
}

export default App;
