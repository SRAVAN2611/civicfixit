import React, { useEffect, useState } from 'react';
import { Edit2, Trash2, MapPin, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useOutletContext } from 'react-router-dom';
import ConfirmModal from '../../components/ui/ConfirmModal';

export default function MyComplaints() {
  const { user } = useOutletContext();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, issueId: null });

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      const res = await api.get('/issues');
      setIssues(res.data.filter(i => i.is_owner));
    } catch (error) {
       console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const execDelete = async () => {
    try {
        await api.delete(`/issues/${confirmModal.issueId}`);
        setIssues(issues.filter(i => i.id !== confirmModal.issueId));
        toast.success("Deleted successfully!");
    } catch {
        toast.error("Failed to delete.");
    }
  }

  const handleDeleteClick = (id) => setConfirmModal({ isOpen: true, issueId: id });

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
        <div className="mb-8">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">My Complaints</h1>
            <p className="text-gray-500 mt-1 tracking-wide">Manage the infrastructure reports you have personally published.</p>
        </div>

        {loading ? (
             <div className="grid md:grid-cols-2 gap-6">
                {[1,2,3,4].map(i => (
                    <div key={i} className="h-64 bg-gray-200 dark:bg-white/5 animate-pulse rounded-3xl"></div>
                ))}
             </div>
        ) : issues.length === 0 ? (
            <div className="text-center py-24 glass rounded-3xl border border-gray-200 dark:border-white/10 bg-white dark:bg-surface/50 shadow-sm flex flex-col items-center">
                <MapPin size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                <h3 className="text-xl font-bold text-gray-500 dark:text-gray-400">You haven't reported anything</h3>
            </div>
        ) : (
            <div className="grid md:grid-cols-2 gap-6">
                {issues.map(issue => (
                    <div key={issue.id} className="glass-card bg-white dark:bg-surface/60 p-6 flex flex-col border border-gray-100 dark:border-white/10 relative overflow-hidden group">
                        
                        <div className="flex justify-between items-start mb-4">
                            <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black rounded-xl uppercase tracking-wider">
                            {issue.category}
                            </span>
                            <div className="flex flex-wrap gap-2 justify-end">
                                <span className={`px-2 py-1 text-[10px] font-black rounded-lg uppercase ${issue.severity_level === 'critical' ? 'bg-red-500 text-white' : issue.severity_level === 'high' ? 'bg-orange-500 text-white' : issue.severity_level === 'low' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}`}>
                                {issue.severity_level} Severity
                                </span>
                                <span className={`px-2 py-1 text-[10px] font-black rounded-lg uppercase ${issue.priority_level === 'Critical' ? 'bg-red-500/20 text-red-500' : issue.priority_level === 'High' ? 'bg-orange-500/20 text-orange-500' : issue.priority_level === 'Medium' ? 'bg-blue-500/20 text-blue-500' : 'bg-gray-500/20 text-gray-500'}`}>
                                {issue.priority_level} Priority
                                </span>
                                <span className={`px-2 py-1 text-[10px] font-black rounded-lg uppercase ${issue.status === 'pending' ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400'}`}>
                                {issue.status}
                                </span>
                            </div>
                        </div>
                        
                        <h3 className="text-xl font-black mb-2 text-gray-900 dark:text-white">{issue.title}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 pb-4 border-b border-gray-100 dark:border-white/5 mb-4">{issue.description}</p>
                        
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-6 flex items-center gap-1">
                            <MapPin size={12}/> {issue.location_name}
                        </div>
                        
                        <div className="mt-auto flex justify-end gap-3">
                            <button onClick={() => handleDeleteClick(issue.id)} className="w-full py-3 bg-red-50 hover:bg-red-500 text-red-500 hover:text-white dark:bg-red-500/10 dark:hover:bg-red-500 rounded-xl transition duration-300 flex justify-center items-center gap-2 font-bold text-sm shadow-sm active:scale-95">
                                <Trash2 size={16}/> Revoke Report
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        )}

        <ConfirmModal 
            isOpen={confirmModal.isOpen}
            onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
            onConfirm={execDelete}
            title="Delete Broadcast"
            message="Are you sure you want to permanently revoke this infrastructure report from the city scanners?"
            isDestructive={true}
        />
    </div>
  );
}
