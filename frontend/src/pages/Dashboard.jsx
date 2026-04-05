import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, MapPin, ThumbsUp, LogOut, Bookmark, Search, Edit2, Trash2, Map } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import LeafletMap from '../components/ui/LeafletMap';
import ThemeToggle from '../components/ui/ThemeToggle';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function Dashboard() {
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewFilter, setViewFilter] = useState('All'); // 'All', 'My Reports', 'Bookmarks'
  const [currentUserId, setCurrentUserId] = useState(null);

  const [formData, setFormData] = useState({ 
      title: '', description: '', location_name: '', lat: null, lng: null, category: 'Pothole' 
  });

  useEffect(() => {
    fetchProfile();
    fetchIssues();
  }, []);

  const fetchProfile = async () => {
    try {
        const res = await api.get('/users/profile');
        setCurrentUserId(res.data.id);
    } catch { }
  }

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const res = await api.get('/issues');
      setIssues(res.data);
    } catch (error) {
      if(error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const submitIssue = async (e) => {
    e.preventDefault();
    if (!formData.lat || !formData.lng) {
        return toast.error("Please pick a location on the map.");
    }

    try {
      if (editingId) {
        const res = await api.put(`/issues/${editingId}`, formData);
        setIssues(issues.map(i => i.id === editingId ? res.data : i));
        toast.success('Report updated successfully!');
      } else {
        const res = await api.post('/issues', formData);
        setIssues([res.data, ...issues]);
        toast.success('Report added successfully!');
      }
      closeModal();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  const deleteIssue = async (id) => {
    if(!window.confirm("Are you sure you want to delete this report?")) return;
    try {
        await api.delete(`/issues/${id}`);
        setIssues(issues.filter(i => i.id !== id));
        toast.success("Deleted successfully!");
    } catch {
        toast.error("Failed to delete.");
    }
  }

  const openEdit = (issue) => {
      setFormData({
          title: issue.title,
          description: issue.description,
          location_name: issue.location_name,
          lat: issue.lat,
          lng: issue.lng,
          category: issue.category
      });
      setEditingId(issue.id);
      setShowModal(true);
  }

  const closeModal = () => {
      setShowModal(false);
      setEditingId(null);
      setFormData({ title: '', description: '', location_name: '', lat: null, lng: null, category: 'Pothole' });
  }

  const upvoteIssue = async (id) => {
    try {
      const res = await api.post(`/issues/${id}/upvote`);
      setIssues(issues.map(i => i.id === id ? res.data.issue : i));
    } catch (error) {
      toast.error('Failed to upvote');
    }
  };

  const bookmarkIssue = async (id) => {
    try {
      const res = await api.post(`/issues/${id}/bookmark`);
      setIssues(issues.map(i => i.id === id ? res.data.issue : i));
      toast.success(res.data.message);
    } catch (error) {
      toast.error('Failed to bookmark');
    }
  };

  // Derived state filters
  const filteredIssues = useMemo(() => {
      return issues.filter(issue => {
          if (categoryFilter !== 'All' && issue.category !== categoryFilter) return false;
          if (statusFilter !== 'All' && issue.status !== statusFilter) return false;
          if (viewFilter === 'My Reports' && !issue.is_owner) return false;
          if (viewFilter === 'Bookmarks' && !issue.has_bookmarked) return false;
          if (searchTerm && !issue.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
          return true;
      });
  }, [issues, categoryFilter, statusFilter, viewFilter, searchTerm]);

  // Analytics
  const stats = useMemo(() => {
      const pending = issues.filter(i => i.status === 'pending').length;
      const resolved = issues.filter(i => i.status === 'resolved').length;
      return [
          { name: 'Pending', value: pending, color: '#f59e0b' },
          { name: 'Resolved', value: resolved, color: '#10b981' }
      ]
  }, [issues]);

  return (
    <div className="min-h-screen bg-white dark:bg-background text-gray-900 dark:text-white flex transition-colors duration-300">
      
      {/* Sidebar */}
      <aside className="w-64 border-r border-gray-200 dark:border-white/10 p-6 hidden md:flex flex-col bg-gray-50 dark:bg-surface/50">
        <div className="flex items-center justify-between mb-12">
            <h1 className="text-2xl font-bold text-primary">CivicFixIt</h1>
        </div>
        <nav className="flex-1 space-y-2">
          {['All', 'My Reports', 'Bookmarks'].map(tab => (
              <button key={tab} onClick={() => setViewFilter(tab)}
                className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition ${viewFilter === tab ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10'}`}>
                {tab === 'All' && <Map size={18}/>}
                {tab === 'My Reports' && <Edit2 size={18}/>}
                {tab === 'Bookmarks' && <Bookmark size={18}/>}
                {tab === 'All' ? 'Dashboard' : tab}
              </button>
          ))}
        </nav>
        <button onClick={handleLogout} className="flex items-center gap-2 text-gray-500 hover:text-red-500 transition">
          <LogOut size={18} /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        
        {/* Top Header */}
        <header className="sticky top-0 z-30 backdrop-blur-xl bg-white/80 dark:bg-background/80 border-b border-gray-200 dark:border-white/10 px-6 py-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-4">
                Community Reports
                <span className="text-xs bg-primary/20 text-primary px-3 py-1 rounded-full">{issues.length} Total</span>
            </h2>
            <div className="flex items-center gap-4">
               <ThemeToggle />
               <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl font-medium transition shadow-lg shadow-primary/20">
                 <Plus size={18} /> <span className="hidden sm:inline">Report Issue</span>
               </button>
            </div>
        </header>

        <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
            {/* Filter Bar & Analytics Grid */}
            <div className="grid lg:grid-cols-3 gap-6">
                
                {/* Search & Filters */}
                <div className="lg:col-span-2 glass dark:bg-surface/50 p-6 rounded-3xl flex flex-col gap-4 shadow-sm border border-gray-200 dark:border-white/10 bg-white">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} type="text" placeholder="Search report titles..." className="w-full bg-gray-100 dark:bg-black/20 border border-transparent dark:border-white/5 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 ring-primary transition text-gray-900 dark:text-white" />
                    </div>
                    <div className="flex gap-4">
                        <select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)} className="flex-1 bg-gray-100 dark:bg-black/20 border-transparent rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ring-primary cursor-pointer text-gray-900 dark:text-white">
                            <option value="All">All Categories</option>
                            <option>Pothole</option>
                            <option>Streetlight</option>
                            <option>Graffiti</option>
                            <option>Public Transit</option>
                            <option>Other</option>
                        </select>
                        <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} className="flex-1 bg-gray-100 dark:bg-black/20 border-transparent rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ring-primary cursor-pointer text-gray-900 dark:text-white">
                            <option value="All">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="resolved">Resolved</option>
                        </select>
                    </div>
                </div>

                {/* Analytics */}
                <div className="glass dark:bg-surface/50 p-6 rounded-3xl shadow-sm border border-gray-200 dark:border-white/10 flex items-center justify-center bg-white relative">
                    <h3 className="absolute top-6 left-6 font-bold text-gray-500 dark:text-gray-400 text-sm tracking-wider uppercase">Resolution Rate</h3>
                    {issues.length > 0 ? (
                    <div className="h-full w-full">
                        <ResponsiveContainer width="100%" height={150}>
                            <PieChart>
                                <Pie data={stats} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={60} stroke="none">
                                    {stats.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', background: 'rgba(0,0,0,0.8)', color: '#fff' }} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex justify-center gap-4 text-xs font-medium">
                            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> Resolved</div>
                            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-amber-500"></div> Pending</div>
                        </div>
                    </div>) : (
                        <div className="text-gray-400 text-sm mt-8">No data to display</div>
                    )}
                </div>
            </div>

            {/* Map View */}
            <div className="glass dark:bg-surface/50 p-4 rounded-3xl border border-gray-200 dark:border-white/10 shadow-sm bg-white">
                <LeafletMap issues={filteredIssues} onUpvote={upvoteIssue} onBookmark={bookmarkIssue} height="300px" />
            </div>

            {/* Issues List */}
            {loading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1,2,3,4,5,6].map(i => (
                    <div key={i} className="bg-gray-100 dark:bg-white/5 p-6 rounded-3xl h-56 animate-pulse">
                        <div className="h-4 bg-gray-300 dark:bg-white/10 rounded w-1/4 mb-4"></div>
                        <div className="h-6 bg-gray-300 dark:bg-white/10 rounded w-3/4 mb-4"></div>
                        <div className="h-10 bg-gray-300 dark:bg-white/10 rounded w-full"></div>
                    </div>
                    ))}
                </div>
            ) : filteredIssues.length === 0 ? (
                <div className="text-center py-24 glass rounded-3xl border border-gray-200 dark:border-white/10 bg-white dark:bg-surface/50">
                    <MapPin size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                    <h3 className="text-xl font-bold text-gray-500 dark:text-gray-400">No issues found</h3>
                    <p className="text-gray-400 mt-2">Adjust your filters or submit a new report.</p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                    {filteredIssues.map(issue => (
                        <motion.div 
                        layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                        key={issue.id} 
                        className="glass bg-white dark:bg-surface/60 p-6 rounded-3xl flex flex-col border border-gray-100 dark:border-white/10 hover:border-primary/50 transition-colors shadow-sm group"
                        >
                        <div className="flex justify-between items-start mb-4">
                            <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full uppercase tracking-wider">
                            {issue.category}
                            </span>
                            <div className="flex items-center gap-2">
                                <span className={`px-2 py-1 text-xs font-bold rounded-full uppercase ${issue.status === 'pending' ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400'}`}>
                                {issue.status}
                                </span>
                            </div>
                        </div>
                        <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition">{issue.title}</h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2 flex-1">{issue.description}</p>
                        
                        <div className="flex items-center text-sm text-gray-500 mb-4 bg-gray-50 dark:bg-black/20 p-2 rounded-lg">
                            <MapPin size={16} className="mr-2 text-primary" /> <span className="truncate">{issue.location_name}</span>
                        </div>
                        
                        <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-white/10">
                            <div className="flex gap-2">
                                <button onClick={() => upvoteIssue(issue.id)} className={`flex items-center py-1.5 px-3 rounded-lg font-medium transition text-sm ${issue.has_upvoted ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10'}`}>
                                    <ThumbsUp size={14} className="mr-2" /> {issue.upvotes}
                                </button>
                                <button onClick={() => bookmarkIssue(issue.id)} className={`p-1.5 rounded-lg transition ${issue.has_bookmarked ? 'text-purple-500 bg-purple-100 dark:bg-purple-500/20' : 'text-gray-400 hover:text-purple-500 hover:bg-gray-100 dark:hover:bg-white/5'}`}>
                                    <Bookmark size={18} fill={issue.has_bookmarked ? 'currentColor' : 'none'} />
                                </button>
                            </div>
                            
                            {issue.is_owner && (
                                <div className="flex gap-2">
                                    <button onClick={() => openEdit(issue)} className="p-1.5 text-gray-400 hover:text-blue-500 transition"><Edit2 size={16}/></button>
                                    <button onClick={() => deleteIssue(issue.id)} className="p-1.5 text-gray-400 hover:text-red-500 transition"><Trash2 size={16}/></button>
                                </div>
                            )}
                        </div>
                        </motion.div>
                    ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
      </main>

      {/* Modern Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.95, y: 20, opacity: 0 }}
              className="bg-white dark:bg-surface border border-gray-200 dark:border-white/10 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-gray-100 dark:border-white/10 flex justify-between items-center">
                <h2 className="text-2xl font-bold">{editingId ? 'Edit Report' : 'New Environmental Report'}</h2>
                <button onClick={closeModal} className="text-gray-400 hover:text-red-500 font-bold px-3 py-1 bg-gray-100 dark:bg-white/5 rounded-lg">Esc</button>
              </div>

              <div className="p-6 overflow-y-auto flex-1 bg-gray-50 dark:bg-transparent">
                  <form id="issue-form" onSubmit={submitIssue} className="grid md:grid-cols-2 gap-8">
                    
                    {/* Left Column - Form */}
                    <div className="space-y-5">
                        <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Issue Title</label>
                        <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 ring-primary outline-none transition" placeholder="e.g., Large pothole on Main St" />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Category</label>
                            <select required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 ring-primary outline-none transition">
                                <option>Pothole</option>
                                <option>Streetlight</option>
                                <option>Graffiti</option>
                                <option>Public Transit</option>
                                <option>Other</option>
                            </select>
                            </div>
                            {editingId && (
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Status</label>
                                <select value={formData.status || 'pending'} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 ring-primary outline-none transition">
                                    <option value="pending">Pending</option>
                                    <option value="resolved">Resolved</option>
                                </select>
                            </div>
                            )}
                        </div>

                        <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Location Name / Landmark</label>
                        <input required value={formData.location_name} onChange={e => setFormData({...formData, location_name: e.target.value})} className="w-full bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 ring-primary outline-none transition" placeholder="e.g., Main St & 5th Ave intersection" />
                        </div>

                        <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                        <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 ring-primary outline-none transition h-32 resize-none" placeholder="Elaborate on the severity or specifics..."></textarea>
                        </div>
                    </div>

                    {/* Right Column - Map Picker */}
                    <div className="flex flex-col">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Pinpoint Location on Map *</label>
                        <div className="flex-1 min-h-[300px] rounded-2xl overflow-hidden border-2 border-primary/20 relative">
                            <LeafletMap interactive onLocationSelected={(latlng) => setFormData({...formData, lat: latlng.lat, lng: latlng.lng})} />
                            {!formData.lat && (
                                <div className="absolute inset-0 z-[400] pointer-events-none flex items-center justify-center bg-black/10 backdrop-blur-[2px]">
                                    <span className="bg-primary text-white font-bold px-4 py-2 rounded-full shadow-xl animate-pulse">Click the map to drop a pin</span>
                                </div>
                            )}
                        </div>
                        {formData.lat && (
                            <p className="text-xs text-center mt-2 text-emerald-600 font-semibold">Location successfully pinned!</p>
                        )}
                    </div>
                  </form>
              </div>

              <div className="p-6 border-t border-gray-100 dark:border-white/10 bg-white dark:bg-surface flex justify-end gap-3">
                  <button type="button" onClick={closeModal} className="px-6 py-2.5 text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition">Cancel</button>
                  <button type="submit" form="issue-form" className="px-8 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold transition shadow-lg shadow-primary/30">
                      {editingId ? 'Save Changes' : 'Submit Report'}
                  </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
