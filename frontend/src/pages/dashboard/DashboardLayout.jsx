import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Map, PlusCircle, CheckCircle, List, Bell, Menu, X, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from '../../components/ui/ThemeToggle';
import api from '../../services/api';

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
      setMobileMenuOpen(false);
  }, [location.pathname]);

  const fetchProfile = async () => {
    try {
        const res = await api.get('/users/profile');
        setUser(res.data);
    } catch {
        navigate('/login');
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const navItems = [
      { path: '/dashboard', icon: <Map size={18}/>, label: 'Overview', exact: true },
      { path: '/dashboard/report', icon: <PlusCircle size={18}/>, label: 'Report Issue' },
      { path: '/dashboard/resolutions', icon: <CheckCircle size={18}/>, label: 'Resolution Center' },
      { path: '/dashboard/my-complaints', icon: <List size={18}/>, label: 'My Complaints' },
      { path: '/dashboard/leaderboard', icon: <Trophy size={18}/>, label: 'Leaderboard' },
  ];

  const MobileMenu = () => (
      <AnimatePresence>
          {mobileMenuOpen && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="md:hidden glass border-b border-gray-200 dark:border-white/10 px-4 py-4 absolute w-full z-40 bg-white/90 dark:bg-background/90">
                <nav className="flex flex-col space-y-2">
                    {navItems.map(item => (
                        <NavLink key={item.path} to={item.path} end={item.exact} className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition ${isActive ? 'bg-primary text-white shadow-lg' : 'text-gray-600 dark:text-gray-400'}`}>
                            {item.icon} {item.label}
                        </NavLink>
                    ))}
                    <button onClick={handleLogout} className="flex items-center gap-3 text-red-500 px-4 py-3 font-medium">
                        <LogOut size={18} /> Logout
                    </button>
                </nav>
              </motion.div>
          )}
      </AnimatePresence>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-background text-gray-900 dark:text-white flex transition-colors duration-300">
      
      {/* Sidebar Desktop */}
      <aside className="w-64 border-r border-gray-200 dark:border-white/10 p-6 hidden md:flex flex-col bg-white dark:bg-surface/50 shadow-sm z-20">
        <div className="flex items-center justify-between mb-12">
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">CivicFixIt 3D</h1>
        </div>
        <nav className="flex-1 space-y-2">
            {navItems.map(item => (
                <NavLink 
                    key={item.path} 
                    to={item.path} 
                    end={item.exact}
                    className={({ isActive }) => `w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition duration-300 hover:scale-[1.02] active:scale-95 ${isActive ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10'}`}
                >
                    {item.icon} {item.label}
                </NavLink>
            ))}
        </nav>
        <div className="pt-6 border-t border-gray-200 dark:border-white/10 mt-auto">
            {user && <p className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-4 px-2 tracking-wide">Hi, {user.name}</p>}
            <button onClick={handleLogout} className="flex items-center gap-3 text-gray-500 hover:text-red-500 px-2 transition font-medium hover:scale-105">
                <LogOut size={18} /> Logout
            </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 h-screen flex flex-col overflow-hidden bg-gray-50/50 dark:bg-transparent relative">
        <header className="z-30 backdrop-blur-xl bg-white/80 dark:bg-background/80 border-b border-gray-200 dark:border-white/10 px-6 py-4 flex items-center justify-between shadow-sm relative">
            <div className="flex items-center gap-4">
                <button className="md:hidden text-gray-700 dark:text-gray-300" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                    {mobileMenuOpen ? <X/> : <Menu/>}
                </button>
                <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500 md:text-gray-800 md:dark:text-white md:bg-none">
                    {navItems.find(n => n.path === location.pathname)?.label || 'Dashboard'}
                </h2>
            </div>
            <div className="flex items-center gap-4 relative">
               <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-2 rounded-full hover:bg-gray-200 dark:hover:bg-white/10 transition micro-anim">
                   <Bell size={20} className="text-gray-700 dark:text-gray-300" />
                   <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 animate-pulse outline outline-2 outline-white dark:outline-surface shadow-[0_0_8px_rgba(239,68,68,0.8)]"></span>
               </button>
               <ThemeToggle />
               
               {/* Notification Dropdown */}
               <AnimatePresence>
                   {showNotifications && (
                       <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="absolute top-12 right-12 w-64 md:w-80 glass bg-white dark:bg-surface rounded-2xl shadow-2xl border border-gray-200 dark:border-white/10 z-50 overflow-hidden">
                           <div className="p-4 border-b border-gray-100 dark:border-white/5 font-bold text-sm">Recent Community Intel</div>
                           <div className="max-h-64 overflow-y-auto p-2">
                               <div className="p-3 text-xs bg-gray-50 dark:bg-black/20 rounded-lg mb-2">
                                   <span className="font-bold text-primary">New Alert:</span> Pothole reported on Elm St near library.
                               </div>
                               <div className="p-3 text-xs bg-gray-50 dark:bg-black/20 rounded-lg mb-2">
                                   <span className="font-bold text-emerald-500">Resolved:</span> Missing Stop Sign replaced by Community Member!
                               </div>
                           </div>
                       </motion.div>
                   )}
               </AnimatePresence>
            </div>
        </header>

        <MobileMenu />

        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
            <Outlet context={{ user }} />
        </div>
      </main>
    </div>
  );
}
