import React, { useEffect, useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { MapPin, Search, TrendingUp, AlertTriangle, Image as ImageIcon, X } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, LineChart, Line, XAxis, YAxis, CartesianGrid, Area, AreaChart } from 'recharts';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../../services/api';
import LeafletMap from '../../components/ui/LeafletMap';

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

function HighlightText({ text, highlight }) {
  if (!highlight.trim()) return <span>{text}</span>;
  const regex = new RegExp(`(${highlight})`, 'gi');
  const parts = text.split(regex);
  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part) ? <span key={i} className="bg-primary/30 text-primary font-black rounded-sm px-1">{part}</span> : <span key={i}>{part}</span>
      )}
    </span>
  );
}

export default function Overview() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Latest');
  
  // Image Gallery State
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const res = await api.get('/issues');
      setIssues(res.data);
    } catch (error) {
       console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredIssues = useMemo(() => {
      let filtered = issues.filter(issue => {
          if (categoryFilter !== 'All' && issue.category !== categoryFilter) return false;
          if (priorityFilter !== 'All' && issue.priority_level !== priorityFilter) return false;
          if (debouncedSearch && !issue.title.toLowerCase().includes(debouncedSearch.toLowerCase())) return false;
          return true;
      });
      
      if (sortBy === 'Priority') {
          filtered.sort((a,b) => (b.priority_score || 0) - (a.priority_score || 0));
      } else {
          filtered.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
      }
      return filtered;
  }, [issues, categoryFilter, priorityFilter, debouncedSearch, sortBy]);

  const stats = useMemo(() => {
      const pending = filteredIssues.filter(i => i.status === 'pending').length;
      const resolved = filteredIssues.filter(i => i.status === 'resolved').length;
      return [
          { name: 'Pending', value: pending, color: '#f59e0b' },
          { name: 'Resolved', value: resolved, color: '#10b981' }
      ]
  }, [filteredIssues]);

  const topAreas = useMemo(() => {
      return Object.entries(issues.reduce((acc, issue) => {
          if(!issue.location_name) return acc;
          acc[issue.location_name] = (acc[issue.location_name] || 0) + 1;
          return acc;
      }, {})).sort((a,b) => b[1] - a[1]).slice(0, 3);
  }, [issues]);

  const trendData = useMemo(() => {
      // Mocking 7 days trend for polish, in prod calculate from dates
      return [
          { day: 'Mon', count: 4 }, { day: 'Tue', count: 7 }, { day: 'Wed', count: 3 },
          { day: 'Thu', count: 8 }, { day: 'Fri', count: 5 }, { day: 'Sat', count: 2 }, { day: 'Sun', count: Math.max(1, filteredIssues.length) }
      ];
  }, [filteredIssues]);

  if (loading) {
      return (
        <div className="space-y-8">
            <div className="h-12 w-64 bg-gray-200 dark:bg-white/5 animate-pulse rounded-full"></div>
            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 h-32 bg-gray-200 dark:bg-white/5 animate-pulse rounded-3xl"></div>
                <div className="h-32 bg-gray-200 dark:bg-white/5 animate-pulse rounded-3xl"></div>
            </div>
            <div className="h-[500px] w-full bg-gray-200 dark:bg-white/5 animate-pulse rounded-3xl"></div>
        </div>
      );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end mb-2">
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">City Overview</h1>
            <p className="text-gray-500 mt-1 tracking-wide">Bird's-eye view of all infrastructure reports.</p>
          </div>
          <span className="text-sm font-bold bg-primary/20 text-primary px-4 py-2 rounded-xl border border-primary/20 hover:scale-105 transition-transform cursor-default">
              {filteredIssues.length} Active Pins
          </span>
      </div>

      {/* Advanced Widgets Row */}
      <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 glass-card p-6 flex flex-col gap-4 bg-white dark:bg-surface/50">
              <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" size={20} />
                  <input value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} type="text" placeholder="Search report titles..." className="w-full bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 focus:ring-primary transition text-gray-900 dark:text-white font-medium shadow-inner" />
              </div>
              <div className="flex flex-wrap gap-4">
                  <select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)} className="flex-1 min-w-[140px] bg-gray-50 dark:bg-black/40 border-gray-200 dark:border-white/10 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer text-gray-900 dark:text-white font-bold text-sm shadow-inner transition">
                      <option value="All">All Categories</option>
                      <option>Pothole</option>
                      <option>Streetlight</option>
                      <option>Graffiti</option>
                      <option>Public Transit</option>
                      <option>Other</option>
                  </select>
                  <select value={priorityFilter} onChange={e=>setPriorityFilter(e.target.value)} className="flex-1 min-w-[140px] bg-gray-50 dark:bg-black/40 border-gray-200 dark:border-white/10 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer text-gray-900 dark:text-white font-bold text-sm shadow-inner transition">
                      <option value="All">All Priorities</option>
                      <option>Critical</option>
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                  </select>
                  <select value={sortBy} onChange={e=>setSortBy(e.target.value)} className="flex-1 min-w-[140px] bg-gray-50 dark:bg-black/40 border-gray-200 dark:border-white/10 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer text-gray-900 dark:text-white font-bold text-sm shadow-inner transition">
                      <option>Latest</option>
                      <option>Priority</option>
                  </select>
              </div>
          </div>

          <div className="lg:col-span-3 glass-card p-6 flex flex-col justify-center bg-white dark:bg-surface/50 relative overflow-hidden">
              <h3 className="font-bold text-gray-500 dark:text-gray-400 text-xs tracking-wider uppercase mb-2 flex items-center gap-2"><TrendingUp size={14}/> Resolution Ratio</h3>
              {filteredIssues.length > 0 ? (
              <div className="h-full w-full flex flex-col items-center justify-end pt-2">
                  <ResponsiveContainer width="100%" height={100}>
                      <PieChart>
                          <Pie data={stats} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={30} outerRadius={45} stroke="none">
                              {stats.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                          </Pie>
                          <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', background: 'rgba(0,0,0,0.8)', color: '#fff' }} />
                      </PieChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center gap-4 text-[10px] font-black uppercase tracking-wider mt-2">
                      <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Resolved ({stats[1].value})</div>
                      <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-500"></div> Pending ({stats[0].value})</div>
                  </div>
              </div>) : (
                  <div className="text-gray-400 text-sm mt-4 flex w-full h-full items-center justify-center font-medium">No Data</div>
              )}
          </div>

          <div className="lg:col-span-3 glass-card p-6 flex flex-col bg-white dark:bg-surface/50">
              <h3 className="font-bold text-gray-500 dark:text-gray-400 text-xs tracking-wider uppercase mb-4 flex items-center gap-2"><AlertTriangle size={14}/> Top Hotspots</h3>
              <div className="flex-1 space-y-3">
                  {topAreas.map((area, i) => (
                      <div key={i} className="flex justify-between items-center text-sm">
                          <span className="font-bold truncate pr-2 max-w-[120px] dark:text-gray-200">{area[0]}</span>
                          <span className="bg-red-500/10 text-red-500 px-2 py-0.5 rounded-lg font-black text-xs">{area[1]} 🔥</span>
                      </div>
                  ))}
                  {topAreas.length === 0 && <span className="text-gray-400 text-sm">No significant hotspots.</span>}
              </div>
          </div>
      </div>

      <div className="glass-card p-4 shadow-2xl bg-white dark:bg-surface/50 relative overflow-hidden h-[500px]">
         <LeafletMap issues={filteredIssues} height="100%" />
      </div>

      {/* Active Search Results Feed */}
      <div className="mt-8">
        <h3 className="text-xl font-black mb-6 flex items-center gap-3">
            <span className="w-3 h-8 bg-gradient-to-b from-primary to-purple-500 rounded-full shadow-[0_0_15px_rgba(139,92,246,0.5)]"></span> 
            {debouncedSearch || categoryFilter !== 'All' ? 'Filtered Intel' : 'Global Feed'}
        </h3>
        
        {filteredIssues.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-gray-400 font-medium bg-white dark:bg-surface/30 rounded-3xl border border-gray-200 dark:border-white/5 glass">
                <Search size={48} className="mb-4 opacity-20" />
                <span>No signals match your exact parameters.</span>
            </div>
        ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredIssues.slice(0, 6).map(issue => (
                    <div key={issue.id} className="p-5 rounded-3xl bg-white dark:bg-surface/60 border border-gray-100 dark:border-white/10 shadow-lg flex flex-col glass micro-anim hover:border-primary/50">
                        <div className="flex justify-between items-start mb-3 border-b border-gray-50 dark:border-white/5 pb-3">
                            <h4 className="font-black text-gray-800 dark:text-gray-100 truncate pr-2 text-lg">
                                <HighlightText text={issue.title} highlight={debouncedSearch} />
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-lg ${issue.severity_level === 'critical' ? 'bg-red-500 text-white' : issue.severity_level === 'high' ? 'bg-orange-500 text-white' : issue.severity_level === 'low' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'} shadow-sm`}>
                                    {issue.severity_level} Severity
                                </span>
                                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-lg ${issue.priority_level === 'Critical' ? 'bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.3)]' : issue.priority_level === 'High' ? 'bg-orange-500/20 text-orange-600 dark:text-orange-400 border border-orange-500/30' : issue.priority_level === 'Medium' ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400' : 'bg-gray-500/20 text-gray-600 dark:text-gray-400'}`}>
                                    {issue.priority_level} Priority
                                </span>
                                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-lg ${issue.status === 'resolved' ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-gray-200/50 text-gray-600 dark:text-gray-400 dark:bg-white/5'}`}>
                                    {issue.status}
                                </span>
                            </div>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3 mb-4 flex-1">
                            {issue.description}
                        </p>
                        
                        {(issue.images?.length > 0) && (
                            <div className="flex gap-2 mb-3 overflow-x-auto pb-1 hide-scrollbar">
                                {issue.images.map((img, idx) => (
                                    <div key={idx} onClick={() => setSelectedImage(`http://localhost:5000${img}`)} className="h-10 w-10 shrink-0 rounded-lg overflow-hidden border border-gray-200 dark:border-white/10 cursor-pointer hover:border-primary hover:scale-105 transition">
                                        <img src={`http://localhost:5000${img}`} className="w-full h-full object-cover" />
                                    </div>
                                ))}
                                {issue.resolution_images?.length > 0 && issue.resolution_images.map((img, idx) => (
                                    <div key={`res-${idx}`} onClick={() => setSelectedImage(`http://localhost:5000${img}`)} className="h-10 w-10 shrink-0 rounded-lg overflow-hidden border-2 border-emerald-500/50 cursor-pointer hover:border-emerald-500 hover:scale-105 transition relative">
                                        <div className="absolute inset-x-0 bottom-0 bg-emerald-500 text-white text-[8px] font-black uppercase text-center">After</div>
                                        <img src={`http://localhost:5000${img}`} className="w-full h-full object-cover" />
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="mt-auto flex justify-between items-center pt-2">
                            <span className="text-xs font-black text-gray-500 bg-gray-100 dark:bg-white/10 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-white/5 shadow-inner">
                                {issue.category}
                            </span>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                                <MapPin size={12}/> {issue.location_name}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>

      <AnimatePresence>
          {selectedImage && (
              <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} className="fixed inset-0 z-[500] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 min-h-screen">
                  <div className="relative max-w-5xl w-full h-fit flex justify-center">
                     <button onClick={() => setSelectedImage(null)} className="absolute -top-12 right-0 md:-right-12 text-white bg-white/10 hover:bg-white/20 rounded-full p-2 transition">
                         <X size={24} />
                     </button>
                     <motion.img initial={{scale: 0.9, y: 20}} animate={{scale: 1, y: 0}} exit={{scale: 0.9}} src={selectedImage} className="max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-white/10" />
                  </div>
              </motion.div>
          )}
      </AnimatePresence>

    </div>
  );
}
