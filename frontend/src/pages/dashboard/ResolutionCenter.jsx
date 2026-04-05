import React, { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useOutletContext } from 'react-router-dom';
import ConfirmModal from '../../components/ui/ConfirmModal';

export default function ResolutionCenter() {
  const { user } = useOutletContext();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: null, issueId: null });
  const [resolutionFiles, setResolutionFiles] = useState([]);

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      const res = await api.get('/issues');
      setIssues(res.data);
    } catch (error) {
       console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const execResolve = async () => {
    if (resolutionFiles.length === 0) {
        return toast.error("Proof of resolution is highly required.");
    }
    try {
        let uploaded = [];
        for (let file of resolutionFiles) {
            const formData = new FormData();
            formData.append('file', file);
            const res = await api.post('/issues/upload', formData, { headers: { 'Content-Type': 'multipart/form-data'}});
            uploaded.push(res.data.url);
        }
        const res = await api.post(`/issues/${confirmModal.issueId}/resolve`, { resolution_images: uploaded });
        setIssues(issues.map(i => i.id === confirmModal.issueId ? res.data.issue : i));
        toast.success("Community points awarded for resolving this fault!");
        setResolutionFiles([]);
    } catch (e) {
        toast.error(e.response?.data?.message || "Failed to mark resolved.");
    }
  };

  const execDelete = async () => {
    try {
        await api.delete(`/issues/${confirmModal.issueId}`);
        setIssues(issues.filter(i => i.id !== confirmModal.issueId));
        toast.success("Database entry purged.");
    } catch {
        toast.error("Failed to delete. You must be the resolver.");
    }
  };

  const handleResolve = (id) => setConfirmModal({ isOpen: true, type: 'resolve', issueId: id });
  const handleDelete = (id) => setConfirmModal({ isOpen: true, type: 'delete', issueId: id });

  const unresolved = issues.filter(i => i.status === 'pending');
  const resolved = issues.filter(i => i.status === 'resolved');

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto">
            <h1 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">Resolution Center</h1>
            <p className="text-lg text-gray-500 tracking-wide">Browse pending community damage. Fix the problem in the real world, and claim the resolution here to help clean the database.</p>
        </div>

        <div>
            <h2 className="text-2xl font-bold flex items-center gap-3 border-b border-gray-200 dark:border-white/10 pb-4 mb-6"><ShieldCheck className="text-amber-500"/> Needs Action</h2>
            {loading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1,2,3].map(i => (
                        <div key={i} className="h-64 bg-gray-200 dark:bg-white/5 animate-pulse rounded-3xl"></div>
                    ))}
                </div>
            ) : unresolved.length === 0 ? (
                <div className="text-center py-16 font-bold bg-white dark:bg-surface/50 rounded-3xl border border-gray-200 dark:border-white/10 shadow-sm glass flex flex-col items-center justify-center">
                    <ShieldCheck size={48} className="text-gray-300 dark:text-gray-600 mb-4" />
                    <span className="text-gray-500">No pending complaints. The city is clean!</span>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {unresolved.map(issue => (
                        <div key={issue.id} className="glass-card bg-white dark:bg-surface/60 p-6 flex flex-col border border-gray-100 dark:border-white/10 relative overflow-hidden group">
                           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition"><ShieldCheck size={100}/></div>
                           <h3 className="text-xl font-bold mb-2 relative z-10 flex flex-col items-start gap-2">
                               <span className="truncate w-full pr-2">{issue.title}</span>
                               <div className="flex gap-2">
                                   <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-md ${issue.severity_level === 'critical' ? 'bg-red-500 text-white' : issue.severity_level === 'high' ? 'bg-orange-500 text-white' : issue.severity_level === 'low' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}`}>
                                      {issue.severity_level} Severity
                                   </span>
                                   <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-md ${issue.priority_level === 'Critical' ? 'bg-red-500/20 text-red-500' : issue.priority_level === 'High' ? 'bg-orange-500/20 text-orange-500' : issue.priority_level === 'Medium' ? 'bg-blue-500/20 text-blue-500' : 'bg-gray-500/20 text-gray-500'}`}>
                                      {issue.priority_level} Priority
                                   </span>
                               </div>
                           </h3>
                           <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3 relative z-10">{issue.description}</p>
                           <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-6 relative z-10">{issue.location_name}</p>
                           
                           <button onClick={() => handleResolve(issue.id)} className="mt-auto relative z-10 w-full py-3 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-500 text-amber-600 hover:text-white rounded-xl font-bold transition shadow-sm hover:shadow-amber-500/30 active:scale-95 text-sm uppercase tracking-wider">
                               I Solved This!
                           </button>
                        </div>
                    ))}
                </div>
            )}
        </div>

        <div>
            <h2 className="text-2xl font-bold flex items-center gap-3 border-b border-gray-200 dark:border-white/10 pb-4 mb-6"><CheckCircle2 className="text-emerald-500"/> Verified Resolved</h2>
            
            {loading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1,2,3].map(i => (
                        <div key={i} className="h-48 bg-gray-200 dark:bg-white/5 animate-pulse rounded-3xl"></div>
                    ))}
                </div>
            ) : resolved.length === 0 ? (
                <div className="text-center py-12 text-gray-400 text-sm font-medium">No verified resolutions found yet.</div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {resolved.map(issue => (
                        <div key={issue.id} className="glass bg-gray-50 dark:bg-black/20 p-6 rounded-3xl flex flex-col border border-emerald-500/30 hover:border-emerald-500/60 shadow-sm transition-all">
                            <div className="flex justify-between items-start mb-3">
                                <h3 className="text-lg font-bold line-through text-gray-500 dark:text-gray-400 truncate pr-2">{issue.title}</h3>
                                <span className="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2 py-1 text-[10px] font-black rounded-lg">FIXED</span>
                            </div>
                            <p className="text-gray-500 dark:text-gray-500 text-sm mb-4 line-clamp-2">{issue.description}</p>
                            
                            {(issue.is_owner || issue.is_resolver) && (
                                <button onClick={() => handleDelete(issue.id)} className="mt-auto w-full py-2.5 bg-red-50 hover:bg-red-500 text-red-500 hover:text-white dark:bg-red-500/10 rounded-xl font-bold transition flex justify-center items-center gap-2 active:scale-95 shadow-sm text-sm">
                                    <AlertTriangle size={14} /> Permanently Purge
                                </button>
                            )}
                            {!issue.is_owner && !issue.is_resolver && (
                                <p className="mt-auto text-[10px] text-center text-gray-400 font-bold uppercase tracking-wide bg-gray-100 dark:bg-white/5 py-2 rounded-xl">Locked to Resolver</p>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>

        <ConfirmModal 
            isOpen={confirmModal.isOpen}
            onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
            onConfirm={confirmModal.type === 'resolve' ? execResolve : execDelete}
            title={confirmModal.type === 'resolve' ? 'Verify Resolution' : 'Permanent Deletion'}
            message={confirmModal.type === 'resolve' ? 'Did you physically solve this public infrastructure issue? By confirming, you claim verification rights.' : 'This will permanently destroy the database record. Ensure the city is fully clean.'}
            isDestructive={confirmModal.type === 'delete'}
        >
            {confirmModal.type === 'resolve' && (
                <div className="w-full mb-6 text-left">
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Upload Photographic Proof *</label>
                    <input type="file" required multiple accept="image/*" onChange={(e) => setResolutionFiles([...e.target.files])} className="w-full bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-black file:bg-emerald-500/20 file:text-emerald-500 hover:file:bg-emerald-500/30 outline-none transition cursor-pointer" />
                </div>
            )}
        </ConfirmModal>
    </div>
  );
}
